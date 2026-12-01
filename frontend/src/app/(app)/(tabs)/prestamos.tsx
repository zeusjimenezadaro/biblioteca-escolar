// Préstamos. Alumno: sus pedidos y cancelar los pendientes.
// Bibliotecario y admin: todos los pedidos, con aprobar, rechazar y registrar devolución.
// Cada acción cambia solo esa tarjeta (con animación), sin recargar toda la lista.
import { useState } from "react";
import { LayoutAnimation, Text } from "react-native";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import { useTheme } from "../../../theme/ThemeProvider";
import { useLoader } from "../../../hooks/useLoader";
import { loansService } from "../../../services";
import { adjustStock, publishBook } from "../../../utils/bookCache";
import { errorMessage } from "../../../utils/errors";
import { can, STATUS_LABELS } from "../../../utils/roles";
import ChipBar from "../../../components/ui/ChipBar";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import Grid from "../../../components/ui/Grid";
import LoanCard from "../../../components/loans/LoanCard";
import { FadeIn, Skeleton } from "../../../components/ui/Motion";
import Screen from "../../../components/ui/Screen";
import { Empty, ErrorState } from "../../../components/ui/StateViews";
import type { Loan, LoanAction, LoanStatus } from "../../../types";

const STATUSES: LoanStatus[] = ["pendiente", "aprobado", "devuelto", "rechazado"];
const FILTERS = [{ value: "", label: "Todos" }, ...STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }))];

// Animación suave cuando una tarjeta cambia de lugar o desaparece.
const animateList = () => LayoutAnimation.configureNext(LayoutAnimation.create(260, "easeInEaseOut", "opacity"));

export default function Loans() {
  const { s } = useTheme();
  const { user } = useAuth();
  const toast = useToast();
  const staff = can.manageLoans(user);
  // El personal empieza viendo los pendientes (lo que tiene que revisar); el alumno, todos los suyos.
  const [status, setStatus] = useState<LoanStatus | "">(staff ? "pendiente" : "");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toDelete, setToDelete] = useState<Loan | null>(null); // Préstamo a confirmar antes de borrar.
  const loans = useLoader(() => loansService.list(status || undefined).then((r) => r.items), [status], {
    cacheKey: `loans-${user?.id}`,
  });

  // Aprobar, rechazar o registrar devolución.
  async function act(loan: Loan, action: LoanAction) {
    setBusyId(loan.id);
    try {
      const r = await loansService.act(loan.id, action);
      publishBook(r.book); // El stock del libro se actualiza en el catálogo.
      animateList();
      // Si con el estado nuevo ya no corresponde a este filtro, la tarjeta se va; si no, se actualiza.
      loans.setData((list) =>
        (list ?? []).flatMap((x) => (x.id !== loan.id ? [x] : status && r.loan.status !== status ? [] : [r.loan])),
      );
      toast({ type: "success", text: r.message });
    } catch (error) {
      toast({ type: "error", text: errorMessage(error, "No se pudo completar la acción.") });
      loans.reload(); // Puede que otro bibliotecario lo haya cambiado: trae el estado real.
    } finally {
      setBusyId(null);
    }
  }

  // Cancelar (alumno) o eliminar el registro (admin), después de confirmar.
  async function confirmDelete() {
    if (!toDelete) return;
    const loan = toDelete;
    setBusyId(loan.id);
    try {
      const r = await loansService.remove(loan.id);
      if (loan.status === "pendiente") adjustStock(loan.bookId, 1); // El ejemplar reservado vuelve.
      animateList();
      loans.setData((list) => (list ?? []).filter((x) => x.id !== loan.id));
      toast({ type: "success", text: r.message });
    } catch (error) {
      toast({ type: "error", text: errorMessage(error, "No se pudo eliminar.") });
    } finally {
      setBusyId(null);
      setToDelete(null);
    }
  }

  const isAdmin = user?.role === "admin";
  return (
    <Screen refreshing={loans.refreshing} onRefresh={loans.refresh}>
      <Text style={s.muted}>
        {staff
          ? "Revisá los pedidos de los alumnos y registrá las devoluciones."
          : "Seguí el estado de los libros que pediste."}
      </Text>

      {/* Filtro por estado */}
      <ChipBar options={FILTERS} value={status} onChange={(value) => setStatus(value as LoanStatus | "")} />

      {loans.loading ? (
        <Grid>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={150} />
          ))}
        </Grid>
      ) : loans.error && !loans.data ? (
        <ErrorState text={loans.error} onRetry={loans.retry} />
      ) : !loans.data?.length ? (
        <FadeIn>
          <Empty
            icon="file-tray-outline"
            title="No hay préstamos"
            text={staff ? "No hay préstamos con este estado." : "Pedí un libro desde el catálogo."}
          />
        </FadeIn>
      ) : (
        <Grid>
          {loans.data.map((loan, i) => (
            <FadeIn key={loan.id} index={i}>
              <LoanCard
                loan={loan}
                showStudent={staff}
                canManage={staff}
                canCancel={can.requestLoans(user) && loan.userId === user?.id}
                canDelete={isAdmin}
                busy={busyId === loan.id}
                onAction={(action) => act(loan, action)}
                onDelete={() => setToDelete(loan)}
              />
            </FadeIn>
          ))}
        </Grid>
      )}

      <ConfirmDialog
        visible={!!toDelete}
        title={isAdmin ? "Eliminar registro" : "Cancelar pedido"}
        text={
          isAdmin
            ? `Se eliminará el préstamo de «${toDelete?.bookTitle}». No se puede deshacer.`
            : `¿Cancelar el pedido de «${toDelete?.bookTitle}»?`
        }
        confirmLabel={isAdmin ? "Eliminar" : "Sí, cancelar"}
        loading={busyId === toDelete?.id}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </Screen>
  );
}

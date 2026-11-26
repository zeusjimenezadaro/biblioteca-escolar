// Detalle de un libro. Alumno: pedir préstamo. Personal: editar o eliminar.
// Se abre al instante con los datos del catálogo y muestra el stock en vivo: al pedir el último
// ejemplar, o si otro alumno lo pidió antes, aparece el aviso de que se agotó.
import { useState } from "react";
import { Text, View } from "react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import { useTheme } from "../../../theme/ThemeProvider";
import { findInCache, useLoader } from "../../../hooks/useLoader";
import { useResponsive } from "../../../hooks/useResponsive";
import { booksService, loansService } from "../../../services";
import { ApiError } from "../../../services/api";
import { publishBook, removeBook } from "../../../utils/bookCache";
import { can } from "../../../utils/roles";
import { Cover } from "../../../components/BookCard";
import Button from "../../../components/Button";
import ConfirmDialog from "../../../components/ConfirmDialog";
import InfoRow from "../../../components/InfoRow";
import Message from "../../../components/Message";
import { FadeIn, Skeleton } from "../../../components/Motion";
import Screen from "../../../components/Screen";
import StockBar from "../../../components/StockBar";
import { ErrorState } from "../../../components/StateViews";
import type { Book, Page } from "../../../types";

export default function BookDetail() {
  const { s, colors } = useTheme();
  const { user } = useAuth();
  const toast = useToast();
  const { isWide } = useResponsive();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookId = Number(id);
  const book = useLoader(() => booksService.get(bookId).then((r) => r.book), [id], {
    cacheKey: "book",
    // Mientras llega la respuesta, usa el libro que ya estaba en el catálogo.
    initial: () => findInCache<Page<Book>, Book>("catalog", (p) => p.items.find((b) => b.id === bookId)),
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [askDelete, setAskDelete] = useState(false);

  async function requestLoan() {
    setBusy(true);
    setMessage(null);
    try {
      const r = await loansService.request(bookId);
      publishBook(r.book); // El stock nuevo se ve acá y en el catálogo.
      setMessage({ type: "success", text: r.message });
    } catch (e) {
      setMessage({ type: "error", text: e instanceof Error ? e.message : "No se pudo pedir el préstamo." });
      // Si se agotó mientras mirabas, trae el stock real para mostrarlo.
      if (e instanceof ApiError && e.status === 409) {
        booksService.get(bookId).then((r) => publishBook(r.book)).catch(() => {});
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      const r = await booksService.remove(bookId);
      removeBook(bookId); // Desaparece del catálogo sin recargarlo.
      toast({ type: "success", text: r.message });
      router.back();
    } catch (e) {
      setAskDelete(false);
      setMessage({ type: "error", text: e instanceof Error ? e.message : "No se pudo eliminar." });
      setBusy(false);
    }
  }

  if (book.loading) {
    return (
      <Screen narrow>
        <Skeleton height={230} />
        <Skeleton height={160} />
      </Screen>
    );
  }
  if (!book.data) {
    return (
      <Screen narrow>
        <ErrorState text={book.error || "El libro no existe."} onRetry={book.retry} />
      </Screen>
    );
  }
  const b = book.data;
  const soldOut = b.availableCopies <= 0;

  return (
    <Screen narrow refreshing={book.refreshing} onRefresh={book.refresh}>
      <Stack.Screen options={{ title: b.title }} />

      {/* Portada y datos principales (en pantallas anchas, uno al lado del otro) */}
      <FadeIn>
        <View style={[s.card, { flexDirection: isWide ? "row" : "column", gap: 16, alignItems: isWide ? "flex-start" : "center", padding: 20 }]}>
          <Cover book={b} width={120} height={176} />
          <View style={{ flex: isWide ? 1 : undefined, alignSelf: "stretch", gap: 8, alignItems: isWide ? "flex-start" : "center" }}>
            <Text style={s.eyebrow}>{b.category.toUpperCase()}</Text>
            <Text style={[s.h1, { textAlign: isWide ? "left" : "center", fontSize: 25, lineHeight: 31 }]}>{b.title}</Text>
            <Text style={[s.text, { color: colors.muted }]}>{b.author}</Text>
            <View style={{ alignSelf: "stretch", marginTop: 6 }}>
              <StockBar available={b.availableCopies} total={b.totalCopies} big />
            </View>
          </View>
        </View>
      </FadeIn>

      {/* Aviso fijo cuando no quedan ejemplares */}
      {soldOut ? (
        <FadeIn>
          <Message type="error" text="¡Se agotó! No quedan ejemplares. Volvé a fijarte cuando alguien lo devuelva." />
        </FadeIn>
      ) : null}

      <FadeIn index={1}>
        <View style={s.card}>
          <InfoRow label="Categoría" value={b.category} />
          <InfoRow label="Año" value={b.year ? String(b.year) : "—"} />
          <InfoRow label="ISBN" value={b.isbn ?? "—"} />
          <InfoRow label="Ejemplares" value={`${b.availableCopies} disponibles de ${b.totalCopies}`} />
          {b.description ? <Text style={[s.text, { marginTop: 4 }]}>{b.description}</Text> : null}
        </View>
      </FadeIn>

      {message ? <Message type={message.type} text={message.text} /> : null}

      {/* Acciones según el rol */}
      {can.requestLoans(user) ? (
        <Button
          label={soldOut ? "Agotado" : "Pedir préstamo"}
          icon={soldOut ? "close-circle-outline" : "hand-left-outline"}
          onPress={requestLoan}
          loading={busy}
          disabled={soldOut}
        />
      ) : null}
      {can.manageBooks(user) ? (
        <View style={s.row}>
          <Button grow label="Editar" icon="create-outline" variant="secondary" onPress={() => router.push(`/libro/editar?id=${b.id}`)} />
          <Button grow label="Eliminar" icon="trash-outline" variant="danger" onPress={() => setAskDelete(true)} />
        </View>
      ) : null}

      <ConfirmDialog
        visible={askDelete}
        title="Eliminar libro"
        text={`Se eliminará «${b.title}» del catálogo junto con su historial de préstamos. No se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={busy}
        onConfirm={remove}
        onCancel={() => setAskDelete(false)}
      />
    </Screen>
  );
}

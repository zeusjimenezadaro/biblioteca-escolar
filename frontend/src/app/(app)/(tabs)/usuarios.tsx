// Gestión de usuarios (solo administrador): buscar, cambiar rol, activar/desactivar y eliminar.
import { useState } from "react";
import { LayoutAnimation } from "react-native";
import { Redirect } from "expo-router";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import { useDebounce } from "../../../hooks/useDebounce";
import { useLoader } from "../../../hooks/useLoader";
import { usersService } from "../../../services";
import { errorMessage } from "../../../utils/errors";
import { can } from "../../../utils/roles";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import Grid from "../../../components/ui/Grid";
import Screen from "../../../components/ui/Screen";
import TextField from "../../../components/ui/TextField";
import UserCard from "../../../components/users/UserCard";
import { FadeIn, Skeleton } from "../../../components/ui/Motion";
import { Empty, ErrorState } from "../../../components/ui/StateViews";
import type { Role, User } from "../../../types";

export default function Users() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [text, setText] = useState("");
  const q = useDebounce(text);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toDelete, setToDelete] = useState<User | null>(null);
  const users = useLoader(() => usersService.list(q).then((r) => r.items), [q], { cacheKey: "users" });

  // Si alguien que no es admin llega acá (por ejemplo, con un enlace), vuelve al inicio.
  if (!can.manageUsers(me)) return <Redirect href="/" />;

  // Cambia el rol o el estado y actualiza solo esa tarjeta.
  async function update(target: User, data: { role?: Role; active?: boolean }) {
    setBusyId(target.id);
    try {
      const r = await usersService.update(target.id, data);
      users.setData((list) => list?.map((u) => (u.id === target.id ? r.user : u)) ?? null);
      toast({ type: "success", text: r.message });
    } catch (error) {
      toast({ type: "error", text: errorMessage(error, "No se pudo actualizar.") });
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    const target = toDelete;
    setBusyId(target.id);
    try {
      const r = await usersService.remove(target.id);
      LayoutAnimation.configureNext(LayoutAnimation.create(260, "easeInEaseOut", "opacity")); // La tarjeta se va suave.
      users.setData((list) => list?.filter((u) => u.id !== target.id) ?? null);
      toast({ type: "success", text: r.message });
    } catch (error) {
      toast({ type: "error", text: errorMessage(error, "No se pudo eliminar.") });
    } finally {
      setBusyId(null);
      setToDelete(null);
    }
  }

  return (
    <Screen refreshing={users.refreshing} onRefresh={users.refresh}>
      <TextField
        label="Buscar usuarios"
        icon="search"
        value={text}
        onChangeText={setText}
        placeholder="Nombre o correo"
        autoCapitalize="none"
      />

      {users.loading ? (
        <Grid>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={230} />
          ))}
        </Grid>
      ) : users.error && !users.data ? (
        <ErrorState text={users.error} onRetry={users.retry} />
      ) : !users.data?.length ? (
        <Empty icon="people-outline" title="Sin resultados" text="No hay usuarios que coincidan con la búsqueda." />
      ) : (
        <Grid>
          {users.data.map((u, i) => (
            <FadeIn key={u.id} index={i}>
              <UserCard
                user={u}
                self={u.id === me?.id}
                busy={busyId === u.id}
                onChange={(data) => update(u, data)}
                onDelete={() => setToDelete(u)}
              />
            </FadeIn>
          ))}
        </Grid>
      )}

      <ConfirmDialog
        visible={!!toDelete}
        title="Eliminar usuario"
        text={`Se eliminará la cuenta de ${toDelete?.name} y todos sus préstamos. No se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={busyId === toDelete?.id}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </Screen>
  );
}

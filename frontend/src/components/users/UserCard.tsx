// Tarjeta de un usuario en la gestión del administrador: rol, estado de la cuenta y botón para eliminar.
// El administrador no puede cambiarse a sí mismo (para no quedarse sin acceso).
import { Switch, Text, View } from "react-native";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import Chip from "../ui/Chip";
import { useTheme } from "../../theme/ThemeProvider";
import { ROLE_LABELS } from "../../utils/roles";
import type { Role, User } from "../../types";

const ROLES: Role[] = ["admin", "bibliotecario", "alumno"];

type Props = {
  user: User;
  self: boolean; // Es la cuenta del administrador que está usando la app.
  busy: boolean;
  onChange: (data: { role?: Role; active?: boolean }) => void;
  onDelete: () => void;
};

export default function UserCard({ user, self, busy, onChange, onDelete }: Props) {
  const { s, colors } = useTheme();
  const locked = self || busy;
  return (
    <View style={[s.card, !user.active && { opacity: 0.7 }]}>
      <View style={s.row}>
        <Avatar name={user.name} url={user.avatarUrl} size={44} />
        <View style={s.flex}>
          <Text numberOfLines={1} style={s.h3}>
            {user.name} {self ? "(vos)" : ""}
          </Text>
          <Text numberOfLines={1} style={s.muted}>
            {user.email}
          </Text>
        </View>
      </View>

      <Text style={s.label}>Rol</Text>
      <View style={s.wrap}>
        {ROLES.map((role) => (
          <Chip
            key={role}
            label={ROLE_LABELS[role]}
            active={user.role === role}
            onPress={() => !locked && user.role !== role && onChange({ role })}
          />
        ))}
      </View>

      <View style={[s.row, { justifyContent: "space-between" }]}>
        <Text style={s.label}>{user.active ? "Cuenta activa" : "Cuenta desactivada"}</Text>
        <Switch
          accessibilityLabel={user.active ? "Desactivar cuenta" : "Activar cuenta"}
          value={user.active}
          disabled={locked}
          onValueChange={(active) => onChange({ active })}
          trackColor={{ true: colors.accent, false: colors.line }}
          thumbColor="#ffffff"
        />
      </View>

      {self ? (
        <Text style={s.small}>No podés cambiar tu propio rol ni desactivarte.</Text>
      ) : (
        <Button
          small
          icon="trash-outline"
          variant="danger"
          label="Eliminar usuario"
          onPress={onDelete}
          disabled={busy}
        />
      )}
    </View>
  );
}

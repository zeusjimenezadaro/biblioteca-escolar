// Insignias de rol y de estado de préstamo, con colores que se entienden de un vistazo.
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/ThemeProvider";
import { ROLE_ICONS, ROLE_LABELS, STATUS_LABELS } from "../../utils/roles";
import type { Colors } from "../../theme/colors";
import type { LoanStatus, Role } from "../../types";

// Pendiente = naranja, prestado = celeste, devuelto = verde, rechazado = rojo.
export function statusColor(status: LoanStatus, colors: Colors) {
  return {
    pendiente: { bg: colors.warningSoft, fg: colors.warning, icon: "time" as const },
    aprobado: { bg: colors.infoSoft, fg: colors.info, icon: "book" as const },
    devuelto: { bg: colors.successSoft, fg: colors.success, icon: "checkmark-done" as const },
    rechazado: { bg: colors.errorSoft, fg: colors.error, icon: "close" as const },
  }[status];
}

export function RoleBadge({ role, onHero, center }: { role: Role; onHero?: boolean; center?: boolean }) {
  const { s, colors } = useTheme();
  // Sobre el degradado, la insignia va blanca translúcida.
  const bg = onHero ? "rgba(255,255,255,0.22)" : colors.accentSoft;
  const fg = onHero ? "#ffffff" : colors.accent;
  return (
    <View style={[s.badge, { backgroundColor: bg }, center && { alignSelf: "center" }]}>
      <Ionicons name={ROLE_ICONS[role]} size={14} color={fg} />
      <Text style={[s.badgeText, { color: fg }]}>{ROLE_LABELS[role]}</Text>
    </View>
  );
}

export function StatusBadge({ status }: { status: LoanStatus }) {
  const { s, colors } = useTheme();
  const tone = statusColor(status, colors);
  return (
    <View style={[s.badge, { backgroundColor: tone.bg }]}>
      <Ionicons name={tone.icon} size={13} color={tone.fg} />
      <Text style={[s.badgeText, { color: tone.fg }]}>{STATUS_LABELS[status]}</Text>
    </View>
  );
}

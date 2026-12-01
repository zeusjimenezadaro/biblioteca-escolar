// Tarjeta del resumen del inicio: ícono, número grande (que cuenta hasta su valor) y descripción.
// Todas miden lo mismo (alto fijo y descripción de hasta 2 renglones), así la grilla queda pareja.
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CountUp } from "../ui/Motion";
import { useTheme } from "../../theme/ThemeProvider";
import type { Colors } from "../../theme/colors";

export type Tone = "accent" | "info" | "success" | "warning" | "error";

export type Stat = {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  value: number;
  label: string;
  tone: Tone;
};

// Color de fondo del ícono y color del ícono según el tono.
const toneColors = (colors: Colors, tone: Tone) =>
  ({
    accent: [colors.accentSoft, colors.accent],
    info: [colors.infoSoft, colors.info],
    success: [colors.successSoft, colors.success],
    warning: [colors.warningSoft, colors.warning],
    error: [colors.errorSoft, colors.error],
  })[tone];

export default function StatCard({ icon, value, label, tone }: Omit<Stat, "key">) {
  const { s, colors } = useTheme();
  const [background, foreground] = toneColors(colors, tone);
  return (
    <View style={[s.card, s.stat]} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={[s.iconBox, { backgroundColor: background }]}>
        <Ionicons name={icon} size={21} color={foreground} />
      </View>
      <View>
        <CountUp value={value} style={s.statValue} />
        <Text numberOfLines={2} style={s.statLabel}>
          {label}
        </Text>
      </View>
    </View>
  );
}

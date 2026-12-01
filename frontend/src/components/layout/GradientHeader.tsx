// Fondo de la barra superior con el degradado del color principal (se usa en «headerBackground»).
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../../theme/ThemeProvider";

export default function GradientHeader() {
  const { colors } = useTheme();
  return <LinearGradient colors={colors.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.4 }} style={{ flex: 1 }} />;
}

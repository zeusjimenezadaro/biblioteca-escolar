// Botón reutilizable: principal (degradado del color principal), secundario o de peligro, con ícono y estado de carga.
// Se hunde con un resorte al tocarlo.
import { ActivityIndicator, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "./Motion";
import { useTheme } from "../../theme/ThemeProvider";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean; // Muestra un indicador y bloquea el botón.
  disabled?: boolean;
  small?: boolean;
  grow?: boolean; // Ocupa el espacio disponible dentro de una fila.
};

export default function Button({
  label,
  onPress,
  variant = "primary",
  icon,
  loading = false,
  disabled = false,
  small,
  grow,
}: Props) {
  const { s, colors } = useTheme();
  const textColor = variant === "secondary" ? colors.accent : "#ffffff";
  const off = disabled || loading;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off, busy: loading }}
      disabled={off}
      onPress={onPress}
      style={[grow && s.flex, off && s.disabled]}
    >
      <View
        style={[
          s.button,
          small && s.buttonSmall,
          variant === "secondary" && s.buttonSecondary,
          variant === "danger" && s.buttonDanger,
        ]}
      >
        {/* El principal lleva el degradado de fondo */}
        {variant === "primary" ? (
          <LinearGradient colors={colors.gradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={s.fill} />
        ) : null}
        {loading ? (
          <ActivityIndicator color={textColor} />
        ) : icon ? (
          <Ionicons name={icon} size={18} color={textColor} />
        ) : null}
        <Text numberOfLines={1} style={[s.buttonText, { color: textColor }, small && { fontSize: 14 }]}>
          {label}
        </Text>
      </View>
    </PressableScale>
  );
}

// Botón flotante redondo (abajo a la derecha) con el degradado del color principal.
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PressableScale } from "./Motion";
import { useTheme } from "../../theme/ThemeProvider";

type Props = { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void };

export default function Fab({ icon, label, onPress }: Props) {
  const { s, colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      pressedScale={0.88}
      style={[s.fab, { bottom: 20, right: 20 + insets.right }]}
    >
      <LinearGradient colors={colors.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.fill} />
      <Ionicons name={icon} size={32} color="#ffffff" />
    </PressableScale>
  );
}

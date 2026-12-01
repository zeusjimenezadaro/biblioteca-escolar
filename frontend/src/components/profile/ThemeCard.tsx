// Preferencia de modo oscuro en el perfil (el cambio sale animado desde el centro de la pantalla).
import { Switch, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/ThemeProvider";

export default function ThemeCard() {
  const { s, colors, isDark, toggle } = useTheme();
  return (
    <View style={[s.card, s.row, { justifyContent: "space-between" }]}>
      <View style={[s.row, s.flex]}>
        <View style={[s.iconBox, { backgroundColor: colors.accentSoft }]}>
          <Ionicons name={isDark ? "moon" : "sunny"} size={20} color={colors.accent} />
        </View>
        <View style={s.flex}>
          <Text style={s.label}>Modo oscuro</Text>
          <Text style={s.small}>El color principal cambia según tu rol.</Text>
        </View>
      </View>
      <Switch
        accessibilityLabel="Modo oscuro"
        value={isDark}
        onValueChange={() => {
          toggle();
        }}
        trackColor={{ true: colors.accent, false: colors.line }}
        thumbColor="#ffffff"
      />
    </View>
  );
}

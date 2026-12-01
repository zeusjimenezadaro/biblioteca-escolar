// Línea separadora con un texto en el medio (ej.: «o continuá con»).
import { Text, View } from "react-native";
import { useTheme } from "../../theme/ThemeProvider";

export default function Divider({ label }: { label: string }) {
  const { s } = useTheme();
  return (
    <View style={s.divider}>
      <View style={s.dividerLine} />
      <Text style={s.small}>{label}</Text>
      <View style={s.dividerLine} />
    </View>
  );
}

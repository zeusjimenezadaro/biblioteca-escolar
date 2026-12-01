// Enlace al pie del login y del registro para pasar de una pantalla a la otra.
import { Text, View } from "react-native";
import { Link } from "expo-router";
import type { Href } from "expo-router";
import { useTheme } from "../../theme/ThemeProvider";

type Props = { question: string; action: string; href: Href };

export default function AuthSwitch({ question, action, href }: Props) {
  const { s } = useTheme();
  return (
    <View style={[s.row, { justifyContent: "center", flexWrap: "wrap" }]}>
      <Text style={s.muted}>{question}</Text>
      <Link href={href} replace style={s.link}>
        {action}
      </Link>
    </View>
  );
}

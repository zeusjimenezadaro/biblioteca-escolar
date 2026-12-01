// Encabezado de las pantallas de login y registro: logo, nombre y frase sobre el degradado del color de la app.
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/ThemeProvider";
import Hero from "../ui/Hero";
import { FadeIn } from "../ui/Motion";

export default function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  const { s } = useTheme();
  return (
    <FadeIn>
      <Hero style={{ alignItems: "center", paddingVertical: 30 }}>
        <View
          style={{
            width: 70,
            height: 70,
            borderRadius: 22,
            backgroundColor: "rgba(255,255,255,0.2)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="library" size={36} color="#ffffff" />
        </View>
        <Text style={[s.heroText, { fontWeight: "900", letterSpacing: 3 }]}>BIBLIOTECA ESCOLAR</Text>
        <Text accessibilityRole="header" style={[s.heroTitle, { textAlign: "center" }]}>
          {title}
        </Text>
        <Text style={[s.heroText, { textAlign: "center" }]}>{subtitle}</Text>
      </Hero>
    </FadeIn>
  );
}

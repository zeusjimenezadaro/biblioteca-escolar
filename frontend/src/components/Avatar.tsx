// Foto de perfil (si vino de una red social) o círculo con las iniciales.
import { Image, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../theme/ThemeProvider";
import { initials } from "../utils/roles";

type Props = { name: string; url?: string | null; size?: number; onHero?: boolean }; // onHero: va sobre el degradado.

export default function Avatar({ name, url, size = 56, onHero }: Props) {
  const { s, colors } = useTheme();
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (url) return <Image source={{ uri: url }} style={box} accessibilityLabel={`Foto de ${name}`} />;
  // Sin foto: iniciales blancas sobre el degradado del color principal
  // (o sobre blanco translúcido si ya está encima del degradado, para que se distinga).
  return (
    <View style={[s.avatar, box, { overflow: "hidden" }, onHero && { backgroundColor: "rgba(255,255,255,0.2)" }]}>
      {onHero ? null : (
        <LinearGradient colors={colors.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }} />
      )}
      <Text style={[s.avatarText, { fontSize: size * 0.36, color: "#ffffff" }]}>{initials(name)}</Text>
    </View>
  );
}

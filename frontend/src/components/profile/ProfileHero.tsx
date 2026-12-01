// Portada del perfil: foto o iniciales, nombre, correo y rol.
import { Text, View } from "react-native";
import Avatar from "../ui/Avatar";
import Hero from "../ui/Hero";
import { RoleBadge } from "../ui/Badges";
import { useTheme } from "../../theme/ThemeProvider";
import type { User } from "../../types";

export default function ProfileHero({ user }: { user: User }) {
  const { s } = useTheme();
  return (
    <Hero style={{ alignItems: "center", paddingVertical: 26 }}>
      <View style={s.heroAvatar}>
        <Avatar name={user.name} url={user.avatarUrl} size={84} onHero />
      </View>
      <Text style={[s.heroTitle, { textAlign: "center", fontSize: 22, lineHeight: 28 }]}>{user.name}</Text>
      <Text style={s.heroText}>{user.email}</Text>
      <RoleBadge role={user.role} onHero center />
    </Hero>
  );
}

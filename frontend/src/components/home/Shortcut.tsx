// Acceso rápido del inicio: lleva a otra pantalla. Alto fijo para que todos queden parejos.
import { Text, View } from "react-native";
import { router } from "expo-router";
import type { Href } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "../ui/Motion";
import { useTheme } from "../../theme/ThemeProvider";

export type ShortcutItem = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
  href: Href;
};

export default function Shortcut({ icon, title, text, href }: ShortcutItem) {
  const { s, colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={() => router.push(href)}
      style={[s.card, s.shortcut]}
    >
      <View style={[s.iconBox, { width: 48, height: 48, backgroundColor: colors.accentSoft }]}>
        <Ionicons name={icon} size={23} color={colors.accent} />
      </View>
      <View style={s.flex}>
        <Text numberOfLines={1} style={s.h3}>
          {title}
        </Text>
        <Text numberOfLines={1} style={s.muted}>
          {text}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.accent} />
    </PressableScale>
  );
}

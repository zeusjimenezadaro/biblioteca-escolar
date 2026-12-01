// Ícono de la barra de pestañas: relleno y sobre una píldora de color cuando está activo, contorno si no.
// Al activarse sube y crece con un resorte.
import { useEffect, useState } from "react";
import { Animated } from "react-native";
import type { ColorValue } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/ThemeProvider";

type IconName = keyof typeof Ionicons.glyphMap;
type Props = { name: string; color: ColorValue; focused: boolean };

export default function TabIcon({ name, color, focused }: Props) {
  const { s, colors } = useTheme();
  const [on] = useState(() => new Animated.Value(focused ? 1 : 0));

  useEffect(() => {
    Animated.spring(on, { toValue: focused ? 1 : 0, speed: 16, bounciness: 12, useNativeDriver: true }).start();
  }, [focused, on]);

  const lift = {
    transform: [
      { translateY: on.interpolate({ inputRange: [0, 1], outputRange: [0, -2] }) },
      { scale: on.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) },
    ],
  };
  const pill = {
    opacity: on,
    transform: [{ scaleX: on.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
  };

  return (
    <Animated.View style={[s.tabIcon, lift]}>
      <Animated.View style={[s.fill, s.tabPill, { backgroundColor: colors.accentSoft }, pill]} />
      <Ionicons name={(focused ? name : `${name}-outline`) as IconName} size={22} color={color as string} />
    </Animated.View>
  );
}

// Adaptador para «tabBarIcon» de las pestañas: tabIcon("home").
export const tabIcon = (name: string) =>
  function Icon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <TabIcon name={name} color={color} focused={focused} />;
  };

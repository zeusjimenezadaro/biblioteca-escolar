// Tarjeta de portada con el degradado del atardecer, un sol retro que sale al abrir y rayas de horizonte.
// Se usa en el inicio, el login, el registro y el perfil.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Animated, Easing, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../theme/ThemeProvider";

type Props = { children: ReactNode; style?: StyleProp<ViewStyle> };

export default function Hero({ children, style }: Props) {
  const { s, colors } = useTheme();
  const [rise] = useState(() => new Animated.Value(0));

  // El sol sale desde abajo y se acomoda, como un amanecer (una sola vez, para no gastar batería).
  useEffect(() => {
    Animated.timing(rise, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [rise]);

  return (
    <View style={[s.hero, { elevation: 6, shadowColor: colors.glow, shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } }, style]}>
      <LinearGradient colors={colors.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }} />

      {/* Sol retro (decorativo) */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          right: -30,
          top: -40,
          width: 150,
          height: 150,
          borderRadius: 75,
          overflow: "hidden",
          opacity: rise.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] }),
          transform: [
            { translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [70, 0] }) },
            { scale: rise.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) },
          ],
        }}
      >
        <LinearGradient colors={["#fff3a8", "#ffb347", "#ff5e8a"]} style={{ flex: 1 }} />
      </Animated.View>

      {/* Rayas del horizonte (decorativas) */}
      <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, bottom: 0, gap: 5, opacity: 0.18 }}>
        {[2, 3, 4, 6].map((h) => (
          <View key={h} style={{ height: h, backgroundColor: "#ffffff" }} />
        ))}
      </View>

      {children}
    </View>
  );
}

// Tarjeta de portada con el degradado del color principal y dos círculos decorativos
// que entran flotando al abrir. Se usa en el inicio, el login, el registro y el perfil.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Animated, Easing, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../../theme/ThemeProvider";

type Props = { children: ReactNode; style?: StyleProp<ViewStyle> };

export default function Hero({ children, style }: Props) {
  const { s, colors } = useTheme();
  const [enter] = useState(() => new Animated.Value(0));

  // Los círculos se acomodan una sola vez al abrir (sin animaciones infinitas, para cuidar la batería).
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enter]);

  // Círculo translúcido que entra desde un costado.
  const bubble = (size: number, pos: ViewStyle, from: number) => (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: "rgba(255,255,255,0.10)",
        ...pos,
        opacity: enter,
        transform: [
          { translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) },
          { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) },
        ],
      }}
    />
  );

  return (
    <View
      style={[
        s.hero,
        {
          elevation: 4,
          shadowColor: colors.shadow,
          shadowOpacity: 0.2,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
        },
        style,
      ]}
    >
      <LinearGradient colors={colors.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.fill} />
      {bubble(170, { right: -50, top: -60 }, 40)}
      {bubble(90, { right: 40, bottom: -45 }, 60)}
      {children}
    </View>
  );
}

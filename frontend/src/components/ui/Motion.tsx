// Animaciones reutilizables. Todas usan el motor nativo (useNativeDriver) para ir fluidas a 60 cuadros.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Animated, Easing, Pressable, Text } from "react-native";
import type { PressableProps, StyleProp, TextStyle, ViewStyle } from "react-native";
import { useTheme } from "../../theme/ThemeProvider";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Aparece subiendo y aclarándose. «index» escalona la entrada de las tarjetas de una lista.
export function FadeIn({
  children,
  index = 0,
  style,
}: {
  children: ReactNode;
  index?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [progress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 420,
      delay: Math.min(index, 8) * 45, // Como mucho 8 escalones: las listas largas no esperan de más.
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [progress, index]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

// Botón que se hunde con un resorte al tocarlo y rebota al soltarlo.
type ScaleProps = Omit<PressableProps, "style"> & { style?: StyleProp<ViewStyle>; pressedScale?: number };
export function PressableScale({ style, pressedScale = 0.96, onPressIn, onPressOut, children, ...props }: ScaleProps) {
  const [scale] = useState(() => new Animated.Value(1));
  const spring = (toValue: number) =>
    Animated.spring(scale, { toValue, speed: 40, bounciness: 8, useNativeDriver: true }).start();
  return (
    <AnimatedPressable
      {...props}
      onPressIn={(e) => {
        spring(pressedScale);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        spring(1);
        onPressOut?.(e);
      }}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}

// Número que cuenta desde el valor anterior hasta el nuevo (estadísticas).
export function CountUp({ value, style }: { value: number; style?: StyleProp<TextStyle> }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const anim = new Animated.Value(from.current);
    const id = anim.addListener(({ value: v }) => setShown(Math.round(v)));
    Animated.timing(anim, {
      toValue: value,
      duration: 750,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(() => {
      from.current = value;
    });
    return () => anim.removeListener(id);
  }, [value]);
  return <Text style={style}>{shown}</Text>;
}

// Bloque gris que «late» mientras se carga por primera vez (en lugar de un círculo girando).
export function Skeleton({ height, style }: { height: number; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const [pulse] = useState(() => new Animated.Value(0.45));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 650,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return (
    <Animated.View style={[{ height, borderRadius: 22, backgroundColor: colors.cardAlt, opacity: pulse }, style]} />
  );
}

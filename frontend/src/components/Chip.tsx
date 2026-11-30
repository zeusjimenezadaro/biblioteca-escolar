// Botón tipo «píldora» para filtros (categorías, estados, roles).
// El activo se pinta con el degradado y aparece con un fundido suave.
import { useEffect, useState } from "react";
import { Animated, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { PressableScale } from "./Motion";
import { useTheme } from "../theme/ThemeProvider";

type Props = { label: string; active: boolean; onPress: () => void };

export default function Chip({ label, active, onPress }: Props) {
  const { s, colors } = useTheme();
  const [on] = useState(() => new Animated.Value(active ? 1 : 0));
  useEffect(() => {
    Animated.timing(on, { toValue: active ? 1 : 0, duration: 220, useNativeDriver: true }).start();
  }, [active, on]);
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      pressedScale={0.92}
      style={[s.chip, active && s.chipActive]}
    >
      <Animated.View style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, opacity: on }}>
        <LinearGradient colors={colors.gradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ flex: 1 }} />
      </Animated.View>
      <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
    </PressableScale>
  );
}

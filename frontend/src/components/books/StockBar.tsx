// Stock de un libro: barra que se llena según los ejemplares disponibles y texto con la cantidad.
// Verde si hay varios, naranja si queda uno solo y rojo con «¡Agotado!» si no queda ninguno.
import { useEffect, useState } from "react";
import { Animated, Easing, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/ThemeProvider";

type Props = { available: number; total: number; big?: boolean };

export function stockState(available: number) {
  return available <= 0 ? "agotado" : available === 1 ? "ultimo" : "hay";
}

export default function StockBar({ available, total, big }: Props) {
  const { s, colors } = useTheme();
  const state = stockState(available);
  const color = state === "agotado" ? colors.error : state === "ultimo" ? colors.warning : colors.success;
  const fraction = total > 0 ? Math.max(0, Math.min(1, available / total)) : 0;
  const [fill] = useState(() => new Animated.Value(fraction));

  // La barra se desliza hasta el nuevo valor cuando cambia el stock.
  useEffect(() => {
    Animated.timing(fill, {
      toValue: fraction,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [fill, fraction]);

  const label =
    state === "agotado"
      ? "¡Agotado!"
      : state === "ultimo"
        ? `¡Queda 1 de ${total}!`
        : `${available} de ${total} disponibles`;

  return (
    <View style={{ gap: 6 }}>
      <View style={[s.row, { gap: 6 }]}>
        <Ionicons
          name={state === "agotado" ? "close-circle" : state === "ultimo" ? "alert-circle" : "checkmark-circle"}
          size={big ? 18 : 14}
          color={color}
        />
        <Text style={[big ? s.text : s.small, { color, fontWeight: "800", fontVariant: ["tabular-nums"] }]}>
          {label}
        </Text>
      </View>
      <View style={{ height: big ? 10 : 6, borderRadius: 6, backgroundColor: colors.cardAlt, overflow: "hidden" }}>
        <Animated.View
          style={{
            height: "100%",
            borderRadius: 6,
            backgroundColor: color,
            width: fill.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }),
          }}
        />
      </View>
    </View>
  );
}

// Botón de la barra superior para cambiar entre modo claro y oscuro.
// El sol y la luna giran y se cruzan con un resorte; el cambio de colores sale desde el botón.
import { useEffect, useRef, useState } from "react";
import type { ComponentRef } from "react";
import { Animated, Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/ThemeProvider";

export default function ThemeToggle() {
  const { isDark, toggle } = useTheme();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [progress] = useState(() => new Animated.Value(isDark ? 1 : 0)); // 0 = luna, 1 = sol.
  const [pop] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.spring(progress, { toValue: isDark ? 1 : 0, speed: 10, bounciness: 9, useNativeDriver: true }).start();
  }, [isDark, progress]);

  function press() {
    // Pequeño «salto» del botón.
    pop.setValue(0.75);
    Animated.spring(pop, { toValue: 1, speed: 14, bounciness: 14, useNativeDriver: true }).start();
    // El círculo del tema nuevo crece desde el centro del botón. Si el cambio se aceptó
    // (no había otro en curso), el ícono empieza a girar enseguida, sin esperar a los colores.
    ref.current?.measureInWindow((x, y, w, h) => {
      if (toggle({ x: x + w / 2, y: y + h / 2 })) {
        Animated.spring(progress, { toValue: isDark ? 0 : 1, speed: 10, bounciness: 9, useNativeDriver: true }).start();
      }
    });
  }

  // En modo oscuro se ve el sol (para pasar a claro) y en modo claro, la luna.
  const sun = {
    opacity: progress,
    transform: [
      { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ["-140deg", "0deg"] }) },
      { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) },
    ],
  };
  const moon = {
    opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    transform: [
      { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "140deg"] }) },
      { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.2] }) },
    ],
  };

  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={isDark ? "Activar modo claro" : "Activar modo oscuro"}
      onPress={press}
      hitSlop={10}
      style={{ marginHorizontal: 8 }}
    >
      <Animated.View
        style={{
          width: 38,
          height: 38,
          borderRadius: 19,
          backgroundColor: "rgba(255,255,255,0.18)",
          alignItems: "center",
          justifyContent: "center",
          transform: [{ scale: pop }],
        }}
      >
        <Animated.View style={[{ position: "absolute" }, sun]}>
          <Ionicons name="sunny" size={22} color="#ffd75e" />
        </Animated.View>
        <Animated.View style={[{ position: "absolute" }, moon]}>
          <Ionicons name="moon" size={20} color="#ffffff" />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

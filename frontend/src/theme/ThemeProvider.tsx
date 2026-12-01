// Tema claro/oscuro: sigue el del celular hasta que el usuario elige uno, y recuerda la elección.
// El cambio es animado: un círculo con el color del tema nuevo crece desde el botón que se tocó,
// cubre la pantalla y se desvanece cuando la app ya se dibujó con los colores nuevos.
// El color principal es dinámico: lo fija el rol de quien ingresó (ver colors.ts).
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Animated, Easing, useColorScheme, useWindowDimensions, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { palette } from "./colors";
import type { Colors, TintName } from "./colors";
import { makeStyles } from "./styles";
import type { Styles } from "./styles";

const KEY = "biblioteca.theme";

type Point = { x: number; y: number };
type Theme = {
  isDark: boolean;
  colors: Colors;
  s: Styles;
  // origin: desde dónde crece el círculo (por defecto, el centro).
  // Devuelve false si ya había un cambio en curso (se ignora el toque).
  toggle: (origin?: Point) => boolean;
  setTint: (tint: TintName) => void; // Cambia el color principal (según el rol).
};
const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const { width, height } = useWindowDimensions();
  const [choice, setChoice] = useState<"light" | "dark" | null>(null);
  const [tint, setTint] = useState<TintName>("app");
  const [wipe, setWipe] = useState<(Point & { color: string }) | null>(null); // Círculo de transición.
  const [scale] = useState(() => new Animated.Value(0));
  const [fade] = useState(() => new Animated.Value(1));
  const busy = useRef(false); // Evita dos cambios a la vez si se toca rápido.
  const size = useRef({ width, height });

  // Lee la elección guardada al abrir la app.
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => (v === "light" || v === "dark") && setChoice(v))
      .catch(() => {});
  }, []);

  const isDark = (choice ?? system) === "dark";
  const isDarkRef = useRef(isDark);
  const tintRef = useRef(tint);
  // Guarda los valores actuales para usarlos dentro de toggle sin recrearlo.
  useLayoutEffect(() => {
    isDarkRef.current = isDark;
    tintRef.current = tint;
    size.current = { width, height };
  });

  const toggle = useCallback(
    (origin?: Point) => {
      if (busy.current) return false;
      busy.current = true;
      const next = isDarkRef.current ? "light" : "dark";
      const { width: w, height: h } = size.current;
      setWipe({ x: origin?.x ?? w / 2, y: origin?.y ?? h / 2, color: palette(next === "dark", tintRef.current).bg });
      scale.setValue(0);
      fade.setValue(1);
      // 1. El círculo crece hasta cubrir toda la pantalla.
      Animated.timing(scale, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        // 2. Con la pantalla tapada se cambian los colores (el paso 3 está en el efecto de abajo).
        setChoice(next);
        AsyncStorage.setItem(KEY, next).catch(() => {});
      });
      return true;
    },
    [scale, fade],
  );

  // 3. Cuando la app ya se dibujó con el tema nuevo, el círculo se desvanece.
  useEffect(() => {
    if (!wipe) return;
    const timer = setTimeout(() => {
      Animated.timing(fade, {
        toValue: 0,
        duration: 320,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        setWipe(null);
        busy.current = false;
      });
    }, 40);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo debe correr cuando cambia el tema.
  }, [isDark]);

  // Los estilos se recalculan solo cuando cambia el tema o el rol.
  const value = useMemo<Theme>(() => {
    const colors = palette(isDark, tint);
    return { isDark, colors, s: makeStyles(colors), toggle, setTint };
  }, [isDark, tint, toggle]);

  // Radio necesario para que el círculo cubra hasta la esquina más lejana.
  const radius = wipe ? Math.hypot(Math.max(wipe.x, width - wipe.x), Math.max(wipe.y, height - wipe.y)) + 4 : 0;

  return (
    <ThemeContext.Provider value={value}>
      <View style={{ flex: 1, backgroundColor: value.colors.bg }}>
        {children}
        {wipe ? (
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: "absolute",
                left: wipe.x - radius,
                top: wipe.y - radius,
                width: radius * 2,
                height: radius * 2,
                borderRadius: radius,
                backgroundColor: wipe.color,
                opacity: fade,
                transform: [{ scale }],
              },
            ]}
          />
        ) : null}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("useTheme debe usarse dentro de ThemeProvider.");
  return theme;
}

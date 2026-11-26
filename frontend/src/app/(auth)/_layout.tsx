// Pantallas sin sesión: inicio de sesión y registro.
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useTheme } from "../../theme/ThemeProvider";

export default function AuthLayout() {
  const { colors, isDark } = useTheme();
  return (
    <>
      {/* Sin barra superior de color: el reloj y la batería se ven oscuros sobre el fondo claro. */}
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: "fade" }} />
    </>
  );
}

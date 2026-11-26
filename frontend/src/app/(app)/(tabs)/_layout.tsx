// Barra de pestañas inferior. La pestaña «Usuarios» solo aparece para el administrador.
// El ícono de la pestaña activa sube y crece con un resorte, sobre una píldora de color.
import { useEffect, useState } from "react";
import { Animated } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import type { ColorValue } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../theme/ThemeProvider";
import { can } from "../../../utils/roles";
import GradientHeader from "../../../components/GradientHeader";
import ThemeToggle from "../../../components/ThemeToggle";

type IconName = keyof typeof Ionicons.glyphMap;

// Ícono animado: relleno cuando está activa, contorno cuando no.
function TabIcon({ name, color, focused }: { name: string; color: ColorValue; focused: boolean }) {
  const { colors } = useTheme();
  const [on] = useState(() => new Animated.Value(focused ? 1 : 0));
  useEffect(() => {
    Animated.spring(on, { toValue: focused ? 1 : 0, speed: 16, bounciness: 12, useNativeDriver: true }).start();
  }, [focused, on]);
  return (
    <Animated.View
      style={{
        width: 52,
        height: 30,
        borderRadius: 15,
        alignItems: "center",
        justifyContent: "center",
        transform: [
          { translateY: on.interpolate({ inputRange: [0, 1], outputRange: [0, -2] }) },
          { scale: on.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) },
        ],
      }}
    >
      {/* Píldora de color detrás del ícono activo */}
      <Animated.View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          borderRadius: 15,
          backgroundColor: colors.accentSoft,
          opacity: on,
          transform: [{ scaleX: on.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
        }}
      />
      <Ionicons name={(focused ? name : `${name}-outline`) as IconName} size={22} color={color as string} />
    </Animated.View>
  );
}

const icon = (name: string) =>
  function Icon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <TabIcon name={name} color={color} focused={focused} />;
  };

export default function TabsLayout() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerBackground: () => <GradientHeader />,
        headerTintColor: "#ffffff",
        headerTitleStyle: { fontWeight: "900", letterSpacing: 0.3 },
        headerRight: () => <ThemeToggle />,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.line,
          height: 66 + insets.bottom,
          paddingBottom: 8 + insets.bottom,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "800" },
        sceneStyle: { backgroundColor: colors.bg },
        animation: "shift", // Las pantallas se deslizan suave al cambiar de pestaña.
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Inicio", tabBarIcon: icon("home") }} />
      <Tabs.Screen name="catalogo" options={{ title: "Catálogo", tabBarIcon: icon("book") }} />
      <Tabs.Screen
        name="prestamos"
        options={{ title: can.manageLoans(user) ? "Préstamos" : "Mis préstamos", tabBarIcon: icon("swap-horizontal") }}
      />
      {/* href: null oculta la pestaña a quien no es administrador */}
      <Tabs.Screen
        name="usuarios"
        options={{ title: "Usuarios", tabBarIcon: icon("people"), href: can.manageUsers(user) ? undefined : null }}
      />
      <Tabs.Screen name="perfil" options={{ title: "Perfil", tabBarIcon: icon("person-circle") }} />
    </Tabs>
  );
}

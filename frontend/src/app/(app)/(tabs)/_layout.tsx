// Barra de pestañas inferior. La pestaña «Usuarios» solo aparece para el administrador.
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../theme/ThemeProvider";
import { can } from "../../../utils/roles";
import GradientHeader from "../../../components/layout/GradientHeader";
import { tabIcon } from "../../../components/layout/TabIcon";
import ThemeToggle from "../../../components/layout/ThemeToggle";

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
      <Tabs.Screen name="index" options={{ title: "Inicio", tabBarIcon: tabIcon("home") }} />
      <Tabs.Screen name="catalogo" options={{ title: "Catálogo", tabBarIcon: tabIcon("book") }} />
      <Tabs.Screen
        name="prestamos"
        options={{
          title: can.manageLoans(user) ? "Préstamos" : "Mis préstamos",
          tabBarIcon: tabIcon("swap-horizontal"),
        }}
      />
      {/* href: null oculta la pestaña a quien no es administrador */}
      <Tabs.Screen
        name="usuarios"
        options={{ title: "Usuarios", tabBarIcon: tabIcon("people"), href: can.manageUsers(user) ? undefined : null }}
      />
      <Tabs.Screen name="perfil" options={{ title: "Perfil", tabBarIcon: tabIcon("person-circle") }} />
    </Tabs>
  );
}

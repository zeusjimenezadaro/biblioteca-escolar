// Inicio: saludo y resumen distinto para cada rol, con accesos rápidos.
import { Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../theme/ThemeProvider";
import { useLoader } from "../../../hooks/useLoader";
import { statsService } from "../../../services";
import { can } from "../../../utils/roles";
import { RoleBadge } from "../../../components/Badges";
import Avatar from "../../../components/Avatar";
import Grid from "../../../components/Grid";
import Hero from "../../../components/Hero";
import { CountUp, FadeIn, PressableScale, Skeleton } from "../../../components/Motion";
import Screen from "../../../components/Screen";
import { ErrorState } from "../../../components/StateViews";
import type { Href } from "expo-router";

type IconName = keyof typeof Ionicons.glyphMap;
type Tone = "accent" | "info" | "success" | "warning" | "error";

// Saludo según la hora del día.
function greeting() {
  const h = new Date().getHours();
  return h < 6 ? "Buenas noches" : h < 13 ? "Buen día" : h < 20 ? "Buenas tardes" : "Buenas noches";
}

// Tarjeta con un número grande (que cuenta hasta su valor) y su descripción.
// Todas miden lo mismo (alto fijo y descripción de hasta 2 renglones), así la grilla queda pareja.
function Stat({ icon, value, label, tone = "accent" }: { icon: IconName; value: number; label: string; tone?: Tone }) {
  const { s, colors } = useTheme();
  const palette = {
    accent: [colors.accentSoft, colors.accent],
    info: [colors.infoSoft, colors.info],
    success: [colors.successSoft, colors.success],
    warning: [colors.warningSoft, colors.warning],
    error: [colors.errorSoft, colors.error],
  }[tone];
  return (
    <View style={[s.card, s.stat]} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: palette[0], alignItems: "center", justifyContent: "center" }}>
        <Ionicons name={icon} size={21} color={palette[1]} />
      </View>
      <View>
        <CountUp value={value} style={s.statValue} />
        <Text numberOfLines={2} style={[s.statLabel, { height: 36 }]}>
          {label}
        </Text>
      </View>
    </View>
  );
}

// Acceso rápido a otra pantalla.
function Shortcut({ icon, title, text, href }: { icon: IconName; title: string; text: string; href: Href }) {
  const { s, colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={() => router.push(href)}
      style={[s.card, { flexDirection: "row", alignItems: "center", gap: 14, height: 82 }]}
    >
      <View style={[s.avatar, { width: 48, height: 48, borderRadius: 14 }]}>
        <Ionicons name={icon} size={23} color={colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={s.h3}>
          {title}
        </Text>
        <Text numberOfLines={1} style={s.muted}>
          {text}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.accent} />
    </PressableScale>
  );
}

export default function Home() {
  const { s } = useTheme();
  const { user } = useAuth();
  const { data, error, loading, refreshing, refresh, retry } = useLoader(() => statsService.get().then((r) => r.stats), [], {
    cacheKey: `stats-${user?.id}`,
  });
  if (!user) return null;
  const firstName = user.name.split(" ")[0];

  const stats = data?.myLoans
    ? [
        <Stat key="p" icon="time-outline" value={data.myLoans.pendiente ?? 0} label="Pedidos pendientes" tone="warning" />,
        <Stat key="a" icon="book-outline" value={data.myLoans.aprobado ?? 0} label="Libros en mi poder" tone="info" />,
        <Stat key="d" icon="checkmark-done-outline" value={data.myLoans.devuelto ?? 0} label="Devueltos" tone="success" />,
        <Stat key="r" icon="close-circle-outline" value={data.myLoans.rechazado ?? 0} label="Rechazados" tone="error" />,
      ]
    : data
      ? [
          <Stat key="t" icon="library-outline" value={data.books?.titles ?? 0} label="Títulos en el catálogo" />,
          <Stat key="e" icon="layers-outline" value={data.books?.available ?? 0} label={`Disponibles de ${data.books?.copies ?? 0} ejemplares`} tone="success" />,
          <Stat key="p" icon="time-outline" value={data.loans?.pendiente ?? 0} label="Pedidos por revisar" tone="warning" />,
          <Stat key="v" icon="alert-circle-outline" value={data.overdue ?? 0} label="Devoluciones vencidas" tone="error" />,
          ...(data.users
            ? [
                <Stat key="u" icon="people-outline" value={Object.values(data.users).reduce((a, b) => a + (b ?? 0), 0)} label="Usuarios registrados" />,
                <Stat key="al" icon="school-outline" value={data.users.alumno ?? 0} label="Alumnos" tone="info" />,
              ]
            : []),
        ]
      : [];

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      {/* Bienvenida */}
      <FadeIn>
        <Hero style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 24 }}>
          <View style={{ borderRadius: 33, borderWidth: 3, borderColor: "rgba(255,255,255,0.6)" }}>
            <Avatar name={user.name} url={user.avatarUrl} size={60} onHero />
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={s.heroText}>{greeting()},</Text>
            <Text numberOfLines={1} style={s.heroTitle}>
              {firstName}
            </Text>
            <RoleBadge role={user.role} onHero />
          </View>
        </Hero>
      </FadeIn>

      {/* Resumen según el rol */}
      <Text style={s.sectionTitle}>Resumen</Text>
      {loading ? (
        <Grid min={2}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height={156} />
          ))}
        </Grid>
      ) : error && !data ? (
        <ErrorState text={error} onRetry={retry} />
      ) : (
        <Grid min={2}>
          {stats.map((stat, i) => (
            <FadeIn key={i} index={i}>
              {stat}
            </FadeIn>
          ))}
        </Grid>
      )}

      {/* Accesos rápidos según lo que puede hacer el rol */}
      <Text style={s.sectionTitle}>Accesos rápidos</Text>
      <Grid>
        <FadeIn index={1}>
          <Shortcut icon="search" title="Buscar libros" text="Explorá el catálogo completo." href="/catalogo" />
        </FadeIn>
        {can.requestLoans(user) ? (
          <FadeIn index={2}>
            <Shortcut icon="swap-horizontal" title="Mis préstamos" text="Seguí el estado de tus pedidos." href="/prestamos" />
          </FadeIn>
        ) : null}
        {can.manageLoans(user) ? (
          <FadeIn index={2}>
            <Shortcut icon="checkmark-circle-outline" title="Revisar préstamos" text="Aprobá o rechazá pedidos." href="/prestamos" />
          </FadeIn>
        ) : null}
        {can.manageBooks(user) ? (
          <FadeIn index={3}>
            <Shortcut icon="add-circle-outline" title="Agregar libro" text="Cargá un título nuevo." href="/libro/editar" />
          </FadeIn>
        ) : null}
        {can.manageUsers(user) ? (
          <FadeIn index={4}>
            <Shortcut icon="people-outline" title="Gestionar usuarios" text="Roles y estado de las cuentas." href="/usuarios" />
          </FadeIn>
        ) : null}
      </Grid>
    </Screen>
  );
}

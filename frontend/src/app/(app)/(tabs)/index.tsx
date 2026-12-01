// Inicio: saludo, resumen con números según el rol y accesos rápidos.
import { Text, View } from "react-native";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../theme/ThemeProvider";
import { useLoader } from "../../../hooks/useLoader";
import { statsService } from "../../../services";
import { greeting, shortcutsFor, statsFor } from "../../../utils/home";
import { RoleBadge } from "../../../components/ui/Badges";
import Avatar from "../../../components/ui/Avatar";
import Grid from "../../../components/ui/Grid";
import Hero from "../../../components/ui/Hero";
import { FadeIn, Skeleton } from "../../../components/ui/Motion";
import Screen from "../../../components/ui/Screen";
import Shortcut from "../../../components/home/Shortcut";
import StatCard from "../../../components/home/StatCard";
import { ErrorState } from "../../../components/ui/StateViews";

export default function Home() {
  const { s } = useTheme();
  const { user } = useAuth();
  const stats = useLoader(() => statsService.get().then((r) => r.stats), [], { cacheKey: `stats-${user?.id}` });
  if (!user) return null;

  return (
    <Screen refreshing={stats.refreshing} onRefresh={stats.refresh}>
      {/* Bienvenida */}
      <FadeIn>
        <Hero style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 24 }}>
          <View style={s.heroAvatar}>
            <Avatar name={user.name} url={user.avatarUrl} size={60} onHero />
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={s.heroText}>{greeting()},</Text>
            <Text numberOfLines={1} style={s.heroTitle}>
              {user.name.split(" ")[0]}
            </Text>
            <RoleBadge role={user.role} onHero />
          </View>
        </Hero>
      </FadeIn>

      {/* Resumen según el rol */}
      <Text style={s.sectionTitle}>Resumen</Text>
      {stats.loading ? (
        <Grid min={2}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height={156} />
          ))}
        </Grid>
      ) : stats.error && !stats.data ? (
        <ErrorState text={stats.error} onRetry={stats.retry} />
      ) : (
        <Grid min={2}>
          {(stats.data ? statsFor(stats.data) : []).map(({ key, ...stat }, i) => (
            <FadeIn key={key} index={i}>
              <StatCard {...stat} />
            </FadeIn>
          ))}
        </Grid>
      )}

      {/* Accesos rápidos según lo que puede hacer el rol */}
      <Text style={s.sectionTitle}>Accesos rápidos</Text>
      <Grid>
        {shortcutsFor(user).map((item, i) => (
          <FadeIn key={item.title} index={i + 1}>
            <Shortcut {...item} />
          </FadeIn>
        ))}
      </Grid>
    </Screen>
  );
}

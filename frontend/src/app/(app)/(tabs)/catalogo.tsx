// Catálogo: búsqueda, filtro por categoría, paginación y (para el personal) botón para agregar.
// Se dibuja al instante con lo último que se vio y se actualiza por detrás, sin perder las páginas cargadas.
import { useEffect, useRef, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../theme/ThemeProvider";
import { useLoader } from "../../../hooks/useLoader";
import { booksService } from "../../../services";
import { can } from "../../../utils/roles";
import BookCard from "../../../components/BookCard";
import Button from "../../../components/Button";
import Chip from "../../../components/Chip";
import Grid from "../../../components/Grid";
import { FadeIn, PressableScale, Skeleton } from "../../../components/Motion";
import Screen from "../../../components/Screen";
import TextField from "../../../components/TextField";
import { Empty, ErrorState } from "../../../components/StateViews";
import type { Book, Page } from "../../../types";

// Junta varias páginas en una sola lista (sin repetir libros).
function merge(pages: Page<Book>[]): Page<Book> {
  const seen = new Set<number>();
  const items = pages.flatMap((p) => p.items).filter((b) => !seen.has(b.id) && seen.add(b.id));
  const last = pages[pages.length - 1]!;
  return { items, total: last.total, pages: last.pages, page: last.page };
}

export default function Catalog() {
  const { s, colors } = useTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState(""); // Lo que se escribe en el buscador.
  const [q, setQ] = useState(""); // Búsqueda aplicada (espera a que se deje de escribir).
  const [category, setCategory] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState("");
  const loadedPages = useRef<Record<string, number>>({}); // Páginas cargadas de cada búsqueda.
  const filterKey = JSON.stringify([q, category]);

  // Espera 400 ms sin escribir antes de buscar (no consulta la API con cada letra).
  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), 400);
    return () => clearTimeout(timer);
  }, [text]);

  const categories = useLoader(() => booksService.categories().then((r) => r.categories), [], { cacheKey: "categories" });
  // Al actualizar, vuelve a traer todas las páginas que ya se habían cargado (la lista no se achica).
  const books = useLoader(
    async () => {
      const count = loadedPages.current[filterKey] ?? 1;
      const pages = await Promise.all(Array.from({ length: count }, (_, i) => booksService.list({ q, category, page: i + 1 })));
      return merge(pages);
    },
    [q, category],
    { cacheKey: "catalog" },
  );

  // Carga la página siguiente y la agrega abajo.
  async function loadMore() {
    if (!books.data) return;
    setLoadingMore(true);
    setMoreError("");
    try {
      const next = await booksService.list({ q, category, page: books.data.page + 1 });
      loadedPages.current[filterKey] = next.page;
      books.setData((d) => (d ? merge([d, next]) : d));
    } catch (e) {
      setMoreError(e instanceof Error ? e.message : "No se pudieron cargar más libros.");
    } finally {
      setLoadingMore(false);
    }
  }

  const items = books.data?.items ?? [];
  const canAdd = can.manageBooks(user);

  return (
    <View style={s.flex}>
      <Screen refreshing={books.refreshing} onRefresh={books.refresh} bottomSpace={canAdd ? 84 : 0}>
        <TextField
          label="Buscar"
          icon="search"
          value={text}
          onChangeText={setText}
          placeholder="Título, autor o ISBN"
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />

        {/* Categorías (deslizables en celular) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
          <Chip label="Todas" active={!category} onPress={() => setCategory("")} />
          {(categories.data ?? []).map((c) => (
            <Chip key={c} label={c} active={category === c} onPress={() => setCategory(category === c ? "" : c)} />
          ))}
        </ScrollView>

        {books.loading ? (
          // Primera carga: tarjetas «fantasma» con la forma de las reales.
          <Grid>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} height={150} />
            ))}
          </Grid>
        ) : books.error && !books.data ? (
          <ErrorState text={books.error} onRetry={books.retry} />
        ) : items.length === 0 ? (
          <Empty icon="search-outline" title="No hay resultados" text="Probá con otra búsqueda o categoría." />
        ) : (
          <>
            <Text style={s.sectionTitle}>
              {books.data!.total} {books.data!.total === 1 ? "libro encontrado" : "libros encontrados"}
            </Text>
            <Grid>
              {items.map((b, i) => (
                <FadeIn key={b.id} index={i % 20}>
                  <BookCard book={b} onPress={() => router.push(`/libro/${b.id}`)} />
                </FadeIn>
              ))}
            </Grid>
            {moreError ? <Text style={s.fieldError}>{moreError}</Text> : null}
            {books.data!.page < books.data!.pages ? (
              <Button label="Cargar más" icon="chevron-down" variant="secondary" onPress={loadMore} loading={loadingMore} />
            ) : null}
          </>
        )}
      </Screen>

      {/* Botón flotante «+» para agregar libros (solo personal) */}
      {canAdd ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Agregar libro"
          onPress={() => router.push("/libro/editar")}
          pressedScale={0.88}
          style={[s.fab, { bottom: 20, right: 20 + insets.right }]}
        >
          <LinearGradient colors={colors.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }} />
          <Ionicons name="add" size={32} color="#ffffff" />
        </PressableScale>
      ) : null}
    </View>
  );
}

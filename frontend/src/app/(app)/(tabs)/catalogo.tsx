// Catálogo: búsqueda, filtro por categoría, paginación y (para el personal) botón para agregar.
// Se dibuja al instante con lo último que se vio y se actualiza por detrás, sin perder las páginas cargadas.
import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../theme/ThemeProvider";
import { useDebounce } from "../../../hooks/useDebounce";
import { useLoader } from "../../../hooks/useLoader";
import { booksService } from "../../../services";
import { errorMessage } from "../../../utils/errors";
import { mergePages } from "../../../utils/pages";
import { can } from "../../../utils/roles";
import BookCard from "../../../components/books/BookCard";
import Button from "../../../components/ui/Button";
import ChipBar from "../../../components/ui/ChipBar";
import Fab from "../../../components/ui/Fab";
import Grid from "../../../components/ui/Grid";
import { FadeIn, Skeleton } from "../../../components/ui/Motion";
import Screen from "../../../components/ui/Screen";
import TextField from "../../../components/ui/TextField";
import { Empty, ErrorState } from "../../../components/ui/StateViews";

export default function Catalog() {
  const { s } = useTheme();
  const { user } = useAuth();
  const [text, setText] = useState(""); // Lo que se escribe en el buscador.
  const q = useDebounce(text); // Búsqueda aplicada (espera a que se deje de escribir).
  const [category, setCategory] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState("");
  const loadedPages = useRef<Record<string, number>>({}); // Páginas cargadas de cada búsqueda.
  const filterKey = JSON.stringify([q, category]);

  const categories = useLoader(() => booksService.categories().then((r) => r.categories), [], {
    cacheKey: "categories",
  });

  // Al actualizar, vuelve a traer todas las páginas que ya se habían cargado (la lista no se achica).
  const books = useLoader(
    async () => {
      const count = loadedPages.current[filterKey] ?? 1;
      const pages = Array.from({ length: count }, (_, i) => booksService.list({ q, category, page: i + 1 }));
      return mergePages(await Promise.all(pages));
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
      books.setData((current) => (current ? mergePages([current, next]) : current));
    } catch (error) {
      setMoreError(errorMessage(error, "No se pudieron cargar más libros."));
    } finally {
      setLoadingMore(false);
    }
  }

  const page = books.data;
  const canAdd = can.manageBooks(user);
  const options = [{ value: "", label: "Todas" }, ...(categories.data ?? []).map((c) => ({ value: c, label: c }))];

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
        <ChipBar options={options} value={category} onChange={setCategory} />

        {books.loading ? (
          // Primera carga: tarjetas «fantasma» con la forma de las reales.
          <Grid>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} height={150} />
            ))}
          </Grid>
        ) : books.error && !page ? (
          <ErrorState text={books.error} onRetry={books.retry} />
        ) : !page?.items.length ? (
          <Empty icon="search-outline" title="No hay resultados" text="Probá con otra búsqueda o categoría." />
        ) : (
          <>
            <Text style={s.sectionTitle}>
              {page.total} {page.total === 1 ? "libro encontrado" : "libros encontrados"}
            </Text>
            <Grid>
              {page.items.map((book, i) => (
                <FadeIn key={book.id} index={i % 20}>
                  <BookCard book={book} onPress={() => router.push(`/libro/${book.id}`)} />
                </FadeIn>
              ))}
            </Grid>
            {moreError ? <Text style={s.fieldError}>{moreError}</Text> : null}
            {page.page < page.pages ? (
              <Button
                label="Cargar más"
                icon="chevron-down"
                variant="secondary"
                onPress={loadMore}
                loading={loadingMore}
              />
            ) : null}
          </>
        )}
      </Screen>

      {canAdd ? <Fab icon="add" label="Agregar libro" onPress={() => router.push("/libro/editar")} /> : null}
    </View>
  );
}

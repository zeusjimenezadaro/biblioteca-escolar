// Detalle de un libro. Alumno: pedir préstamo. Personal: editar o eliminar.
// Se abre al instante con los datos del catálogo y muestra el stock en vivo: al pedir el último
// ejemplar, o si otro alumno lo pidió antes, aparece el aviso de que se agotó.
import { useState } from "react";
import { View } from "react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import { useTheme } from "../../../theme/ThemeProvider";
import { findInCache, useLoader } from "../../../hooks/useLoader";
import { booksService, loansService } from "../../../services";
import { ApiError } from "../../../services/api";
import { publishBook, removeBook } from "../../../utils/bookCache";
import { errorMessage } from "../../../utils/errors";
import { can } from "../../../utils/roles";
import BookHeader from "../../../components/books/BookHeader";
import BookInfoCard from "../../../components/books/BookInfoCard";
import Button from "../../../components/ui/Button";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import Message from "../../../components/ui/Message";
import { FadeIn, Skeleton } from "../../../components/ui/Motion";
import Screen from "../../../components/ui/Screen";
import { ErrorState } from "../../../components/ui/StateViews";
import type { Book, Page } from "../../../types";

type Notice = { type: "error" | "success"; text: string };

export default function BookDetail() {
  const { s } = useTheme();
  const { user } = useAuth();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookId = Number(id);
  const book = useLoader(() => booksService.get(bookId).then((r) => r.book), [id], {
    cacheKey: "book",
    // Mientras llega la respuesta, usa el libro que ya estaba en el catálogo.
    initial: () => findInCache<Page<Book>, Book>("catalog", (p) => p.items.find((b) => b.id === bookId)),
  });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [askDelete, setAskDelete] = useState(false);

  async function requestLoan() {
    setBusy(true);
    setNotice(null);
    try {
      const r = await loansService.request(bookId);
      publishBook(r.book); // El stock nuevo se ve acá y en el catálogo.
      setNotice({ type: "success", text: r.message });
    } catch (error) {
      setNotice({ type: "error", text: errorMessage(error, "No se pudo pedir el préstamo.") });
      // Si se agotó mientras mirabas, trae el stock real para mostrarlo.
      if (error instanceof ApiError && error.status === 409) {
        booksService
          .get(bookId)
          .then((r) => publishBook(r.book))
          .catch(() => {});
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      const r = await booksService.remove(bookId);
      removeBook(bookId); // Desaparece del catálogo sin recargarlo.
      toast({ type: "success", text: r.message });
      router.back();
    } catch (error) {
      setAskDelete(false);
      setNotice({ type: "error", text: errorMessage(error, "No se pudo eliminar.") });
      setBusy(false);
    }
  }

  if (book.loading) {
    return (
      <Screen narrow>
        <Skeleton height={230} />
        <Skeleton height={160} />
      </Screen>
    );
  }
  if (!book.data) {
    return (
      <Screen narrow>
        <ErrorState text={book.error || "El libro no existe."} onRetry={book.retry} />
      </Screen>
    );
  }

  const b = book.data;
  const soldOut = b.availableCopies <= 0;
  return (
    <Screen narrow refreshing={book.refreshing} onRefresh={book.refresh}>
      <Stack.Screen options={{ title: b.title }} />

      <FadeIn>
        <BookHeader book={b} />
      </FadeIn>

      {/* Aviso fijo cuando no quedan ejemplares */}
      {soldOut ? (
        <FadeIn>
          <Message type="error" text="¡Se agotó! No quedan ejemplares. Volvé a fijarte cuando alguien lo devuelva." />
        </FadeIn>
      ) : null}

      <FadeIn index={1}>
        <BookInfoCard book={b} />
      </FadeIn>

      {notice ? <Message type={notice.type} text={notice.text} /> : null}

      {/* Acciones según el rol */}
      {can.requestLoans(user) ? (
        <Button
          label={soldOut ? "Agotado" : "Pedir préstamo"}
          icon={soldOut ? "close-circle-outline" : "hand-left-outline"}
          onPress={requestLoan}
          loading={busy}
          disabled={soldOut}
        />
      ) : null}
      {can.manageBooks(user) ? (
        <View style={s.row}>
          <Button
            grow
            label="Editar"
            icon="create-outline"
            variant="secondary"
            onPress={() => router.push(`/libro/editar?id=${b.id}`)}
          />
          <Button grow label="Eliminar" icon="trash-outline" variant="danger" onPress={() => setAskDelete(true)} />
        </View>
      ) : null}

      <ConfirmDialog
        visible={askDelete}
        title="Eliminar libro"
        text={`Se eliminará «${b.title}» del catálogo junto con su historial de préstamos. No se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={busy}
        onConfirm={remove}
        onCancel={() => setAskDelete(false)}
      />
    </Screen>
  );
}

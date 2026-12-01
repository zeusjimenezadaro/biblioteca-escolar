// Formulario para agregar un libro (sin ?id) o editarlo (con ?id). Solo personal de la biblioteca.
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { Redirect, router, Stack, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import { useTheme } from "../../../theme/ThemeProvider";
import { useForm } from "../../../hooks/useForm";
import { useResponsive } from "../../../hooks/useResponsive";
import { booksService } from "../../../services";
import { publishBook } from "../../../utils/bookCache";
import { EMPTY_BOOK, toBookInput } from "../../../utils/books";
import { errorMessage } from "../../../utils/errors";
import { can } from "../../../utils/roles";
import { validateBookForm } from "../../../utils/validation";
import Button from "../../../components/ui/Button";
import FieldPair from "../../../components/ui/FieldPair";
import KeyboardScreen from "../../../components/ui/KeyboardScreen";
import Message from "../../../components/ui/Message";
import Screen from "../../../components/ui/Screen";
import TextField from "../../../components/ui/TextField";
import { FadeIn, Skeleton } from "../../../components/ui/Motion";

export default function BookForm() {
  const { s } = useTheme();
  const { user } = useAuth();
  const toast = useToast();
  const { isWide } = useResponsive();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;
  const form = useForm(EMPTY_BOOK);
  const { setValues, setMessage } = form;
  const [loading, setLoading] = useState(editing); // Cargando los datos del libro a editar.
  const [saving, setSaving] = useState(false);

  // Al editar, completa el formulario con los datos actuales.
  useEffect(() => {
    if (!editing) return;
    booksService
      .get(Number(id))
      .then(({ book }) => setValues(toBookInput(book)))
      .catch((error) => setMessage(errorMessage(error, "No se pudo cargar el libro.")))
      .finally(() => setLoading(false));
  }, [editing, id, setValues, setMessage]);

  if (!can.manageBooks(user)) return <Redirect href="/" />;

  async function save() {
    if (!form.check(validateBookForm(form.values))) return;
    setSaving(true);
    try {
      const r = editing ? await booksService.update(Number(id), form.values) : await booksService.create(form.values);
      if (editing) publishBook(r.book); // El detalle y el catálogo muestran los datos nuevos al volver.
      toast({ type: "success", text: r.message });
      router.back();
    } catch (error) {
      form.fail(error, "No se pudo guardar.");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Screen narrow>
        <Skeleton height={520} />
      </Screen>
    );
  }

  return (
    <KeyboardScreen>
      <Stack.Screen options={{ title: editing ? "Editar libro" : "Agregar libro" }} />
      <Screen narrow={!isWide}>
        <FadeIn>
          <View style={[s.card, { gap: 14 }]}>
            <Text style={s.h2}>{editing ? "Editar libro" : "Nuevo libro"}</Text>
            <TextField {...form.field("title")} label="Título *" maxLength={200} />
            <TextField {...form.field("author")} label="Autor *" maxLength={150} />
            <FieldPair>
              <TextField {...form.field("category")} label="Categoría *" placeholder="Ej.: Novela" maxLength={60} />
              <TextField
                {...form.field("isbn")}
                label="ISBN"
                placeholder="Opcional"
                keyboardType="numbers-and-punctuation"
                maxLength={17}
              />
            </FieldPair>
            <FieldPair>
              <TextField
                {...form.field("year")}
                label="Año"
                placeholder="Ej.: 1967"
                keyboardType="number-pad"
                maxLength={4}
              />
              <TextField {...form.field("totalCopies")} label="Ejemplares *" keyboardType="number-pad" maxLength={3} />
            </FieldPair>
            <TextField
              {...form.field("description")}
              label="Descripción"
              placeholder="Opcional"
              multiline
              maxLength={2000}
            />
            <Text style={s.small}>* Campos obligatorios</Text>
            {form.message ? <Message type="error" text={form.message} /> : null}
            <View style={s.row}>
              <Button grow label="Cancelar" variant="secondary" onPress={() => router.back()} disabled={saving} />
              <Button
                grow
                label={editing ? "Guardar" : "Agregar"}
                icon="save-outline"
                onPress={save}
                loading={saving}
              />
            </View>
          </View>
        </FadeIn>
      </Screen>
    </KeyboardScreen>
  );
}

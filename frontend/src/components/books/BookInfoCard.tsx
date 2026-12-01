// Ficha de datos de un libro (categoría, año, ISBN, ejemplares y descripción).
import { Text, View } from "react-native";
import InfoRow from "../ui/InfoRow";
import { useTheme } from "../../theme/ThemeProvider";
import type { Book } from "../../types";

export default function BookInfoCard({ book }: { book: Book }) {
  const { s } = useTheme();
  return (
    <View style={s.card}>
      <InfoRow label="Categoría" value={book.category} />
      <InfoRow label="Año" value={book.year ? String(book.year) : "—"} />
      <InfoRow label="ISBN" value={book.isbn ?? "—"} />
      <InfoRow label="Ejemplares" value={`${book.availableCopies} disponibles de ${book.totalCopies}`} />
      {book.description ? <Text style={[s.text, { marginTop: 4 }]}>{book.description}</Text> : null}
    </View>
  );
}

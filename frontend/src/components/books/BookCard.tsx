// Tarjeta de un libro en el catálogo: portada, título, autor, categoría y barra de stock.
// Alto fijo: todas las tarjetas miden lo mismo, tenga el título uno o dos renglones.
import { Text, View } from "react-native";
import Cover from "./Cover";
import StockBar from "./StockBar";
import { PressableScale } from "../ui/Motion";
import { useTheme } from "../../theme/ThemeProvider";
import type { Book } from "../../types";

export default function BookCard({ book, onPress }: { book: Book; onPress: () => void }) {
  const { s } = useTheme();
  const stock = book.availableCopies > 0 ? `${book.availableCopies} disponibles` : "Agotado";
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${book.title}, de ${book.author}. ${stock}`}
      onPress={onPress}
      style={[s.card, s.bookCard]}
    >
      <Cover book={book} width={72} height={106} />
      <View style={{ flex: 1, alignSelf: "stretch", gap: 3 }}>
        <Text numberOfLines={2} style={s.h3}>
          {book.title}
        </Text>
        <Text numberOfLines={1} style={s.muted}>
          {book.author}
        </Text>
        <Text numberOfLines={1} style={s.small}>
          {book.category}
          {book.year ? ` · ${book.year}` : ""}
        </Text>
        <View style={{ marginTop: "auto" }}>
          <StockBar available={book.availableCopies} total={book.totalCopies} />
        </View>
      </View>
    </PressableScale>
  );
}

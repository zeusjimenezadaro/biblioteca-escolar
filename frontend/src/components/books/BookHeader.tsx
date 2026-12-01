// Cabecera del detalle de un libro: portada, categoría, título, autor y stock.
// En pantallas anchas la portada va al costado; en celular, arriba y centrada.
import { Text, View } from "react-native";
import Cover from "./Cover";
import StockBar from "./StockBar";
import { useResponsive } from "../../hooks/useResponsive";
import { useTheme } from "../../theme/ThemeProvider";
import type { Book } from "../../types";

export default function BookHeader({ book }: { book: Book }) {
  const { s, colors } = useTheme();
  const { isWide } = useResponsive();
  const align = isWide ? "flex-start" : "center";
  return (
    <View style={[s.card, { flexDirection: isWide ? "row" : "column", gap: 16, alignItems: align, padding: 20 }]}>
      <Cover book={book} width={120} height={176} />
      <View style={{ flex: isWide ? 1 : undefined, alignSelf: "stretch", gap: 8, alignItems: align }}>
        <Text style={s.eyebrow}>{book.category.toUpperCase()}</Text>
        <Text style={[s.h1, { textAlign: isWide ? "left" : "center", fontSize: 25, lineHeight: 31 }]}>
          {book.title}
        </Text>
        <Text style={[s.text, { color: colors.muted }]}>{book.author}</Text>
        <View style={{ alignSelf: "stretch", marginTop: 6 }}>
          <StockBar available={book.availableCopies} total={book.totalCopies} big />
        </View>
      </View>
    </View>
  );
}

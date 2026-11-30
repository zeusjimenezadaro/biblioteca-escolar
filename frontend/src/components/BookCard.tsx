// Tarjeta de un libro en el catálogo: portada de color, título, autor, categoría y barra de stock.
// Si no quedan ejemplares, la portada se oscurece con el sello «AGOTADO».
import { Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "./Motion";
import StockBar from "./StockBar";
import { coverFor } from "../theme/colors";
import { useTheme } from "../theme/ThemeProvider";
import type { Book } from "../types";

// Portada generada: degradado propio de cada libro con la inicial del título.
export function Cover({ book, width, height }: { book: Book; width: number; height: number }) {
  const soldOut = book.availableCopies <= 0;
  return (
    <View style={{ width, height, borderRadius: width * 0.18, overflow: "hidden" }}>
      <LinearGradient colors={coverFor(book.id)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        {/* Lomo del libro */}
        <View style={{ position: "absolute", left: width * 0.1, top: 0, bottom: 0, width: 2, backgroundColor: "rgba(255,255,255,0.35)" }} />
        <Text style={{ color: "#ffffff", fontSize: width * 0.5, fontWeight: "900", textShadowColor: "rgba(0,0,0,0.25)", textShadowRadius: 6 }}>
          {book.title.trim()[0]?.toUpperCase() ?? "?"}
        </Text>
        <Ionicons name="book" size={width * 0.22} color="rgba(255,255,255,0.85)" />
      </LinearGradient>
      {soldOut ? (
        <View style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, backgroundColor: "rgba(8,12,24,0.55)", alignItems: "center", justifyContent: "center" }}>
          <View style={{ backgroundColor: "#d32f2f", paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, transform: [{ rotate: "-12deg" }] }}>
            <Text style={{ color: "#ffffff", fontSize: Math.max(9, width * 0.15), fontWeight: "900", letterSpacing: 0.5 }}>AGOTADO</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

export default function BookCard({ book, onPress }: { book: Book; onPress: () => void }) {
  const { s } = useTheme();
  const available = book.availableCopies > 0;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${book.title}, de ${book.author}. ${available ? `${book.availableCopies} disponibles` : "Agotado"}`}
      onPress={onPress}
      // Alto fijo: todas las tarjetas del catálogo miden lo mismo, tenga el título uno o dos renglones.
      style={[s.card, { flexDirection: "row", alignItems: "center", gap: 14, height: 150 }]}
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

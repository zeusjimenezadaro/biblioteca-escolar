// Portada generada de un libro: degradado propio (siempre el mismo para cada libro) con la inicial del título.
// Si no quedan ejemplares, se oscurece con el sello «AGOTADO».
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { coverFor } from "../../theme/colors";
import type { Book } from "../../types";

type Props = { book: Book; width: number; height: number };

export default function Cover({ book, width, height }: Props) {
  const soldOut = book.availableCopies <= 0;
  const initial = book.title.trim()[0]?.toUpperCase() ?? "?";
  return (
    <View style={{ width, height, borderRadius: width * 0.18, overflow: "hidden" }}>
      <LinearGradient colors={coverFor(book.id)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.center}>
        <View style={[styles.spine, { left: width * 0.1 }]} />
        <Text style={[styles.initial, { fontSize: width * 0.5 }]}>{initial}</Text>
        <Ionicons name="book" size={width * 0.22} color="rgba(255,255,255,0.85)" />
      </LinearGradient>

      {soldOut ? (
        <View style={[StyleSheet.absoluteFill, styles.center, styles.shade]}>
          <View style={styles.stamp}>
            <Text style={[styles.stampText, { fontSize: Math.max(9, width * 0.15) }]}>AGOTADO</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  spine: { position: "absolute", top: 0, bottom: 0, width: 2, backgroundColor: "rgba(255,255,255,0.35)" }, // Lomo.
  initial: { color: "#ffffff", fontWeight: "900", textShadowColor: "rgba(0,0,0,0.25)", textShadowRadius: 6 },
  shade: { backgroundColor: "rgba(8,12,24,0.55)" },
  stamp: {
    backgroundColor: "#d32f2f",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    transform: [{ rotate: "-12deg" }],
  },
  stampText: { color: "#ffffff", fontWeight: "900", letterSpacing: 0.5 },
});

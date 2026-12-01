// Dos campos de formulario: uno al lado del otro en pantallas anchas, uno debajo del otro en celular.
import type { ReactNode } from "react";
import { View } from "react-native";
import { useTheme } from "../../theme/ThemeProvider";
import { useResponsive } from "../../hooks/useResponsive";

export default function FieldPair({ children }: { children: [ReactNode, ReactNode] }) {
  const { s } = useTheme();
  const { isWide } = useResponsive();
  return (
    <View style={{ flexDirection: isWide ? "row" : "column", gap: 14 }}>
      <View style={s.flex}>{children[0]}</View>
      <View style={s.flex}>{children[1]}</View>
    </View>
  );
}

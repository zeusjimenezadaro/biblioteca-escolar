// Contenedor para pantallas con formularios: en iPhone sube el contenido para que el teclado no lo tape.
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform } from "react-native";
import { useTheme } from "../../theme/ThemeProvider";

export default function KeyboardScreen({ children }: { children: ReactNode }) {
  const { s } = useTheme();
  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {children}
    </KeyboardAvoidingView>
  );
}

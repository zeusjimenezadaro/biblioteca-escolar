// Contenedor para pantallas con formularios: achica la pantalla cuando aparece el teclado,
// así el campo en el que se escribe queda a la vista (en iPhone y en Android).
import type { ReactNode } from "react";
import { KeyboardAvoidingView } from "react-native";
import { useTheme } from "../../theme/ThemeProvider";

export default function KeyboardScreen({ children }: { children: ReactNode }) {
  const { s } = useTheme();
  return (
    <KeyboardAvoidingView style={s.flex} behavior="padding">
      {children}
    </KeyboardAvoidingView>
  );
}

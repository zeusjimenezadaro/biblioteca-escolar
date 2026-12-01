// Campo de texto con etiqueta, ícono opcional, error visible debajo y opción de mostrar/ocultar contraseña.
// El borde se ilumina con el color de acento mientras se escribe.
import { forwardRef, useState } from "react";
import type { ComponentRef } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import type { TextInputProps } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/ThemeProvider";

type Props = TextInputProps & {
  label: string;
  error?: string; // Mensaje de error del campo (se muestra en rojo).
  password?: boolean; // Agrega el botón del ojo para ver la contraseña.
  icon?: keyof typeof Ionicons.glyphMap; // Ícono a la izquierda (por ejemplo, la lupa del buscador).
};

const TextField = forwardRef<ComponentRef<typeof TextInput>, Props>(function TextField(
  { label, error, password, icon, multiline, style, onFocus, onBlur, ...props },
  ref,
) {
  const { s, colors } = useTheme();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      <View>
        {icon ? (
          <View
            pointerEvents="none"
            style={{ position: "absolute", left: 14, top: 0, bottom: 0, justifyContent: "center", zIndex: 1 }}
          >
            <Ionicons name={icon} size={20} color={focused ? colors.accent : colors.muted} />
          </View>
        ) : null}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={colors.muted}
          secureTextEntry={password && !visible}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            s.input,
            multiline && s.inputMultiline,
            // El borde cambia de color pero no de grosor: el campo no cambia de tamaño.
            { borderWidth: 1.5 },
            focused && { borderColor: colors.accent },
            !!error && s.inputError,
            password && { paddingRight: 48 },
            icon && { paddingLeft: 44 },
            style,
          ]}
          {...props}
        />
        {password ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            onPress={() => setVisible((v) => !v)}
            hitSlop={8}
            style={{ position: "absolute", right: 12, top: 0, bottom: 0, justifyContent: "center" }}
          >
            <Ionicons name={visible ? "eye-off-outline" : "eye-outline"} size={22} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={s.fieldError}>
          {error}
        </Text>
      ) : null}
    </View>
  );
});

export default TextField;

// Ventana para confirmar acciones peligrosas (eliminar), dentro de la app y sin alert().
// El fondo se oscurece y la ventana aparece creciendo con un resorte.
import { useEffect, useState } from "react";
import { Animated, Modal, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Button from "./Button";
import { useTheme } from "../../theme/ThemeProvider";

type Props = {
  visible: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({ visible, title, text, confirmLabel, loading, onConfirm, onCancel }: Props) {
  const { s, colors } = useTheme();
  const [pop] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (visible) {
      pop.setValue(0);
      Animated.spring(pop, { toValue: 1, speed: 16, bounciness: 9, useNativeDriver: true }).start();
    }
  }, [visible, pop]);
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
      {/* Tocar el fondo oscuro también cancela */}
      <Pressable style={s.overlay} onPress={onCancel} accessibilityLabel="Cancelar">
        <Animated.View
          style={[
            s.dialog,
            { opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] },
          ]}
        >
          <Pressable onPress={() => {}} style={{ gap: 12 }}>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 16,
                backgroundColor: colors.errorSoft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="warning" size={24} color={colors.error} />
            </View>
            <Text style={s.h2}>{title}</Text>
            <Text style={s.muted}>{text}</Text>
            <View style={s.row}>
              <Button label="Volver" variant="secondary" onPress={onCancel} grow disabled={loading} />
              <Button label={confirmLabel} variant="danger" onPress={onConfirm} grow loading={loading} />
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

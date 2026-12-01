// Formulario del perfil: cambiar el nombre y la contraseña (o crear una, si se entró con una red social).
import { useState } from "react";
import { Text, View } from "react-native";
import Button from "../ui/Button";
import Message from "../ui/Message";
import TextField from "../ui/TextField";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useForm } from "../../hooks/useForm";
import { authService } from "../../services";
import { useTheme } from "../../theme/ThemeProvider";
import { validateProfileForm } from "../../utils/validation";
import type { User } from "../../types";

export default function EditProfileCard({ user }: { user: User }) {
  const { s } = useTheme();
  const { setUser } = useAuth();
  const toast = useToast();
  const form = useForm({ name: user.name, currentPassword: "", newPassword: "" });
  const [saving, setSaving] = useState(false);

  async function save() {
    const { name, currentPassword, newPassword } = form.values;
    if (!form.check(validateProfileForm(form.values, user.hasPassword))) return;
    setSaving(true);
    try {
      const r = await authService.updateMe({ name: name.trim(), ...(newPassword && { currentPassword, newPassword }) });
      setUser({ ...r.user, providers: user.providers });
      form.setValues({ name: r.user.name, currentPassword: "", newPassword: "" });
      toast({ type: "success", text: r.message });
    } catch (error) {
      form.fail(error, "No se pudo guardar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={[s.card, { gap: 14 }]}>
      <Text style={s.h3}>Editar perfil</Text>
      <TextField {...form.field("name")} label="Nombre" autoComplete="name" />
      {user.hasPassword ? (
        <TextField
          {...form.field("currentPassword")}
          label="Contraseña actual"
          placeholder="Solo si vas a cambiarla"
          password
          autoCapitalize="none"
        />
      ) : null}
      <TextField
        {...form.field("newPassword")}
        label={user.hasPassword ? "Nueva contraseña" : "Crear contraseña"}
        placeholder="Opcional · mínimo 8, letras y números"
        password
        autoCapitalize="none"
      />
      {form.message ? <Message type="error" text={form.message} /> : null}
      <Button label="Guardar cambios" icon="save-outline" onPress={save} loading={saving} />
    </View>
  );
}

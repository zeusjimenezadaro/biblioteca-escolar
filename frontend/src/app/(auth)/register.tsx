// Registro de una cuenta nueva (empieza con el rol «Alumno»).
import { useRef, useState } from "react";
import type { ComponentRef } from "react";
import { Text, TextInput, View } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../theme/ThemeProvider";
import { useForm } from "../../hooks/useForm";
import { validateRegisterForm } from "../../utils/validation";
import AuthHeader from "../../components/auth/AuthHeader";
import AuthSwitch from "../../components/auth/AuthSwitch";
import Button from "../../components/ui/Button";
import Divider from "../../components/ui/Divider";
import KeyboardScreen from "../../components/ui/KeyboardScreen";
import Message from "../../components/ui/Message";
import Screen from "../../components/ui/Screen";
import SocialButtons from "../../components/auth/SocialButtons";
import TextField from "../../components/ui/TextField";

type InputRef = ComponentRef<typeof TextInput>;

export default function Register() {
  const { s } = useTheme();
  const { register } = useAuth();
  const form = useForm({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const emailRef = useRef<InputRef>(null);
  const passwordRef = useRef<InputRef>(null);
  const confirmRef = useRef<InputRef>(null);

  async function submit() {
    if (!form.check(validateRegisterForm(form.values))) return;
    setLoading(true);
    try {
      await register(form.values.name, form.values.email, form.values.password);
    } catch (error) {
      form.fail(error, "No se pudo crear la cuenta.");
      setLoading(false);
    }
  }

  return (
    <KeyboardScreen>
      <Screen narrow safeTop>
        <AuthHeader title="Creá tu cuenta" subtitle="Registrate para pedir libros prestados." />

        <View style={[s.card, { gap: 14 }]}>
          <Text style={s.h2}>Registrarse</Text>
          <TextField
            {...form.field("name")}
            label="Nombre y apellido"
            placeholder="Ej.: Ana Pérez"
            autoComplete="name"
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            editable={!loading}
          />
          <TextField
            {...form.field("email")}
            ref={emailRef}
            label="Correo electrónico"
            placeholder="nombre@ejemplo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            editable={!loading}
          />
          <TextField
            {...form.field("password")}
            ref={passwordRef}
            label="Contraseña"
            placeholder="Mínimo 8 caracteres, con letras y números"
            password
            autoCapitalize="none"
            autoComplete="new-password"
            returnKeyType="next"
            onSubmitEditing={() => confirmRef.current?.focus()}
            editable={!loading}
          />
          <TextField
            {...form.field("confirm")}
            ref={confirmRef}
            label="Repetir contraseña"
            placeholder="Escribila de nuevo"
            password
            autoCapitalize="none"
            returnKeyType="go"
            onSubmitEditing={submit}
            editable={!loading}
          />
          {form.message ? <Message type="error" text={form.message} /> : null}
          <Button label="Crear cuenta" icon="person-add-outline" onPress={submit} loading={loading} />

          <Divider label="o registrate con" />
          <SocialButtons onError={form.setMessage} disabled={loading} />
        </View>

        <AuthSwitch question="¿Ya tenés cuenta?" action="Iniciá sesión" href="/login" />
      </Screen>
    </KeyboardScreen>
  );
}

// Inicio de sesión con correo y contraseña, o con una red social.
import { useRef, useState } from "react";
import type { ComponentRef } from "react";
import { Text, TextInput, View } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../theme/ThemeProvider";
import { useForm } from "../../hooks/useForm";
import { validateLoginForm } from "../../utils/validation";
import AuthHeader from "../../components/auth/AuthHeader";
import AuthSwitch from "../../components/auth/AuthSwitch";
import Button from "../../components/ui/Button";
import Divider from "../../components/ui/Divider";
import KeyboardScreen from "../../components/ui/KeyboardScreen";
import Message from "../../components/ui/Message";
import Screen from "../../components/ui/Screen";
import SocialButtons from "../../components/auth/SocialButtons";
import TextField from "../../components/ui/TextField";

export default function Login() {
  const { s } = useTheme();
  const { login } = useAuth();
  const form = useForm({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  // Valida en la app y, si está bien, envía. Al entrar, la navegación cambia sola.
  async function submit() {
    const { email, password } = form.values;
    if (!form.check(validateLoginForm(email, password))) return;
    setLoading(true);
    try {
      await login(email, password);
    } catch (error) {
      form.fail(error, "No se pudo iniciar sesión.");
      setLoading(false);
    }
  }

  return (
    <KeyboardScreen>
      <Screen narrow safeTop>
        <AuthHeader title="Hola de nuevo" subtitle="Ingresá para consultar el catálogo y tus préstamos." />

        <View style={[s.card, { gap: 14 }]}>
          <Text style={s.h2}>Iniciar sesión</Text>
          <TextField
            {...form.field("email")}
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
            placeholder="Tu contraseña"
            password
            autoCapitalize="none"
            autoComplete="current-password"
            returnKeyType="go"
            onSubmitEditing={submit}
            editable={!loading}
          />
          {form.message ? <Message type="error" text={form.message} /> : null}
          <Button label="Ingresar" icon="log-in-outline" onPress={submit} loading={loading} />

          <Divider label="o continuá con" />
          <SocialButtons onError={form.setMessage} disabled={loading} />
        </View>

        <AuthSwitch question="¿No tenés cuenta?" action="Registrate" href="/register" />
      </Screen>
    </KeyboardScreen>
  );
}

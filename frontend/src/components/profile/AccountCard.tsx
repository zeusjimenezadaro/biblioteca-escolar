// Datos de la cuenta en el perfil: antigüedad, contraseña y redes sociales vinculadas.
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import InfoRow from "../ui/InfoRow";
import { authService } from "../../services";
import { useTheme } from "../../theme/ThemeProvider";
import { formatDate } from "../../utils/roles";
import type { Provider, User } from "../../types";

const PROVIDER_NAMES: Record<Provider, string> = { google: "Google", github: "GitHub", discord: "Discord" };

export default function AccountCard({ user }: { user: User }) {
  const { s } = useTheme();
  const [providers, setProviders] = useState<Provider[]>(user.providers ?? []);

  // Las redes vinculadas no vienen en el login: se piden al abrir el perfil.
  useEffect(() => {
    authService
      .me()
      .then((r) => setProviders(r.user.providers ?? []))
      .catch(() => {});
  }, []);

  const linked = providers.length ? providers.map((p) => PROVIDER_NAMES[p]).join(", ") : "Ninguna";
  return (
    <View style={s.card}>
      <Text style={s.h3}>Tu cuenta</Text>
      <InfoRow label="Miembro desde" value={formatDate(user.createdAt)} />
      <InfoRow label="Contraseña" value={user.hasPassword ? "Configurada" : "Sin contraseña (red social)"} />
      <InfoRow label="Redes vinculadas" value={linked} />
    </View>
  );
}

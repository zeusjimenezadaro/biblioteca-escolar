// Perfil: datos de la cuenta, edición, tema y cierre de sesión.
import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import AccountCard from "../../../components/profile/AccountCard";
import Button from "../../../components/ui/Button";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import EditProfileCard from "../../../components/profile/EditProfileCard";
import { FadeIn } from "../../../components/ui/Motion";
import ProfileHero from "../../../components/profile/ProfileHero";
import Screen from "../../../components/ui/Screen";
import ThemeCard from "../../../components/profile/ThemeCard";

export default function Profile() {
  const { user, logout } = useAuth();
  const [askLogout, setAskLogout] = useState(false);
  if (!user) return null;

  return (
    <Screen narrow>
      <FadeIn>
        <ProfileHero user={user} />
      </FadeIn>
      <FadeIn index={1}>
        <AccountCard user={user} />
      </FadeIn>
      <FadeIn index={2}>
        <EditProfileCard user={user} />
      </FadeIn>
      <FadeIn index={3}>
        <ThemeCard />
      </FadeIn>
      <FadeIn index={4}>
        <Button label="Cerrar sesión" icon="log-out-outline" variant="danger" onPress={() => setAskLogout(true)} />
      </FadeIn>

      <ConfirmDialog
        visible={askLogout}
        title="Cerrar sesión"
        text="Vas a tener que ingresar de nuevo para usar la app."
        confirmLabel="Cerrar sesión"
        onConfirm={() => {
          setAskLogout(false);
          logout();
        }}
        onCancel={() => setAskLogout(false)}
      />
    </Screen>
  );
}

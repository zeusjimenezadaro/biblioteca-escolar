// Validación de registro, login y edición del perfil.
import { collect, email, password, text } from "./rules.js";

const name = (value) => text(value, { label: "El nombre", min: 2, max: 100 });

export const validateRegister = (body = {}) =>
  collect({
    name: name(body.name),
    email: email(body.email),
    password: password(body.password),
  });

export const validateLogin = (body = {}) =>
  collect({
    email: email(body.email),
    password:
      typeof body.password === "string" && body.password
        ? { value: body.password }
        : { error: "Ingresá tu contraseña." },
  });

// La contraseña actual solo se exige si se quiere cambiarla (lo controla el controlador).
export function validateProfile(body = {}) {
  const data = collect({
    name: name(body.name),
    newPassword: body.newPassword ? password(body.newPassword, "La nueva contraseña") : { value: null },
  });
  data.currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
  return data;
}

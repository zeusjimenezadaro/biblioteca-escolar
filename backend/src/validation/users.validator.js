// Validación de los cambios que hace el administrador sobre un usuario (rol y estado).
import { collect, fail, oneOf } from "./rules.js";

export const ROLES = ["admin", "bibliotecario", "alumno"];

const isBoolean = (value) =>
  typeof value === "boolean" ? { value } : { error: "El estado debe ser verdadero o falso." };

// Solo se validan los campos que llegaron; al menos uno es obligatorio.
export function validateUserUpdate(body = {}) {
  const fields = {};
  if (body.role !== undefined) fields.role = oneOf(body.role, ROLES, "El rol debe ser admin, bibliotecario o alumno.");
  if (body.active !== undefined) fields.active = isBoolean(body.active);
  if (!Object.keys(fields).length) fail({ role: "Indicá el rol o el estado a cambiar." });
  return collect(fields);
}

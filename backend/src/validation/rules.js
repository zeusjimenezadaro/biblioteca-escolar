// Reglas básicas de validación. Cada regla devuelve { value } si el dato es válido o { error } si no.
// «collect» junta varias reglas: devuelve los datos limpios o lanza un error 400 con el detalle por campo.
import { badRequest } from "../utils/http-error.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INVALID = "Revisá los datos ingresados.";

const isEmpty = (value) => value === undefined || value === null || value === "";

// Texto: solo strings, sin espacios sobrantes y dentro de un largo permitido.
export function text(value, { min = 1, max, label, optional = false }) {
  if (isEmpty(value)) return optional ? { value: null } : { error: `${label} es obligatorio.` };
  if (typeof value !== "string") return { error: `${label} debe ser texto.` };

  const clean = value.trim();
  if (clean.length < min) return { error: `${label} debe tener al menos ${min} caracteres.` };
  if (max && clean.length > max) return { error: `${label} admite hasta ${max} caracteres.` };
  return { value: clean };
}

// Número entero dentro de un rango (acepta "3" o 3).
export function integer(value, { min, max, label, optional = false }) {
  if (isEmpty(value)) return optional ? { value: null } : { error: `${label} es obligatorio.` };

  const number = typeof value === "string" ? Number(value) : value;
  if (!Number.isInteger(number)) return { error: `${label} debe ser un número entero.` };
  if (number < min || number > max) return { error: `${label} debe estar entre ${min} y ${max}.` };
  return { value: number };
}

// Correo: texto con formato nombre@dominio, guardado en minúsculas.
export function email(value) {
  const result = text(value, { label: "El correo", max: 254 });
  if (result.error) return result;

  const lower = result.value.toLowerCase();
  return EMAIL.test(lower) ? { value: lower } : { error: "Ingresá un correo válido." };
}

// Contraseña: entre 8 y 128 caracteres, con letras y números.
export function password(value, label = "La contraseña") {
  if (typeof value !== "string" || !value) return { error: `${label} es obligatoria.` };
  if (value.length < 8 || value.length > 128) return { error: `${label} debe tener entre 8 y 128 caracteres.` };
  if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) return { error: `${label} debe tener letras y números.` };
  return { value };
}

// Valor que debe ser uno de los permitidos.
export function oneOf(value, options, message) {
  return options.includes(value) ? { value } : { error: message };
}

// Lanza un 400 con los errores de cada campo.
export function fail(errors) {
  throw badRequest(INVALID, errors);
}

// Junta los resultados de varias reglas: si hay errores lanza 400, si no devuelve los valores.
export function collect(fields) {
  const errors = {};
  const data = {};
  for (const [key, result] of Object.entries(fields)) {
    if (result.error) errors[key] = result.error;
    else data[key] = result.value;
  }
  if (Object.keys(errors).length) fail(errors);
  return data;
}

// Id numérico de la ruta (por ejemplo, /books/:id).
export function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw badRequest("El identificador no es válido.");
  return id;
}

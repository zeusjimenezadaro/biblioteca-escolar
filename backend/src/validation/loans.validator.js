// Validación de los pedidos de préstamo y de las acciones del personal.
import { collect, integer, oneOf } from "./rules.js";

const ACTIONS = ["aprobar", "rechazar", "devolver"];

export const validateLoanRequest = (body = {}) =>
  collect({
    bookId: integer(body.bookId, { label: "El libro", min: 1, max: 2 ** 31 }),
  });

export const validateLoanAction = (body = {}) =>
  collect({
    action: oneOf(body.action, ACTIONS, "La acción debe ser aprobar, rechazar o devolver."),
  });

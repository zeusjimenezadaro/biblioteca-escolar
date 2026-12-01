// Préstamos. El alumno pide y cancela los suyos; el bibliotecario y el admin los gestionan todos.
//
// Stock: el ejemplar se reserva apenas el alumno lo pide (disponibles - 1), así nadie puede pedir
// un libro que ya se agotó. Vuelve al stock si el pedido se rechaza, se cancela o se devuelve.
import * as books from "../repositories/books.repository.js";
import * as loans from "../repositories/loans.repository.js";
import { transaction } from "../config/database.js";
import { validateLoanAction, validateLoanRequest } from "../validation/loans.validator.js";
import { parseId } from "../validation/rules.js";
import { badRequest, conflict, forbidden, notFound } from "../utils/http-error.js";

const MAX_ACTIVE = 3; // Préstamos pendientes o aprobados que puede tener un alumno a la vez.
const STATUSES = ["pendiente", "aprobado", "rechazado", "devuelto"];
const isStaff = (user) => user.role === "admin" || user.role === "bibliotecario";
const soldOut = (title) => conflict(`¡Se agotó! No quedan ejemplares de «${title}».`);

// GET /api/loans?status= — el alumno ve solo los suyos; el personal ve todos.
export async function list(req, res) {
  const status = req.query.status;
  if (status !== undefined && !STATUSES.includes(status)) throw badRequest("El estado no es válido.");
  const items = await loans.list({ status, userId: isStaff(req.user) ? undefined : req.user.id });
  res.json({ ok: true, items });
}

// POST /api/loans { bookId } — solo alumnos. Reserva un ejemplar.
export async function create(req, res) {
  const { bookId } = validateLoanRequest(req.body);

  const result = await transaction(async (connection) => {
    const book = await books.lock(bookId, connection); // Bloquea el libro mientras se reserva.
    if (!book) throw notFound("El libro no existe.");
    if (book.availableCopies < 1) throw soldOut(book.title);
    if (await loans.hasActiveForBook(req.user.id, bookId, connection)) {
      throw conflict("Ya tenés un préstamo activo o pendiente de este libro.");
    }
    if ((await loans.countActive(req.user.id, connection)) >= MAX_ACTIVE) {
      throw conflict(`Podés tener hasta ${MAX_ACTIVE} préstamos activos o pendientes.`);
    }
    const loan = await loans.create(req.user.id, bookId, connection);
    await books.changeAvailable(bookId, -1, connection); // El ejemplar queda reservado.
    return { loan, book: await books.findById(bookId, connection) };
  });

  const last = result.book.availableCopies === 0;
  res.status(201).json({
    ok: true,
    ...result,
    message: last
      ? "¡Te llevaste el último ejemplar! El libro quedó agotado. Esperá la aprobación del bibliotecario."
      : "Préstamo solicitado. Esperá la aprobación del bibliotecario.",
  });
}

// PATCH /api/loans/:id { action: aprobar | rechazar | devolver } — personal de la biblioteca.
export async function changeStatus(req, res) {
  const id = parseId(req.params.id);
  const { action } = validateLoanAction(req.body);

  const result = await transaction(async (connection) => {
    const current = await loans.lock(id, connection); // Bloquea el préstamo mientras se modifica.
    if (!current) throw notFound("El préstamo no existe.");
    await books.lock(current.bookId, connection);

    if (action === "aprobar" || action === "rechazar") {
      if (current.status !== "pendiente") throw conflict("Solo se pueden aprobar o rechazar préstamos pendientes.");
      // Al aprobar, el ejemplar ya estaba reservado. Al rechazar, vuelve al stock.
      if (action === "rechazar") await books.changeAvailable(current.bookId, 1, connection);
      await loans.setStatus(id, action === "aprobar" ? "aprobado" : "rechazado", req.user.id, connection);
    } else {
      if (current.status !== "aprobado") throw conflict("Solo se pueden devolver préstamos aprobados.");
      await books.changeAvailable(current.bookId, 1, connection); // El ejemplar vuelve.
      await loans.setStatus(id, "devuelto", req.user.id, connection);
    }
    return { loan: await loans.findById(id, connection), book: await books.findById(current.bookId, connection) };
  });

  const messages = {
    aprobar: "Préstamo aprobado.",
    rechazar: "Préstamo rechazado.",
    devolver: "Devolución registrada.",
  };
  res.json({ ok: true, ...result, message: messages[action] });
}

// DELETE /api/loans/:id — el alumno cancela su pedido pendiente; el admin borra registros.
export async function remove(req, res) {
  const id = parseId(req.params.id);

  await transaction(async (connection) => {
    const loan = await loans.lock(id, connection);
    if (!loan) throw notFound("El préstamo no existe.");
    const full = await loans.findById(id, connection);

    if (req.user.role === "admin") {
      // Un préstamo aprobado tiene un ejemplar afuera: primero hay que registrar la devolución.
      if (loan.status === "aprobado") throw conflict("Registrá la devolución antes de eliminar este préstamo.");
    } else {
      if (full.userId !== req.user.id) throw forbidden("Solo podés cancelar tus propios préstamos.");
      if (loan.status !== "pendiente") throw conflict("Solo podés cancelar préstamos pendientes.");
    }
    // Un pedido pendiente tenía un ejemplar reservado: vuelve al stock.
    if (loan.status === "pendiente") await books.changeAvailable(loan.bookId, 1, connection);
    await loans.remove(id, connection);
  });

  res.json({ ok: true, message: req.user.role === "admin" ? "Préstamo eliminado." : "Pedido cancelado." });
}

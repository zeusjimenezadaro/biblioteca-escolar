// Validación de los libros y de los filtros del catálogo.
import { collect, fail, integer, text } from "./rules.js";

const ISBN = /^[0-9-]{10,17}[0-9X]?$/i;

export function validateBook(body = {}) {
  const data = collect({
    title: text(body.title, { label: "El título", max: 200 }),
    author: text(body.author, { label: "El autor", max: 150 }),
    isbn: text(body.isbn, { label: "El ISBN", max: 17, optional: true }),
    category: text(body.category, { label: "La categoría", max: 60 }),
    year: integer(body.year, { label: "El año", min: 1000, max: new Date().getFullYear(), optional: true }),
    totalCopies: integer(body.totalCopies, { label: "La cantidad de ejemplares", min: 1, max: 999 }),
    description: text(body.description, { label: "La descripción", max: 2000, optional: true }),
  });
  if (data.isbn && !ISBN.test(data.isbn)) fail({ isbn: "El ISBN solo admite números y guiones." });
  return data;
}

// Filtros y paginación del catálogo (?q=&category=&page=&limit=).
export const validateBookQuery = (query = {}) =>
  collect({
    q: text(query.q, { label: "La búsqueda", max: 100, optional: true }),
    category: text(query.category, { label: "La categoría", max: 60, optional: true }),
    page: integer(query.page ?? "1", { label: "La página", min: 1, max: 10000 }),
    limit: integer(query.limit ?? "20", { label: "El límite", min: 1, max: 50 }),
  });

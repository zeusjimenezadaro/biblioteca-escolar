// Conversión entre un libro de la API y los campos de su formulario (todos texto).
import type { Book, BookInput } from "../types";

export const EMPTY_BOOK: BookInput = {
  title: "",
  author: "",
  isbn: "",
  category: "",
  year: "",
  totalCopies: "1",
  description: "",
};

export const toBookInput = (book: Book): BookInput => ({
  title: book.title,
  author: book.author,
  isbn: book.isbn ?? "",
  category: book.category,
  year: book.year ? String(book.year) : "",
  totalCopies: String(book.totalCopies),
  description: book.description ?? "",
});

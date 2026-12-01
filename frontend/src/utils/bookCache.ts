// Mantiene al día los libros que ya están en pantalla cuando cambia su stock,
// así el catálogo y el detalle muestran el número nuevo sin recargar.
import { updateCache } from "../hooks/useLoader";
import type { Book, Page } from "../types";

// Reemplaza un libro en el catálogo y en su detalle con los datos nuevos que devolvió la API.
export function publishBook(book: Book) {
  updateCache<Page<Book>>("catalog", (page) => ({
    ...page,
    items: page.items.map((b) => (b.id === book.id ? book : b)),
  }));
  updateCache<Book>("book", (b) => (b.id === book.id ? book : b));
}

// Suma o resta ejemplares disponibles de un libro (por ejemplo, +1 al cancelar un pedido).
export function adjustStock(bookId: number, delta: number) {
  const change = (b: Book) =>
    b.id === bookId ? { ...b, availableCopies: Math.max(0, Math.min(b.totalCopies, b.availableCopies + delta)) } : b;
  updateCache<Page<Book>>("catalog", (page) => ({ ...page, items: page.items.map(change) }));
  updateCache<Book>("book", change);
}

// Quita un libro eliminado del catálogo.
export function removeBook(bookId: number) {
  updateCache<Page<Book>>("catalog", (page) => ({
    ...page,
    total: Math.max(0, page.total - (page.items.some((b) => b.id === bookId) ? 1 : 0)),
    items: page.items.filter((b) => b.id !== bookId),
  }));
}

// Junta varias páginas de una lista en una sola (sin repetir elementos) y conserva los datos de la última.
import type { Page } from "../types";

export function mergePages<T extends { id: number }>(pages: Page<T>[]): Page<T> {
  const seen = new Set<number>();
  const items = pages.flatMap((page) => page.items).filter((item) => !seen.has(item.id) && seen.add(item.id));
  const last = pages[pages.length - 1]!;
  return { items, total: last.total, pages: last.pages, page: last.page };
}

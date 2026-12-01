// Libros: todos los usuarios leen; el personal (admin y bibliotecario) crea, edita y elimina.
import { Router } from "express";
import { authorize, STAFF } from "../middleware/auth.js";
import * as books from "../controllers/books.controller.js";

export const booksRoutes = Router();

booksRoutes.get("/", books.list);
booksRoutes.get("/categories", books.categories);
booksRoutes.get("/:id", books.detail);
booksRoutes.post("/", authorize(...STAFF), books.create);
booksRoutes.put("/:id", authorize(...STAFF), books.update);
booksRoutes.delete("/:id", authorize(...STAFF), books.remove);

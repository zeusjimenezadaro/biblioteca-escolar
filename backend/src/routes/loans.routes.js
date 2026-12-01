// Préstamos: el alumno pide y cancela; el personal aprueba, rechaza o registra devoluciones.
import { Router } from "express";
import { authorize, STAFF } from "../middleware/auth.js";
import * as loans from "../controllers/loans.controller.js";

export const loansRoutes = Router();

loansRoutes.get("/", loans.list);
loansRoutes.post("/", authorize("alumno"), loans.create);
loansRoutes.patch("/:id", authorize(...STAFF), loans.changeStatus);
loansRoutes.delete("/:id", authorize("alumno", "admin"), loans.remove);

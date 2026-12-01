// Punto de entrada de las rutas de la API (/api/...). Cada recurso tiene su propio archivo.
import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { pool } from "../config/database.js";
import * as stats from "../controllers/stats.controller.js";
import { authRoutes } from "./auth.routes.js";
import { booksRoutes } from "./books.routes.js";
import { loansRoutes } from "./loans.routes.js";
import { usersRoutes } from "./users.routes.js";

export const router = Router();

// Estado del servidor y de la base de datos (público).
router.get("/health", async (_req, res) => {
  await pool.query("SELECT 1");
  res.json({ ok: true, database: "connected" });
});

router.use("/auth", authRoutes);

// Desde acá, todas las rutas requieren iniciar sesión.
router.get("/stats", authenticate, stats.summary);
router.use("/books", authenticate, booksRoutes);
router.use("/loans", authenticate, loansRoutes);
router.use("/users", authenticate, usersRoutes);

// Limita los intentos de login y registro para frenar ataques de fuerza bruta.
import { rateLimit } from "express-rate-limit";

export const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { ok: false, message: "Demasiados intentos. Esperá unos minutos y volvé a probar." },
});

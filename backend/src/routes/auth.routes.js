// Autenticación: registro, login, tokens, login social y perfil propio.
import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { authLimit } from "../middleware/rate-limit.js";
import * as auth from "../controllers/auth.controller.js";
import * as oauth from "../controllers/oauth.controller.js";

export const authRoutes = Router();

// Públicas
authRoutes.post("/register", authLimit, auth.register);
authRoutes.post("/login", authLimit, auth.login);
authRoutes.post("/refresh", auth.refresh);
authRoutes.post("/logout", auth.logout);

// Login social
authRoutes.get("/oauth/providers", oauth.available);
authRoutes.get("/oauth/:provider/start", oauth.start);
authRoutes.get("/oauth/:provider/callback", oauth.callback);
authRoutes.post("/oauth/exchange", authLimit, oauth.exchange);

// Con sesión
authRoutes.get("/me", authenticate, auth.me);
authRoutes.put("/me", authenticate, auth.updateMe);

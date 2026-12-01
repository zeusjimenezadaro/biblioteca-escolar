// Usuarios: solo el administrador puede listarlos, cambiarles el rol o el estado y eliminarlos.
import { Router } from "express";
import { authorize } from "../middleware/auth.js";
import * as users from "../controllers/users.controller.js";

export const usersRoutes = Router();

usersRoutes.use(authorize("admin"));

usersRoutes.get("/", users.list);
usersRoutes.patch("/:id", users.update);
usersRoutes.delete("/:id", users.remove);

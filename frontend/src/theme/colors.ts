// Paletas de colores de la app.
// La base es sobria (grises azulados, como papel y tinta) y el color principal es dinámico:
// cambia según el rol de quien ingresó, así cada uno reconoce su espacio de un vistazo.
//   - Alumno: azul índigo (también es el color de la app sin sesión).
//   - Bibliotecario: verde azulado.
//   - Administrador: violeta.
// Cada rol tiene su versión clara y oscura.
import type { Role } from "../types";

// Degradado: al menos dos colores (lo exige LinearGradient).
export type Gradient = readonly [string, string, ...string[]];

export type Colors = {
  bg: string; // Fondo de la pantalla.
  card: string; // Fondo de las tarjetas.
  cardAlt: string; // Fondo alternativo (barras de progreso, esqueletos de carga).
  ink: string; // Texto principal.
  muted: string; // Texto secundario.
  line: string; // Bordes y separadores.
  accent: string; // Color principal (depende del rol).
  accentSoft: string; // Fondo suave del color principal.
  onAccent: string; // Texto sobre el color principal.
  gradient: Gradient; // Degradado principal: barra superior, botones y tarjeta de bienvenida.
  info: string; // Color secundario (celeste): disponibles, devueltos.
  infoSoft: string;
  shadow: string; // Color de las sombras.
  error: string;
  errorSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  input: string; // Fondo de los campos de texto.
};

// Parte que cambia con el rol.
type Tint = Pick<Colors, "accent" | "accentSoft" | "gradient">;
export type TintName = Role | "app";

const lightBase: Omit<Colors, keyof Tint> = {
  bg: "#f4f6fb",
  card: "#ffffff",
  cardAlt: "#e9edf5",
  ink: "#141a2e",
  muted: "#5f6b85",
  line: "#e1e6f0",
  onAccent: "#ffffff",
  info: "#0277bd",
  infoSoft: "#e1f2fd",
  shadow: "#1b2440",
  error: "#d32f2f",
  errorSoft: "#fdeaea",
  success: "#2e7d32",
  successSoft: "#e6f4e7",
  warning: "#b26a00",
  warningSoft: "#fff3dc",
  input: "#f8f9fc",
};

const darkBase: Omit<Colors, keyof Tint> = {
  bg: "#0c1120",
  card: "#151c2f",
  cardAlt: "#1f2840",
  ink: "#e8ecf6",
  muted: "#97a3bd",
  line: "#252f48",
  onAccent: "#ffffff",
  info: "#4fc3f7",
  infoSoft: "#0f2b3d",
  shadow: "#000000",
  error: "#ff7b7b",
  errorSoft: "#3a1a1f",
  success: "#6fd87a",
  successSoft: "#15301b",
  warning: "#ffb74d",
  warningSoft: "#36280f",
  input: "#10172a",
};

const TINTS: Record<TintName, { light: Tint; dark: Tint }> = {
  app: {
    light: { accent: "#4338ca", accentSoft: "#e5e7fd", gradient: ["#4338ca", "#3b6fe0"] },
    dark: { accent: "#8c93ff", accentSoft: "#232a5c", gradient: ["#3730a3", "#2b56c4"] },
  },
  alumno: {
    light: { accent: "#4338ca", accentSoft: "#e5e7fd", gradient: ["#4338ca", "#3b6fe0"] },
    dark: { accent: "#8c93ff", accentSoft: "#232a5c", gradient: ["#3730a3", "#2b56c4"] },
  },
  bibliotecario: {
    light: { accent: "#00796b", accentSoft: "#dcf3ef", gradient: ["#00695c", "#0a8fa3"] },
    dark: { accent: "#4dd0c0", accentSoft: "#0f3433", gradient: ["#00564c", "#0b6f80"] },
  },
  admin: {
    light: { accent: "#6d3fd1", accentSoft: "#eee7fc", gradient: ["#5b2fc0", "#7d4fe0"] },
    dark: { accent: "#b59bff", accentSoft: "#2e2152", gradient: ["#4c25a3", "#6a3fcf"] },
  },
};

// Arma la paleta completa para el modo (claro u oscuro) y el rol.
export function palette(isDark: boolean, tint: TintName): Colors {
  return { ...(isDark ? darkBase : lightBase), ...TINTS[tint][isDark ? "dark" : "light"] };
}

// Portadas de los libros: tonos de tapa de libro clásica; cada libro recibe siempre el mismo según su número.
const COVERS: Gradient[] = [
  ["#1e3a8a", "#3b6fd4"],
  ["#7a2e12", "#c2571f"],
  ["#1b5e20", "#3f9a45"],
  ["#4a2380", "#8052c7"],
  ["#8b1e2d", "#c94052"],
  ["#0f4c4a", "#1f8b84"],
  ["#2b3445", "#56637d"],
  ["#7a5410", "#c08a1e"],
];

export const coverFor = (id: number): Gradient => COVERS[Math.abs(id) % COVERS.length]!;

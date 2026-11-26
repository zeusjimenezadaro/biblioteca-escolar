// Paletas de colores estilo «atardecer neón» (rosa, naranja, violeta y turquesa).
// Modo claro: playa de día. Modo oscuro: ciudad de noche con luces de neón.

// Degradado: al menos dos colores (lo exige LinearGradient).
export type Gradient = readonly [string, string, ...string[]];

export type Colors = {
  bg: string; // Fondo de la pantalla.
  card: string; // Fondo de las tarjetas.
  cardAlt: string; // Fondo alternativo (barras de progreso, esqueletos de carga).
  ink: string; // Texto principal.
  muted: string; // Texto secundario.
  line: string; // Bordes y separadores.
  accent: string; // Color principal (rosa neón).
  accentSoft: string; // Fondo suave del color principal.
  onAccent: string; // Texto sobre el color principal.
  teal: string; // Segundo color (turquesa).
  tealSoft: string;
  header: string; // Color de respaldo de la barra superior.
  sunset: Gradient; // Degradado principal: barra superior, botones y tarjeta de bienvenida.
  night: Gradient; // Degradado secundario (violeta → azul).
  glow: string; // Sombra de color de los elementos destacados.
  error: string;
  errorSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  input: string; // Fondo de los campos de texto.
};

export const light: Colors = {
  bg: "#fff4ee",
  card: "#ffffff",
  cardAlt: "#fbe9f0",
  ink: "#2a1140",
  muted: "#7b6590",
  line: "#f4d9e5",
  accent: "#e3207a",
  accentSoft: "#ffe2ef",
  onAccent: "#ffffff",
  teal: "#079e93",
  tealSoft: "#d6f6f2",
  header: "#ff4d8d",
  sunset: ["#ffae3b", "#ff4d8d", "#9b4dff"],
  night: ["#7b3cff", "#2f7bff"],
  glow: "#ff4d8d",
  error: "#d4223f",
  errorSoft: "#ffe4e9",
  success: "#0c9467",
  successSoft: "#daf6ea",
  warning: "#bd6200",
  warningSoft: "#fff0d8",
  input: "#fffaf7",
};

export const dark: Colors = {
  bg: "#0b0614",
  card: "#170d27",
  cardAlt: "#22143a",
  ink: "#fff0f7",
  muted: "#b7a2cf",
  line: "#2d1c46",
  accent: "#ff4f98",
  accentSoft: "#3b1433",
  onAccent: "#ffffff",
  teal: "#33eadb",
  tealSoft: "#0c3036",
  header: "#2a0f4f",
  sunset: ["#ff9b3d", "#ff3f8e", "#7c34ff"],
  night: ["#6a2cff", "#1fb6ff"],
  glow: "#ff3f8e",
  error: "#ff6c80",
  errorSoft: "#3b1020",
  success: "#41e8ab",
  successSoft: "#0d2e24",
  warning: "#ffb84d",
  warningSoft: "#3a2610",
  input: "#120a21",
};

// Portadas de los libros: cada libro recibe siempre el mismo degradado según su número.
const COVERS: Gradient[] = [
  ["#ff9b3d", "#ff3f8e"],
  ["#ff3f8e", "#7c34ff"],
  ["#33eadb", "#2f7bff"],
  ["#7c34ff", "#33eadb"],
  ["#ffd166", "#ff5e62"],
  ["#00c9a7", "#845ec2"],
  ["#ff6fd8", "#3813c2"],
  ["#f9a826", "#e3207a"],
];

export const coverFor = (id: number): Gradient => COVERS[Math.abs(id) % COVERS.length]!;

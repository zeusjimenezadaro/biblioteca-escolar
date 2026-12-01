// Estilos compartidos, generados a partir de la paleta activa (clara u oscura).
import { StyleSheet } from "react-native";
import type { Colors } from "./colors";

export function makeStyles(c: Colors) {
  return StyleSheet.create({
    // Estructura
    screen: { flex: 1, backgroundColor: c.bg },
    scroll: { padding: 20, gap: 16 },
    content: { width: "100%", maxWidth: 960, alignSelf: "center", gap: 16 },
    narrow: { width: "100%", maxWidth: 480, alignSelf: "center", gap: 16 }, // Formularios.
    row: { flexDirection: "row", gap: 10, alignItems: "center" },
    wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    flex: { flex: 1 },
    fill: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }, // Ocupa todo el padre (fondos).
    center: { alignItems: "center", justifyContent: "center" },

    // Textos
    eyebrow: { fontSize: 12, fontWeight: "900", letterSpacing: 1.6, color: c.accent },
    h1: { fontSize: 28, lineHeight: 34, fontWeight: "900", color: c.ink, letterSpacing: -0.5 },
    h2: { fontSize: 21, lineHeight: 27, fontWeight: "900", color: c.ink, letterSpacing: -0.3 },
    h3: { fontSize: 16, lineHeight: 22, fontWeight: "800", color: c.ink },
    text: { fontSize: 15, lineHeight: 22, color: c.ink },
    muted: { fontSize: 14, lineHeight: 20, color: c.muted },
    small: { fontSize: 12, lineHeight: 16, color: c.muted },
    link: { fontSize: 15, fontWeight: "700", color: c.accent },

    // Tarjetas
    card: {
      backgroundColor: c.card,
      borderRadius: 18,
      padding: 16,
      gap: 10,
      borderWidth: 1,
      borderColor: c.line,
      // Sombra suave y neutra.
      elevation: 2,
      shadowColor: c.shadow,
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
    hero: { borderRadius: 22, padding: 20, gap: 8, overflow: "hidden" },
    heroTitle: { fontSize: 26, lineHeight: 32, fontWeight: "900", color: "#ffffff", letterSpacing: -0.5 },
    heroText: { fontSize: 14, lineHeight: 20, color: "rgba(255,255,255,0.88)" },
    sectionTitle: { fontSize: 13, fontWeight: "900", letterSpacing: 1.6, color: c.muted, textTransform: "uppercase" },

    // Campos de formulario
    label: { fontSize: 14, fontWeight: "600", color: c.ink },
    input: {
      minHeight: 50,
      borderWidth: 1,
      borderColor: c.line,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 16,
      color: c.ink,
      backgroundColor: c.input,
    },
    inputMultiline: { minHeight: 100, textAlignVertical: "top" },
    inputError: { borderColor: c.error },
    fieldError: { fontSize: 13, lineHeight: 18, color: c.error },

    // Botones (alto mínimo para que el texto no se corte)
    button: {
      minHeight: 50,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 16,
      backgroundColor: c.accent,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 8,
      overflow: "hidden",
    },
    buttonText: {
      color: c.onAccent,
      fontSize: 16,
      fontWeight: "800",
      textAlign: "center",
      flexShrink: 1,
      letterSpacing: 0.2,
    },
    buttonSecondary: { backgroundColor: c.card, borderWidth: 1.5, borderColor: c.accent },
    buttonSecondaryText: { color: c.accent },
    buttonDanger: { backgroundColor: c.error },
    buttonDangerText: { color: "#ffffff" },
    buttonSmall: { minHeight: 40, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 13 },
    pressed: { opacity: 0.85 },
    disabled: { opacity: 0.45 },

    // Chips de filtro
    chip: {
      paddingHorizontal: 16,
      paddingVertical: 9,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.card,
      overflow: "hidden",
    },
    chipActive: { borderColor: "transparent" },
    chipText: { fontSize: 14, fontWeight: "700", color: c.ink },
    chipTextActive: { color: "#ffffff" },

    // Mensajes (alto mínimo para que no cambie el tamaño entre uno corto y uno largo)
    message: { flexDirection: "row", gap: 10, alignItems: "center", minHeight: 52, padding: 12, borderRadius: 12 },
    messageText: { flex: 1, fontSize: 14, lineHeight: 20 },

    // Insignias de rol y estado
    badge: {
      alignSelf: "flex-start",
      flexDirection: "row",
      gap: 6,
      alignItems: "center",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    badgeText: { fontSize: 12, fontWeight: "700" },

    // Avatar con iniciales
    avatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: c.accentSoft,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { fontSize: 20, fontWeight: "800", color: c.accent },

    // Estadísticas de la pantalla de inicio (alto fijo: todas las tarjetas miden lo mismo)
    stat: { height: 156, justifyContent: "space-between", gap: 0 },
    statValue: { fontSize: 32, lineHeight: 38, fontWeight: "900", color: c.ink, fontVariant: ["tabular-nums"] },
    statLabel: { height: 36, fontSize: 13, lineHeight: 18, color: c.muted },
    shortcut: { height: 82, flexDirection: "row", alignItems: "center", gap: 14 },
    bookCard: { height: 150, flexDirection: "row", alignItems: "center", gap: 14 },

    // Cuadrado redondeado con un ícono (estadísticas, accesos, preferencias)
    iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },

    // Avatar con borde claro sobre la tarjeta de portada
    heroAvatar: { borderRadius: 999, borderWidth: 3, borderColor: "rgba(255,255,255,0.6)" },

    // Fila de dato (etiqueta y valor)
    infoRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 12,
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderColor: c.line,
    },
    infoLabel: { fontSize: 14, fontWeight: "600", color: c.ink },
    infoValue: { fontSize: 14, color: c.muted, flexShrink: 1, textAlign: "right" },

    // Botón flotante (agregar)
    fab: {
      position: "absolute",
      right: 20,
      width: 62,
      height: 62,
      borderRadius: 31,
      overflow: "hidden",
      alignItems: "center",
      justifyContent: "center",
      elevation: 6,
      shadowColor: c.shadow,
      shadowOpacity: 0.3,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },

    // Ícono de la barra de pestañas
    tabIcon: { width: 52, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
    tabPill: { borderRadius: 15 },

    // Separador «o continuá con»
    divider: { flexDirection: "row", alignItems: "center", gap: 10 },
    dividerLine: { flex: 1, height: 1, backgroundColor: c.line },

    // Ventana de confirmación
    overlay: {
      flex: 1,
      backgroundColor: "rgba(8,12,24,0.6)",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
    },
    dialog: {
      width: "100%",
      maxWidth: 420,
      backgroundColor: c.card,
      borderRadius: 26,
      padding: 22,
      gap: 12,
      borderWidth: 1,
      borderColor: c.line,
    },

    // Aviso emergente (toast)
    toast: {
      position: "absolute",
      left: 16,
      right: 16,
      alignSelf: "center",
      maxWidth: 520,
      flexDirection: "row",
      gap: 10,
      alignItems: "center",
      padding: 14,
      borderRadius: 14,
      elevation: 8,
      shadowColor: "#000",
      shadowOpacity: 0.2,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
    },
  });
}

export type Styles = ReturnType<typeof makeStyles>;

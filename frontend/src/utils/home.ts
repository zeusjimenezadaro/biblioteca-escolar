// Contenido del inicio según el rol: qué números se muestran en el resumen y qué accesos rápidos hay.
import { can } from "./roles";
import type { Stat } from "../components/home/StatCard";
import type { ShortcutItem } from "../components/home/Shortcut";
import type { Stats, User } from "../types";

const sum = (values: Partial<Record<string, number>>) =>
  Object.values(values).reduce<number>((a, b) => a + (b ?? 0), 0);

// Saludo según la hora del día.
export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 6) return "Buenas noches";
  if (hour < 13) return "Buen día";
  if (hour < 20) return "Buenas tardes";
  return "Buenas noches";
}

// Alumno: el estado de sus préstamos.
function studentStats(loans: NonNullable<Stats["myLoans"]>): Stat[] {
  return [
    { key: "p", icon: "time-outline", value: loans.pendiente ?? 0, label: "Pedidos pendientes", tone: "warning" },
    { key: "a", icon: "book-outline", value: loans.aprobado ?? 0, label: "Libros en mi poder", tone: "info" },
    { key: "d", icon: "checkmark-done-outline", value: loans.devuelto ?? 0, label: "Devueltos", tone: "success" },
    { key: "r", icon: "close-circle-outline", value: loans.rechazado ?? 0, label: "Rechazados", tone: "error" },
  ];
}

// Personal: el estado de la biblioteca (y, para el admin, los usuarios).
function staffStats(data: Stats): Stat[] {
  const copies = data.books?.copies ?? 0;
  const stats: Stat[] = [
    {
      key: "t",
      icon: "library-outline",
      value: data.books?.titles ?? 0,
      label: "Títulos en el catálogo",
      tone: "accent",
    },
    {
      key: "e",
      icon: "layers-outline",
      value: data.books?.available ?? 0,
      label: `Disponibles de ${copies} ejemplares`,
      tone: "success",
    },
    {
      key: "p",
      icon: "time-outline",
      value: data.loans?.pendiente ?? 0,
      label: "Pedidos por revisar",
      tone: "warning",
    },
    { key: "v", icon: "alert-circle-outline", value: data.overdue ?? 0, label: "Devoluciones vencidas", tone: "error" },
  ];
  if (data.users) {
    stats.push(
      { key: "u", icon: "people-outline", value: sum(data.users), label: "Usuarios registrados", tone: "accent" },
      { key: "al", icon: "school-outline", value: data.users.alumno ?? 0, label: "Alumnos", tone: "info" },
    );
  }
  return stats;
}

export const statsFor = (data: Stats): Stat[] => (data.myLoans ? studentStats(data.myLoans) : staffStats(data));

// Accesos rápidos que corresponden a lo que puede hacer el rol.
export function shortcutsFor(user: User): ShortcutItem[] {
  const items: ShortcutItem[] = [
    { icon: "search", title: "Buscar libros", text: "Explorá el catálogo completo.", href: "/catalogo" },
  ];
  if (can.requestLoans(user)) {
    items.push({
      icon: "swap-horizontal",
      title: "Mis préstamos",
      text: "Seguí el estado de tus pedidos.",
      href: "/prestamos",
    });
  }
  if (can.manageLoans(user)) {
    items.push({
      icon: "checkmark-circle-outline",
      title: "Revisar préstamos",
      text: "Aprobá o rechazá pedidos.",
      href: "/prestamos",
    });
  }
  if (can.manageBooks(user)) {
    items.push({
      icon: "add-circle-outline",
      title: "Agregar libro",
      text: "Cargá un título nuevo.",
      href: "/libro/editar",
    });
  }
  if (can.manageUsers(user)) {
    items.push({
      icon: "people-outline",
      title: "Gestionar usuarios",
      text: "Roles y estado de las cuentas.",
      href: "/usuarios",
    });
  }
  return items;
}

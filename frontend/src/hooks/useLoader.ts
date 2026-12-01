// Carga datos de la API con estados de carga, error y recarga.
//
// Para que la app muestre los datos al instante y no «se recargue» a la vista:
// - Guarda en memoria lo último que trajo cada pantalla (según «cacheKey» y los filtros).
//   Al volver a una pantalla o a un filtro ya visto, se dibuja enseguida con esos datos
//   y se actualiza en silencio, sin indicador de carga.
// - Cuando otra pantalla cambia un dato (por ejemplo, el stock de un libro), avisa con
//   updateCache() y las pantallas abiertas se actualizan solas, sin volver a pedir todo.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { errorMessage } from "../utils/errors";

const cache = new Map<string, unknown>(); // Datos guardados: «clave:filtros» → datos.
const listeners = new Set<() => void>(); // Pantallas abiertas que quieren enterarse de los cambios.

// Cambia los datos guardados de todas las entradas cuya clave empieza con «prefix» y avisa a las pantallas.
export function updateCache<T>(prefix: string, change: (value: T) => T) {
  for (const [key, value] of cache) {
    if (key.startsWith(`${prefix}:`)) cache.set(key, change(value as T));
  }
  listeners.forEach((notify) => notify());
}

// Borra todo lo guardado (al cerrar sesión, para que otra cuenta no vea datos ajenos).
export function clearCache() {
  cache.clear();
}

// Busca un dato guardado (por ejemplo, un libro del catálogo para abrir su detalle al instante).
export function findInCache<T, R>(prefix: string, pick: (value: T) => R | undefined): R | undefined {
  for (const [key, value] of cache) {
    if (!key.startsWith(`${prefix}:`)) continue;
    const found = pick(value as T);
    if (found !== undefined) return found;
  }
  return undefined;
}

type Options<T> = {
  cacheKey?: string; // Nombre para guardar los datos (sin esto no se guardan).
  initial?: () => T | undefined; // Datos para mostrar mientras llega la primera respuesta.
};

export function useLoader<T>(load: () => Promise<T>, deps: unknown[] = [], options: Options<T> = {}) {
  const key = `${options.cacheKey ?? ""}:${JSON.stringify(deps)}`; // Clave de los filtros actuales.
  const read = () => (options.cacheKey && cache.has(key) ? (cache.get(key) as T) : (options.initial?.() ?? null));

  const [data, setDataState] = useState<T | null>(read);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(() => read() === null); // Solo si no hay nada para mostrar.
  const [refreshing, setRefreshing] = useState(false); // «Tirar para actualizar».
  const loadRef = useRef(load); // Siempre la versión más nueva de la función de carga.
  const keyRef = useRef(key);
  const request = useRef(0); // Número de pedido: descarta respuestas viejas si se cambió de filtro.

  useLayoutEffect(() => {
    loadRef.current = load;
    keyRef.current = key;
  });

  // Guarda y muestra datos nuevos.
  const setData = useCallback(
    (next: T | null | ((current: T | null) => T | null)) => {
      setDataState((current) => {
        const value = typeof next === "function" ? (next as (c: T | null) => T | null)(current) : next;
        if (options.cacheKey && value !== null) cache.set(keyRef.current, value);
        return value;
      });
    },
    [options.cacheKey],
  );

  const run = useCallback(
    async (mode: "first" | "refresh" | "silent") => {
      const id = ++request.current;
      if (mode === "refresh") setRefreshing(true);
      try {
        const value = await loadRef.current();
        if (id !== request.current) return; // Llegó tarde: ya se pidió otra cosa.
        setData(value);
        setError("");
      } catch (e) {
        if (id !== request.current) return;
        setError(errorMessage(e, "No se pudieron cargar los datos."));
      } finally {
        if (id === request.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [setData],
  );

  // Al cambiar los filtros: muestra lo guardado de esos filtros (si hay) y actualiza por detrás.
  useFocusEffect(
    useCallback(() => {
      const saved = options.cacheKey && cache.has(key) ? (cache.get(key) as T) : null;
      if (saved !== null) setDataState(saved);
      run(saved !== null || data !== null ? "silent" : "first");
      // eslint-disable-next-line react-hooks/exhaustive-deps -- «key» resume los filtros; data no debe recargar.
    }, [key, run]),
  );

  // Si otra pantalla cambió los datos guardados, se muestran los nuevos sin pedir nada al servidor.
  useEffect(() => {
    if (!options.cacheKey) return;
    const notify = () => {
      if (cache.has(keyRef.current)) setDataState(cache.get(keyRef.current) as T);
    };
    listeners.add(notify);
    return () => {
      listeners.delete(notify);
    };
  }, [options.cacheKey]);

  return {
    data,
    setData,
    error,
    loading,
    refreshing,
    refresh: () => run("refresh"),
    reload: () => run("silent"), // Actualiza por detrás, sin indicador.
    retry: () => {
      setLoading(true);
      run("first");
    },
  };
}

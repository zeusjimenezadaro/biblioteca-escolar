// Devuelve el valor recién cuando dejó de cambiar por un rato (para no buscar con cada letra).
import { useEffect, useState } from "react";

export function useDebounce(value: string, delay = 400) {
  const [debounced, setDebounced] = useState(value.trim());
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value.trim()), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

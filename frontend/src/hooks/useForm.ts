// Estado de un formulario: valores, errores por campo y mensaje general.
// «field(clave)» devuelve lo que necesita un TextField (valor, cambio y error), y al escribir
// en un campo se borra su error.
import { useCallback, useState } from "react";
import { ApiError } from "../services/api";
import { errorMessage } from "../utils/errors";
import type { FieldErrors } from "../types";

export function useForm<T extends Record<string, string>>(initial: T) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");

  const field = (key: keyof T & string) => ({
    value: values[key],
    error: errors[key],
    onChangeText: (value: string) => {
      setValues((current) => ({ ...current, [key]: value }));
      setErrors((current) => ({ ...current, [key]: "" }));
    },
  });

  // Muestra los errores de la validación local. Devuelve true si el formulario está bien.
  const check = useCallback((found: FieldErrors) => {
    setErrors(found);
    setMessage("");
    return Object.keys(found).length === 0;
  }, []);

  // Muestra el error que devolvió la API (por campo, si los trae, y el mensaje general).
  const fail = useCallback((error: unknown, fallback: string) => {
    if (error instanceof ApiError && error.errors) setErrors(error.errors);
    setMessage(errorMessage(error, fallback));
  }, []);

  return { values, setValues, errors, message, setMessage, field, check, fail };
}

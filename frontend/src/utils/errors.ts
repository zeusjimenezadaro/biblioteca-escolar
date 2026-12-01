// Texto de un error para mostrarlo en pantalla (o uno por defecto si el error no trae mensaje).
export const errorMessage = (error: unknown, fallback: string) => (error instanceof Error ? error.message : fallback);

export const MENSAJE_SIN_CONEXION = 'Sin conexión. Inténtalo de nuevo.';
export const MENSAJE_GENERICO = 'Ocurrió un problema. Inténtalo de nuevo.';

export function mensajeDeError(error) {
  if (!error) {
    return null;
  }
  const texto = String(error.message ?? error);
  if (/network request failed|failed to fetch/i.test(texto)) {
    return MENSAJE_SIN_CONEXION;
  }
  console.warn('Error de Supabase sin traducir:', error.code, texto);
  return MENSAJE_GENERICO;
}

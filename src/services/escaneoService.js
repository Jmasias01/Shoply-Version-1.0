import { FunctionsFetchError } from '@supabase/supabase-js';
import { supabase } from '../config/supabase';
import { MENSAJE_SIN_CONEXION } from './errores';

const ERROR_LECTURA = 'No se pudo leer la etiqueta. Inténtalo de nuevo.';
const LIMITE_ALCANZADO = 'Se alcanzó el límite de lecturas. Inténtalo más tarde.';

const CODIGO_LIMITE = 429;

export async function leerEtiqueta(imagenBase64) {
  try {
    const { data, error } = await supabase.functions.invoke('leer-etiqueta', {
      body: { imagenBase64, tipoMime: 'image/jpeg' },
    });
    if (error) {
      if (error instanceof FunctionsFetchError) {
        return { datos: null, error: MENSAJE_SIN_CONEXION };
      }
      if (error.context?.status === CODIGO_LIMITE) {
        return { datos: null, error: LIMITE_ALCANZADO };
      }
      console.warn('Error de la función leer-etiqueta:', error.message);
      return { datos: null, error: ERROR_LECTURA };
    }
    return {
      datos: {
        esEtiqueta: data?.esEtiqueta !== false,
        nombre: data?.nombre ?? null,
        precio: data?.precio ?? null,
      },
      error: null,
    };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

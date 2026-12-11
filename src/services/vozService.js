import { FunctionsFetchError } from '@supabase/supabase-js';
import { supabase } from '../config/supabase';
import { MENSAJE_SIN_CONEXION } from './errores';

const ERROR_AUDIO = 'No se pudo entender el audio. Inténtalo de nuevo.';
const LIMITE_ALCANZADO = 'Se alcanzó el límite de lecturas. Inténtalo más tarde.';
const CODIGO_LIMITE = 429;

export async function leerArchivoComoBase64(uri) {
  const respuesta = await fetch(uri);
  const blob = await respuesta.blob();
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onloadend = () => {
      const resultado = String(lector.result || '');
      const indiceComa = resultado.indexOf(',');
      resolver(indiceComa >= 0 ? resultado.slice(indiceComa + 1) : resultado);
    };
    lector.onerror = () => rechazar(new Error('No se pudo leer el archivo de audio.'));
    lector.readAsDataURL(blob);
  });
}

export async function leerVoz(audioBase64, tipoMime = 'audio/m4a') {
  try {
    const { data, error } = await supabase.functions.invoke('leer-voz', {
      body: { audioBase64, tipoMime },
    });
    if (error) {
      if (error instanceof FunctionsFetchError) {
        return { datos: null, error: MENSAJE_SIN_CONEXION };
      }
      if (error.context?.status === CODIGO_LIMITE) {
        return { datos: null, error: LIMITE_ALCANZADO };
      }
      console.warn('Error de la función leer-voz:', error.message);
      return { datos: null, error: ERROR_AUDIO };
    }
    return {
      datos: {
        esProducto: data?.esProducto !== false,
        nombre: data?.nombre ?? null,
        precio: data?.precio ?? null,
        cantidad: data?.cantidad ?? 1,
      },
      error: null,
    };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

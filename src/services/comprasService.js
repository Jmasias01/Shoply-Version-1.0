import { supabase } from '../config/supabase';
import { obtenerAnioActual } from '../utils/formato';
import { MENSAJE_SIN_CONEXION, mensajeDeError } from './errores';

const CODIGO_DUPLICADO = '23505';

function inicioDelAnio() {
  return `${obtenerAnioActual()}-01-01`;
}

export async function obtenerCompraEnCurso() {
  try {
    const { data, error } = await supabase
      .from('shopping_trips')
      .select('id, tienda, limite_gasto, fecha, iniciado_en, trip_items(precio_unitario, cantidad)')
      .eq('estado', 'en_curso')
      .maybeSingle();
    return { datos: data, error: mensajeDeError(error) };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function obtenerComprasFinalizadas(limite) {
  try {
    let consulta = supabase
      .from('shopping_trips')
      .select('id, tienda, fecha, trip_items(precio_unitario, cantidad)')
      .eq('estado', 'finalizado')
      .gte('fecha', inicioDelAnio())
      .order('fecha', { ascending: false })
      .order('finalizado_en', { ascending: false });
    if (limite) {
      consulta = consulta.limit(limite);
    }
    const { data, error } = await consulta;
    return { datos: data ?? [], error: mensajeDeError(error) };
  } catch {
    return { datos: [], error: MENSAJE_SIN_CONEXION };
  }
}

export async function obtenerCompra(idCompra) {
  try {
    const { data, error } = await supabase
      .from('shopping_trips')
      .select('id, tienda, limite_gasto, fecha, estado, trip_items(id, nombre, cantidad, precio_unitario, origen, creado_en)')
      .eq('id', idCompra)
      .order('creado_en', { referencedTable: 'trip_items', ascending: false })
      .maybeSingle();
    return { datos: data, error: mensajeDeError(error) };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function crearCompra(tienda, limiteGasto = null) {
  try {
    const registro = {
      tienda: tienda.trim(),
      limite_gasto: limiteGasto ?? null,
    };
    const { data, error } = await supabase
      .from('shopping_trips')
      .insert(registro)
      .select('id')
      .single();
    if (error?.code === CODIGO_DUPLICADO) {
      return { datos: null, error: 'Ya tienes una compra en curso.' };
    }
    return { datos: data, error: mensajeDeError(error) };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function cambiarTienda(idCompra, tienda) {
  try {
    const { error } = await supabase
      .from('shopping_trips')
      .update({ tienda: tienda.trim() })
      .eq('id', idCompra);
    return { datos: null, error: mensajeDeError(error) };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function actualizarLimiteCompra(idCompra, limiteGasto) {
  try {
    const { error } = await supabase
      .from('shopping_trips')
      .update({ limite_gasto: limiteGasto ?? null })
      .eq('id', idCompra);
    return { datos: null, error: mensajeDeError(error) };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function finalizarCompra(idCompra) {
  try {
    const { error } = await supabase
      .from('shopping_trips')
      .update({ estado: 'finalizado', finalizado_en: new Date().toISOString() })
      .eq('id', idCompra);
    return { datos: null, error: mensajeDeError(error) };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function descartarCompra(idCompra) {
  try {
    const { error } = await supabase.from('shopping_trips').delete().eq('id', idCompra);
    return { datos: null, error: mensajeDeError(error) };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

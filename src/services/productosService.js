import { supabase } from '../config/supabase';
import { buscarProductoDuplicado } from '../utils/calculos';
import { LIMITES, convertirPrecio } from '../utils/validaciones';
import { MENSAJE_SIN_CONEXION, mensajeDeError } from './errores';

function aFilaDeTabla({ nombre, precio, cantidad }) {
  return {
    nombre: nombre.trim(),
    precio_unitario: convertirPrecio(precio),
    cantidad,
  };
}

export async function agregarProducto(idCompra, producto, origen = 'manual') {
  try {
    const fila = aFilaDeTabla(producto);

    const { data: existentes, error: errorConsulta } = await supabase
      .from('trip_items')
      .select('id, nombre, precio_unitario, cantidad')
      .eq('trip_id', idCompra);

    if (errorConsulta) {
      return { datos: null, error: mensajeDeError(errorConsulta) };
    }

    const duplicado = buscarProductoDuplicado(existentes, {
      nombre: fila.nombre,
      precioUnitario: fila.precio_unitario,
    });

    if (duplicado && duplicado.cantidad + fila.cantidad <= LIMITES.cantidadMaxima) {
      const cantidadFinal = duplicado.cantidad + fila.cantidad;
      const { error: errorActualizar } = await supabase
        .from('trip_items')
        .update({ cantidad: cantidadFinal, creado_en: new Date().toISOString() })
        .eq('id', duplicado.id);

      if (errorActualizar) {
        return { datos: null, error: mensajeDeError(errorActualizar) };
      }

      return {
        datos: { combinado: true, cantidadFinal, nombre: duplicado.nombre },
        error: null,
      };
    }

    const { error } = await supabase
      .from('trip_items')
      .insert({ ...fila, trip_id: idCompra, origen });

    if (error) {
      return { datos: null, error: mensajeDeError(error) };
    }

    return {
      datos: { combinado: false, cantidadFinal: fila.cantidad, nombre: fila.nombre },
      error: null,
    };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function editarProducto(idCompra, idProducto, producto) {
  try {
    const fila = aFilaDeTabla(producto);

    const { data: existentes, error: errorConsulta } = await supabase
      .from('trip_items')
      .select('id, nombre, precio_unitario, cantidad')
      .eq('trip_id', idCompra);

    if (errorConsulta) {
      return { datos: null, error: mensajeDeError(errorConsulta) };
    }

    const duplicado = buscarProductoDuplicado(existentes, {
      nombre: fila.nombre,
      precioUnitario: fila.precio_unitario,
      excluirId: idProducto,
    });

    if (duplicado && duplicado.cantidad + fila.cantidad <= LIMITES.cantidadMaxima) {
      const cantidadFinal = duplicado.cantidad + fila.cantidad;
      const { error: errorActualizar } = await supabase
        .from('trip_items')
        .update({ cantidad: cantidadFinal, creado_en: new Date().toISOString() })
        .eq('id', duplicado.id);

      if (errorActualizar) {
        return { datos: null, error: mensajeDeError(errorActualizar) };
      }

      const { error: errorBorrar } = await supabase
        .from('trip_items')
        .delete()
        .eq('id', idProducto);

      if (errorBorrar) {
        return { datos: null, error: mensajeDeError(errorBorrar) };
      }

      return {
        datos: { combinado: true, cantidadFinal, nombre: duplicado.nombre },
        error: null,
      };
    }

    const { error } = await supabase
      .from('trip_items')
      .update(fila)
      .eq('id', idProducto);

    if (error) {
      return { datos: null, error: mensajeDeError(error) };
    }

    return {
      datos: { combinado: false, cantidadFinal: fila.cantidad, nombre: fila.nombre },
      error: null,
    };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function borrarProducto(idProducto) {
  try {
    const { error } = await supabase.from('trip_items').delete().eq('id', idProducto);
    return { datos: null, error: mensajeDeError(error) };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

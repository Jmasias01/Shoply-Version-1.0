import { supabase } from '../config/supabase';
import { MENSAJE_SIN_CONEXION, mensajeDeError } from './errores';

function normalizarTienda(tienda) {
  return String(tienda || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function construirCandidatosCodigo(codigo) {
  const limpio = String(codigo || '').trim();
  if (!limpio) {
    return [];
  }
  const candidatos = [limpio];
  if (/^0\d{12}$/.test(limpio)) {
    candidatos.push(limpio.slice(1));
  } else if (/^\d{12}$/.test(limpio)) {
    candidatos.push(`0${limpio}`);
  }
  return candidatos;
}

export function elegirPrecioParaTienda(producto, preciosPorTienda, tienda) {
  const tiendaNormalizada = normalizarTienda(tienda);
  if (tiendaNormalizada && Array.isArray(preciosPorTienda)) {
    const coincidencia = preciosPorTienda.find(
      (item) => normalizarTienda(item.tienda) === tiendaNormalizada
    );
    if (coincidencia && Number(coincidencia.precio) > 0) {
      return {
        precio: Number(coincidencia.precio),
        esPrecioTienda: true,
      };
    }
  }
  return {
    precio: Number(producto.precio_referencia),
    esPrecioTienda: false,
  };
}

export async function buscarProductoPorCodigo(codigoBarras, tienda) {
  const candidatos = construirCandidatosCodigo(codigoBarras);
  if (candidatos.length === 0) {
    return { datos: null, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('codigo_barras, nombre, precio_referencia, product_prices(tienda, precio)')
      .in('codigo_barras', candidatos)
      .limit(1)
      .maybeSingle();

    if (error) {
      return { datos: null, error: mensajeDeError(error) };
    }
    if (!data) {
      return { datos: null, error: null };
    }

    const { precio, esPrecioTienda } = elegirPrecioParaTienda(data, data.product_prices, tienda);
    return {
      datos: {
        codigoBarras: data.codigo_barras,
        nombre: data.nombre,
        precio,
        esPrecioTienda,
      },
      error: null,
    };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

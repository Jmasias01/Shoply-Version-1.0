import { calcularTotal } from './calculos';
import { obtenerAnioActual, obtenerMesActual, obtenerMesCorto, obtenerNombreMes } from './formato';

const MESES_DEL_ANIO = 12;

function redondear(valor) {
  return Math.round(valor * 100) / 100;
}

function claveMes(anio, indiceMes) {
  return `${anio}-${String(indiceMes + 1).padStart(2, '0')}`;
}

function extraerIndiceMes(fecha) {
  const mes = Number(String(fecha || '').slice(5, 7));
  return mes >= 1 && mes <= 12 ? mes - 1 : null;
}

export function construirResumenMensual(compras, anio = obtenerAnioActual()) {
  const porMes = new Map();

  for (const compra of compras) {
    const indice = extraerIndiceMes(compra.fecha);
    if (indice === null) {
      continue;
    }
    const monto = calcularTotal(compra.trip_items ?? []);
    const actual = porMes.get(indice) ?? { total: 0, compras: [] };
    actual.total = redondear(actual.total + monto);
    actual.compras.push({ ...compra, total: monto });
    porMes.set(indice, actual);
  }

  const meses = [];

  for (let indice = 0; indice < MESES_DEL_ANIO; indice += 1) {
    const registro = porMes.get(indice) ?? { total: 0, compras: [] };
    meses.push({
      clave: claveMes(anio, indice),
      indice,
      etiqueta: obtenerMesCorto(indice),
      nombre: obtenerNombreMes(indice),
      total: registro.total,
      cantidadCompras: registro.compras.length,
      compras: registro.compras,
    });
  }

  return meses;
}

export function obtenerMesInicial(meses, mesActual = obtenerMesActual()) {
  for (let i = meses.length - 1; i >= 0; i -= 1) {
    if (meses[i].cantidadCompras > 0) {
      return meses[i].clave;
    }
  }
  const actual = meses.find((mes) => mes.indice === mesActual);
  return actual?.clave ?? meses[meses.length - 1]?.clave ?? null;
}

export function calcularComparacionMesAnterior(meses, claveSeleccionada) {
  const posicion = meses.findIndex((mes) => mes.clave === claveSeleccionada);
  if (posicion <= 0) {
    return null;
  }

  const actual = meses[posicion];
  const anterior = meses[posicion - 1];
  if (anterior.total <= 0) {
    return null;
  }

  const diferencia = redondear(actual.total - anterior.total);
  const porcentaje = Math.round((diferencia / anterior.total) * 100);

  return {
    porcentaje,
    mesAnterior: anterior.nombre.toLowerCase(),
    direccion: porcentaje < 0 ? 'bajo' : porcentaje > 0 ? 'subio' : 'igual',
  };
}

export function calcularMetricas(compras) {
  const cantidadCompras = compras.length;
  const total = redondear(
    compras.reduce((suma, compra) => suma + (compra.total ?? calcularTotal(compra.trip_items ?? [])), 0)
  );
  const promedio = cantidadCompras > 0 ? redondear(total / cantidadCompras) : 0;

  return { total, cantidadCompras, promedio };
}

export function agruparGastoPorTienda(compras) {
  const mapa = new Map();
  let totalGeneral = 0;

  for (const compra of compras) {
    const nombre = (compra.tienda || '').trim() || 'Otra tienda';
    const clave = nombre.toLowerCase();
    const monto = compra.total ?? calcularTotal(compra.trip_items ?? []);
    totalGeneral = redondear(totalGeneral + monto);

    const existente = mapa.get(clave);
    if (existente) {
      existente.total = redondear(existente.total + monto);
      existente.cantidadCompras += 1;
    } else {
      mapa.set(clave, {
        clave,
        tienda: nombre,
        total: monto,
        cantidadCompras: 1,
      });
    }
  }

  return Array.from(mapa.values())
    .sort((a, b) => b.total - a.total || b.cantidadCompras - a.cantidadCompras)
    .map((item) => ({
      ...item,
      porcentaje: totalGeneral > 0 ? Math.round((item.total / totalGeneral) * 100) : 0,
      proporcion: totalGeneral > 0 ? item.total / totalGeneral : 0,
    }));
}

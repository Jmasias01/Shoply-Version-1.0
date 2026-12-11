const MESES_CORTOS = [
  'ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.',
  'jul.', 'ago.', 'set.', 'oct.', 'nov.', 'dic.',
];

const DESFASE_LIMA_MS = -5 * 60 * 60 * 1000;

export function formatearMonto(monto) {
  const numero = Number(monto) || 0;
  return `S/ ${numero.toFixed(2)}`;
}

function obtenerPartesFecha(fecha) {
  if (typeof fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    const [anio, mes, dia] = fecha.split('-').map(Number);
    return { dia, mes: mes - 1, anio };
  }

  const enLima = new Date(new Date(fecha).getTime() + DESFASE_LIMA_MS);
  return {
    dia: enLima.getUTCDate(),
    mes: enLima.getUTCMonth(),
    anio: enLima.getUTCFullYear(),
  };
}

export function formatearFecha(fecha) {
  const { dia, mes, anio } = obtenerPartesFecha(fecha);
  return `${dia} ${MESES_CORTOS[mes]} ${anio}`;
}

const MESES_COMPLETOS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export function formatearMesAnio(fecha) {
  const { mes, anio } = obtenerPartesFecha(fecha);
  return `${MESES_COMPLETOS[mes]} ${anio}`;
}

export function obtenerAnioActual() {
  return obtenerPartesFecha(new Date()).anio;
}

export function obtenerMesActual() {
  return obtenerPartesFecha(new Date()).mes;
}

export function obtenerNombreMes(indice) {
  return MESES_COMPLETOS[indice] ?? '';
}

export function obtenerMesCorto(indice) {
  const nombre = MESES_CORTOS[indice] ?? '';
  return nombre ? nombre.charAt(0).toUpperCase() + nombre.slice(1).replace('.', '') : '';
}

export function formatearHora(fechaHora) {
  const enLima = new Date(new Date(fechaHora).getTime() + DESFASE_LIMA_MS);
  const horas24 = enLima.getUTCHours();
  const minutos = String(enLima.getUTCMinutes()).padStart(2, '0');
  const horas12 = horas24 % 12 === 0 ? 12 : horas24 % 12;
  const sufijo = horas24 < 12 ? 'a. m.' : 'p. m.';
  return `${horas12}:${minutos} ${sufijo}`;
}

export function formatearCantidadProductos(cantidad) {
  return cantidad === 1 ? '1 producto' : `${cantidad} productos`;
}

export function formatearCantidadCompras(cantidad) {
  return cantidad === 1 ? '1 compra' : `${cantidad} compras`;
}

function redondear(valor) {
  return Math.round(valor * 100) / 100;
}

export function calcularSubtotal(precio, cantidad) {
  return redondear((Number(precio) || 0) * (Number(cantidad) || 0));
}

export function calcularTotal(productos) {
  const suma = productos.reduce(
    (acumulado, producto) =>
      acumulado + calcularSubtotal(producto.precio_unitario, producto.cantidad),
    0
  );
  return redondear(suma);
}

export function evaluarLimiteGasto({ limiteGasto, totalActual = 0, subtotalAnterior = 0, subtotalNuevo = 0 }) {
  const limite = Number(limiteGasto);
  const actual = Number(totalActual) || 0;
  const anterior = Number(subtotalAnterior) || 0;
  const nuevo = Number(subtotalNuevo) || 0;
  const nuevoTotal = redondear(Math.max(0, actual - anterior + nuevo));

  if (!Number.isFinite(limite) || limite <= 0) {
    return {
      tieneLimite: false,
      excede: false,
      nuevoTotal,
      exceso: 0,
      restante: 0,
    };
  }

  const diferencia = redondear(nuevoTotal - limite);
  const aumentoMonto = nuevo > anterior;
  const excede = diferencia > 0 && (anterior === 0 || aumentoMonto);

  return {
    tieneLimite: true,
    excede,
    nuevoTotal,
    exceso: diferencia > 0 ? diferencia : 0,
    restante: diferencia < 0 ? redondear(limite - nuevoTotal) : 0,
  };
}

export function normalizarNombreProducto(nombre) {
  return String(nombre || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

export function buscarProductoDuplicado(productos, { nombre, precioUnitario, excluirId = null }) {
  const nombreBuscado = normalizarNombreProducto(nombre);
  const precioBuscado = redondear(Number(precioUnitario) || 0);
  if (!nombreBuscado || precioBuscado <= 0) {
    return null;
  }
  return (
    (productos ?? []).find((item) => {
      if (excluirId && item.id === excluirId) {
        return false;
      }
      return (
        normalizarNombreProducto(item.nombre) === nombreBuscado &&
        redondear(Number(item.precio_unitario) || 0) === precioBuscado
      );
    }) ?? null
  );
}

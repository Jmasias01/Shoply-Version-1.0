import { calcularTotal } from './calculos';
import { formatearMesAnio } from './formato';

export function agruparComprasPorMes(compras) {
  const grupos = [];

  for (const compra of compras) {
    const clave = compra.fecha.slice(0, 7);
    const ultimoGrupo = grupos[grupos.length - 1];

    if (ultimoGrupo && ultimoGrupo.clave === clave) {
      ultimoGrupo.compras.push(compra);
    } else {
      grupos.push({ clave, titulo: formatearMesAnio(compra.fecha), compras: [compra] });
    }
  }

  return grupos.map((grupo) => ({
    ...grupo,
    total: grupo.compras.reduce((suma, compra) => suma + calcularTotal(compra.trip_items), 0),
  }));
}

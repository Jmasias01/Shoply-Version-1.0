const CONTRASENA_MINIMA = 6;

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarCorreo(correo) {
  const limpio = (correo || '').trim();
  if (!limpio) {
    return 'Este campo es obligatorio';
  }
  return FORMATO_CORREO.test(limpio) ? null : 'Ingresa un correo válido';
}

export function validarContrasena(contrasena) {
  if (!contrasena) {
    return 'Este campo es obligatorio';
  }
  return contrasena.length >= CONTRASENA_MINIMA ? null : 'Mínimo 6 caracteres';
}

export function validarNombreUsuario(nombreUsuario) {
  const limpio = (nombreUsuario || '').trim();
  if (!limpio) {
    return 'Este campo es obligatorio';
  }
  return limpio.length <= LIMITES.usuarioMaximo ? null : `Máximo ${LIMITES.usuarioMaximo} caracteres`;
}

export const LIMITES = {
  usuarioMaximo: 30,
  correoMaximo: 100,
  contrasenaMaxima: 72,
  tiendaMaximo: 30,
  nombreMaximo: 60,
  precioMaximo: 9999.99,
  precioCaracteres: 7,
  limiteGastoMaximo: 99999.99,
  limiteGastoCaracteres: 8,
  cantidadMinima: 1,
  cantidadMaxima: 99,
};

export function validarNombre(nombre) {
  const limpio = (nombre || '').trim();
  return limpio.length >= 1 && limpio.length <= LIMITES.nombreMaximo;
}

export function convertirPrecio(texto) {
  const normalizado = String(texto || '').trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalizado)) {
    return null;
  }
  return Number(normalizado);
}

export function validarPrecio(texto) {
  const precio = convertirPrecio(texto);
  return precio !== null && precio > 0 && precio <= LIMITES.precioMaximo;
}

export function validarCantidad(cantidad) {
  return (
    Number.isInteger(cantidad) &&
    cantidad >= LIMITES.cantidadMinima &&
    cantidad <= LIMITES.cantidadMaxima
  );
}

export function esProductoValido({ nombre, precio, cantidad }) {
  return validarNombre(nombre) && validarPrecio(precio) && validarCantidad(cantidad);
}

export function convertirLimiteGasto(texto) {
  const limpio = String(texto ?? '').trim();
  if (!limpio) {
    return null;
  }
  const monto = convertirPrecio(limpio);
  if (monto === null || monto <= 0 || monto > LIMITES.limiteGastoMaximo) {
    return undefined;
  }
  return monto;
}

export function validarLimiteGasto(texto) {
  return convertirLimiteGasto(texto) !== undefined;
}

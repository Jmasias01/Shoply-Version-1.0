import { supabase } from '../config/supabase';
import { MENSAJE_GENERICO, MENSAJE_SIN_CONEXION, mensajeDeError } from './errores';

function traducirError(error) {
  if (!error) {
    return null;
  }
  if (error.name === 'AuthRetryableFetchError' || error.message === 'Network request failed') {
    return MENSAJE_SIN_CONEXION;
  }
  switch (error.code) {
    case 'invalid_credentials':
      return 'Correo o contraseña incorrectos';
    case 'email_not_confirmed':
      return 'Confirma tu correo antes de iniciar sesión';
    case 'user_already_exists':
    case 'email_exists':
      return 'Ya existe una cuenta con este correo';
    case 'weak_password':
      return 'La contraseña es muy débil';
    case 'email_address_invalid':
      return 'Ingresa un correo válido';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Demasiados intentos. Espera un momento.';
    default:
      console.warn('Error de Supabase Auth sin traducir:', error.code, error.status, error.message);
      return MENSAJE_GENERICO;
  }
}

export async function obtenerSesion() {
  try {
    const { data, error } = await supabase.auth.getSession();
    return { datos: data.session, error: traducirError(error) };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function iniciarSesion(correo, contrasena) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: correo.trim(),
      password: contrasena,
    });
    return { datos: data.session, error: traducirError(error) };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function registrarse(nombreUsuario, correo, contrasena) {
  try {
    const { data, error } = await supabase.auth.signUp({
      email: correo.trim(),
      password: contrasena,
      options: { data: { nombre_usuario: nombreUsuario.trim() } },
    });
    return { datos: data.session, error: traducirError(error) };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function cerrarSesion() {
  try {
    const { error } = await supabase.auth.signOut();
    return { datos: null, error: traducirError(error) };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function eliminarCuenta() {
  try {
    const { error } = await supabase.rpc('eliminar_mi_cuenta');
    if (error) {
      return { datos: null, error: mensajeDeError(error) };
    }
    await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
    return { datos: null, error: null };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export async function obtenerNombreUsuario(idUsuario) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('nombre_usuario')
      .eq('id', idUsuario)
      .maybeSingle();
    if (error) {
      return { datos: null, error: MENSAJE_GENERICO };
    }
    return { datos: data?.nombre_usuario ?? null, error: null };
  } catch {
    return { datos: null, error: MENSAJE_SIN_CONEXION };
  }
}

export function escucharCambiosDeSesion(alCambiar) {
  const { data } = supabase.auth.onAuthStateChange((_evento, sesion) => alCambiar(sesion));
  return () => data.subscription.unsubscribe();
}

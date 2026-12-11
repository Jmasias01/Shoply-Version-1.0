import { createContext, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(null);
  const [nombreUsuario, setNombreUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    authService.obtenerSesion().then(({ datos }) => {
      setSesion(datos);
      setCargando(false);
    });

    const dejarDeEscuchar = authService.escucharCambiosDeSesion(setSesion);
    return dejarDeEscuchar;
  }, []);

  const usuario = sesion?.user ?? null;
  const idUsuario = usuario?.id;

  useEffect(() => {
    if (!idUsuario) {
      setNombreUsuario(null);
      return;
    }
    setNombreUsuario(usuario.user_metadata?.nombre_usuario ?? null);
    authService.obtenerNombreUsuario(idUsuario).then(({ datos }) => {
      if (datos) {
        setNombreUsuario(datos);
      }
    });
  }, [idUsuario]);

  const valor = {
    usuario,
    nombreUsuario,
    cargando,
    iniciarSesion: authService.iniciarSesion,
    registrarse: authService.registrarse,
    cerrarSesion: authService.cerrarSesion,
    eliminarCuenta: authService.eliminarCuenta,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

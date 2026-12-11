import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { coloresClaros, coloresOscuros } from '../theme';

const CLAVE_TEMA = '@shoply:tema';

const ContextoTema = createContext({
  esOscuro: false,
  colores: coloresClaros,
  alternarTema: () => {},
});

export function ThemeProvider({ children }) {
  const [esOscuro, setEsOscuro] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE_TEMA)
      .then((valor) => {
        if (valor === 'oscuro') {
          setEsOscuro(true);
        }
      })
      .catch(() => {});
  }, []);

  const alternarTema = useCallback(() => {
    setEsOscuro((anterior) => {
      const siguiente = !anterior;
      AsyncStorage.setItem(CLAVE_TEMA, siguiente ? 'oscuro' : 'claro').catch(() => {});
      return siguiente;
    });
  }, []);

  const valor = useMemo(
    () => ({
      esOscuro,
      colores: esOscuro ? coloresOscuros : coloresClaros,
      alternarTema,
    }),
    [esOscuro, alternarTema]
  );

  return <ContextoTema.Provider value={valor}>{children}</ContextoTema.Provider>;
}

export function useTema() {
  return useContext(ContextoTema);
}

export function useEstilos(crearEstilos) {
  const { colores } = useTema();
  return useMemo(() => crearEstilos(colores), [crearEstilos, colores]);
}

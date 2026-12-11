import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NetInfo from '@react-native-community/netinfo';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';
import { espaciado, tipografia } from '../theme';

export default function AvisoSinConexion() {
  const margenes = useSafeAreaInsets();
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const [sinConexion, setSinConexion] = useState(false);

  useEffect(() => {
    const dejarDeEscuchar = NetInfo.addEventListener((estado) => {
      setSinConexion(estado.isConnected === false || estado.isInternetReachable === false);
    });
    return dejarDeEscuchar;
  }, []);

  if (!sinConexion) {
    return null;
  }

  return (
    <View pointerEvents="none" style={[estilos.contenedor, { top: margenes.top + espaciado.xs }]}>
      <View style={estilos.aviso}>
        <Icono nombre="wifi-off" tamano={16} color={colores.textoSobreAcento} />
        <Text style={estilos.texto}>Sin conexión. Revisa tu internet.</Text>
      </View>
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    contenedor: {
      position: 'absolute',
      left: 0,
      right: 0,
      alignItems: 'center',
    },
    aviso: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: espaciado.sm,
      borderRadius: 20,
      backgroundColor: colores.fondoAviso,
    },
    texto: {
      ...tipografia.pequeno,
      color: colores.textoSobreAcento,
    },
  });

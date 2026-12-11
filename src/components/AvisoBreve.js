import { StyleSheet, Text, View } from 'react-native';
import { useEstilos } from '../context/ThemeContext';
import { espaciado, tipografia } from '../theme';

export default function AvisoBreve({ mensaje, distanciaInferior = 110 }) {
  const estilos = useEstilos(crearEstilos);

  if (!mensaje) {
    return null;
  }

  return (
    <View pointerEvents="none" style={[estilos.contenedor, { bottom: distanciaInferior }]}>
      <View style={estilos.aviso}>
        <Text style={estilos.texto}>{mensaje}</Text>
      </View>
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    contenedor: {
      position: 'absolute',
      left: espaciado.margenLateral,
      right: espaciado.margenLateral,
      alignItems: 'center',
    },
    aviso: {
      paddingHorizontal: espaciado.lg,
      paddingVertical: 10,
      borderRadius: 20,
      backgroundColor: colores.fondoAviso,
    },
    texto: {
      ...tipografia.pequeno,
      color: colores.textoSobreAcento,
      textAlign: 'center',
    },
  });

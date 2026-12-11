import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useEstilos, useTema } from '../context/ThemeContext';

export default function PantallaCarga() {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);

  return (
    <View style={estilos.contenedor}>
      <ActivityIndicator size="large" color={colores.acento} />
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    contenedor: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colores.fondo,
    },
  });

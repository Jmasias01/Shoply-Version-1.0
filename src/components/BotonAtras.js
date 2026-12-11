import { Pressable, StyleSheet } from 'react-native';
import Icono from './Icono';
import { useEstilos } from '../context/ThemeContext';
import { medidas } from '../theme';

export default function BotonAtras({ alPresionar }) {
  const estilos = useEstilos(crearEstilos);

  return (
    <Pressable
      onPress={alPresionar}
      accessibilityLabel="Volver"
      style={({ pressed }) => [estilos.boton, pressed && estilos.presionado]}
    >
      <Icono nombre="chevron-left" />
    </Pressable>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    boton: {
      width: medidas.botonAtras,
      height: medidas.botonAtras,
      borderRadius: medidas.botonAtras / 2,
      backgroundColor: colores.superficie,
      alignItems: 'center',
      justifyContent: 'center',
    },
    presionado: {
      opacity: 0.7,
    },
  });

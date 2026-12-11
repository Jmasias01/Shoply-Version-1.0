import { Pressable, StyleSheet, Text } from 'react-native';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';
import { espaciado, tipografia } from '../theme';

export default function BotonInvertido({ texto, alPresionar }) {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);

  return (
    <Pressable onPress={alPresionar} style={({ pressed }) => [estilos.boton, pressed && estilos.presionado]}>
      <Text style={estilos.texto}>{texto}</Text>
      <Icono nombre="arrow-right" color={colores.acento} />
    </Pressable>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    boton: {
      height: 50,
      borderRadius: 25,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: espaciado.sm,
      backgroundColor: colores.textoSobreAcento,
    },
    presionado: {
      opacity: 0.85,
    },
    texto: {
      ...tipografia.boton,
      color: colores.acento,
    },
  });

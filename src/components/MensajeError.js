import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';
import { espaciado, fuentes, radios, tipografia } from '../theme';

export default function MensajeError({ mensaje, alReintentar }) {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);

  return (
    <View style={estilos.caja}>
      <Icono nombre="alert-circle" tamano={18} color={colores.error} />
      <Text style={estilos.texto}>{mensaje}</Text>
      {alReintentar ? (
        <Pressable onPress={alReintentar} hitSlop={8} style={estilos.boton} accessibilityLabel="Reintentar">
          <Icono nombre="refresh-cw" tamano={16} color={colores.error} />
          <Text style={estilos.textoBoton}>Reintentar</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    caja: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: espaciado.sm,
      paddingHorizontal: espaciado.lg,
      paddingVertical: espaciado.md,
      borderRadius: radios.campo,
      backgroundColor: colores.errorSuave,
    },
    texto: {
      flex: 1,
      ...tipografia.pequeno,
      color: colores.error,
    },
    boton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    textoBoton: {
      ...tipografia.pequeno,
      fontFamily: fuentes.semibold,
      color: colores.error,
    },
  });

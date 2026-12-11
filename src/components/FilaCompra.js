import { Pressable, StyleSheet, Text, View } from 'react-native';
import LogoTienda from './LogoTienda';
import { useEstilos } from '../context/ThemeContext';
import { formatearFecha, formatearMonto } from '../utils/formato';
import { espaciado, tipografia } from '../theme';

export default function FilaCompra({ tienda, fecha, monto, alPresionar }) {
  const estilos = useEstilos(crearEstilos);

  return (
    <Pressable
      onPress={alPresionar}
      style={({ pressed }) => [estilos.fila, pressed && estilos.presionada]}
    >
      <LogoTienda tienda={tienda} tamano={44} />

      <View style={estilos.datos}>
        <Text style={estilos.tienda} numberOfLines={1}>
          {tienda}
        </Text>
        <Text style={estilos.fecha}>{formatearFecha(fecha)}</Text>
      </View>

      <Text style={estilos.monto}>{formatearMonto(monto)}</Text>
    </Pressable>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    fila: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingHorizontal: espaciado.lg,
      paddingVertical: 14,
    },
    presionada: {
      opacity: 0.7,
    },
    datos: {
      flex: 1,
      gap: 2,
    },
    tienda: {
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    fecha: {
      ...tipografia.pequeno,
      color: colores.textoSecundario,
    },
    monto: {
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
  });

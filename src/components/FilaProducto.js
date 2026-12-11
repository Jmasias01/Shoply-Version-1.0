import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';
import { calcularSubtotal } from '../utils/calculos';
import { formatearMonto } from '../utils/formato';
import { espaciado, tipografia } from '../theme';

export default function FilaProducto({ nombre, cantidad, precio, menuAbierto = false, alAbrirMenu }) {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);

  return (
    <View style={estilos.fila}>
      <View style={estilos.datos}>
        <Text style={estilos.nombre} numberOfLines={2}>
          {nombre}
        </Text>
        <Text style={estilos.detalle}>
          {cantidad} × {formatearMonto(precio)}
        </Text>
      </View>

      <Text style={estilos.subtotal}>{formatearMonto(calcularSubtotal(precio, cantidad))}</Text>

      <Pressable
        onPress={alAbrirMenu}
        hitSlop={6}
        accessibilityLabel="Opciones del producto"
        style={({ pressed }) => [
          estilos.botonMenu,
          menuAbierto && estilos.botonMenuActivo,
          pressed && estilos.presionado,
        ]}
      >
        <Icono nombre="ellipsis" tamano={16} color={menuAbierto ? colores.acento : colores.texto} />
      </Pressable>
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    fila: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: espaciado.md,
      paddingLeft: espaciado.lg,
      paddingRight: espaciado.md,
      paddingVertical: 14,
    },
    datos: {
      flex: 1,
      gap: 2,
      paddingTop: 6,
    },
    nombre: {
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    detalle: {
      ...tipografia.pequeno,
      color: colores.textoSecundario,
    },
    subtotal: {
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
      paddingTop: 6,
    },
    botonMenu: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colores.fondo,
      alignItems: 'center',
      justifyContent: 'center',
    },
    botonMenuActivo: {
      backgroundColor: colores.acentoSuave,
    },
    presionado: {
      opacity: 0.7,
    },
  });

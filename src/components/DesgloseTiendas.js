import { StyleSheet, Text, View } from 'react-native';
import LogoTienda from './LogoTienda';
import { useEstilos } from '../context/ThemeContext';
import { formatearCantidadCompras, formatearMonto } from '../utils/formato';
import { espaciado, radios, tipografia } from '../theme';

export default function DesgloseTiendas({ tiendas }) {
  const estilos = useEstilos(crearEstilos);

  return (
    <View style={estilos.lista}>
      {tiendas.map((item, indice) => {
        const anchoBarra = `${Math.max(4, Math.round(item.proporcion * 100))}%`;

        return (
          <View key={item.clave}>
            {indice > 0 ? <View style={estilos.divisor} /> : null}
            <View style={estilos.fila}>
              <LogoTienda tienda={item.tienda} tamano={44} />

              <View style={estilos.contenido}>
                <View style={estilos.filaSuperior}>
                  <Text style={estilos.tienda} numberOfLines={1}>
                    {item.tienda}
                  </Text>
                  <Text style={estilos.monto}>{formatearMonto(item.total)}</Text>
                </View>

                <View style={estilos.riel}>
                  <View style={[estilos.progreso, { width: anchoBarra }]} />
                </View>

                <Text style={estilos.detalle}>
                  {formatearCantidadCompras(item.cantidadCompras)} · {item.porcentaje}%
                </Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    lista: {
      paddingVertical: 2,
      borderRadius: radios.lista,
      backgroundColor: colores.superficie,
    },
    divisor: {
      height: 1,
      marginLeft: 74,
      marginRight: espaciado.lg,
      backgroundColor: colores.borde,
    },
    fila: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingHorizontal: espaciado.lg,
      paddingVertical: 14,
    },
    contenido: {
      flex: 1,
      gap: 6,
    },
    filaSuperior: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: espaciado.sm,
    },
    tienda: {
      flex: 1,
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    monto: {
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    riel: {
      height: 6,
      borderRadius: 3,
      backgroundColor: colores.borde,
      overflow: 'hidden',
    },
    progreso: {
      height: '100%',
      borderRadius: 3,
      backgroundColor: colores.acento,
    },
    detalle: {
      ...tipografia.pequeno,
      color: colores.textoSecundario,
    },
  });

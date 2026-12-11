import { StyleSheet, View } from 'react-native';
import FilaCompra from './FilaCompra';
import { useEstilos } from '../context/ThemeContext';
import { calcularTotal } from '../utils/calculos';
import { espaciado, radios } from '../theme';

export default function ListaCompras({ compras, alPresionarCompra, style }) {
  const estilos = useEstilos(crearEstilos);

  return (
    <View style={[estilos.lista, style]}>
      {compras.map((compra, indice) => (
        <View key={compra.id}>
          {indice > 0 ? <View style={estilos.divisor} /> : null}
          <FilaCompra
            tienda={compra.tienda}
            fecha={compra.fecha}
            monto={calcularTotal(compra.trip_items)}
            alPresionar={() => alPresionarCompra(compra)}
          />
        </View>
      ))}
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
  });

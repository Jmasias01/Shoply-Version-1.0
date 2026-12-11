import { StyleSheet, View } from 'react-native';
import { useEstilos } from '../context/ThemeContext';
import { radios, sombras } from '../theme';

export default function TarjetaAcento({ variante = 'grande', style, children }) {
  const estilos = useEstilos(crearEstilos);
  const compacta = variante === 'compacta';

  return (
    <View style={estilos.sombra}>
      <View style={[estilos.tarjeta, style]}>
        <View style={[estilos.circulo, compacta ? estilos.circuloGrandeCompacta : estilos.circuloGrande]} />
        <View style={[estilos.circulo, compacta ? estilos.circuloChicoCompacta : estilos.circuloChico]} />
        {children}
      </View>
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    sombra: {
      borderRadius: radios.tarjetaAcento,
      backgroundColor: colores.acento,
      ...sombras.tarjetaAcento,
    },
    tarjeta: {
      borderRadius: radios.tarjetaAcento,
      overflow: 'hidden',
    },
    circulo: {
      position: 'absolute',
      backgroundColor: colores.decoracion,
    },
    circuloGrande: { width: 180, height: 180, borderRadius: 90, top: -70, right: -58 },
    circuloChico: { width: 120, height: 120, borderRadius: 60, top: 70, right: -28 },
    circuloGrandeCompacta: { width: 150, height: 150, borderRadius: 75, top: -60, right: -48 },
    circuloChicoCompacta: { width: 100, height: 100, borderRadius: 50, top: 50, right: -28 },
  });

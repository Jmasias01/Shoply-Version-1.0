import { StyleSheet, View } from 'react-native';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';
import { radios } from '../theme';

export default function LogoMarca() {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);

  return (
    <View style={estilos.logo}>
      <Icono nombre="shopping-bag" tamano={32} color={colores.textoSobreAcento} />
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    logo: {
      width: 64,
      height: 64,
      borderRadius: radios.marca,
      backgroundColor: colores.acento,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

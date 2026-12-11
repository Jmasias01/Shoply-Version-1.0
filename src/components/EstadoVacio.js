import { StyleSheet, Text, View } from 'react-native';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';
import { espaciado, tipografia } from '../theme';

export default function EstadoVacio({ icono, titulo, subtitulo, style }) {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);

  return (
    <View style={[estilos.contenedor, style]}>
      <View style={estilos.circulo}>
        <Icono nombre={icono} tamano={34} color={colores.acento} />
      </View>
      <Text style={estilos.titulo}>{titulo}</Text>
      {subtitulo ? <Text style={estilos.subtitulo}>{subtitulo}</Text> : null}
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    contenedor: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: espaciado.md,
    },
    circulo: {
      width: 88,
      height: 88,
      borderRadius: 44,
      backgroundColor: colores.acentoSuave,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titulo: {
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
      textAlign: 'center',
    },
    subtitulo: {
      ...tipografia.cuerpo,
      color: colores.textoSecundario,
      textAlign: 'center',
    },
  });

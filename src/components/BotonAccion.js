import { Pressable, StyleSheet, Text } from 'react-native';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';
import { espaciado, medidas, radios, sombras, tipografia } from '../theme';

export default function BotonAccion({ texto, icono, estilo = 'primario', alPresionar }) {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const esPrimario = estilo === 'primario';
  const colorContenido = esPrimario ? colores.textoSobreAcento : colores.acento;

  return (
    <Pressable
      onPress={alPresionar}
      style={({ pressed }) => [
        estilos.boton,
        esPrimario ? estilos.primario : estilos.secundario,
        pressed && estilos.presionado,
      ]}
    >
      <Icono nombre={icono} color={colorContenido} />
      <Text style={[estilos.texto, { color: colorContenido }]}>{texto}</Text>
    </Pressable>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    boton: {
      flex: 1,
      height: medidas.alturaBoton,
      borderRadius: radios.pildora,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: espaciado.sm,
    },
    primario: {
      backgroundColor: colores.acento,
      ...sombras.acento,
    },
    secundario: {
      backgroundColor: colores.acentoSuave,
    },
    presionado: {
      opacity: 0.85,
    },
    texto: {
      ...tipografia.boton,
    },
  });

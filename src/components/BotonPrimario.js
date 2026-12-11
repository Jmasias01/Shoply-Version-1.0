import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { useEstilos, useTema } from '../context/ThemeContext';
import { medidas, radios, sombras, tipografia } from '../theme';

export default function BotonPrimario({
  texto,
  alPresionar,
  deshabilitado = false,
  cargando = false,
  sombra = sombras.acento,
  style,
}) {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const bloqueado = deshabilitado || cargando;

  return (
    <Pressable
      onPress={alPresionar}
      disabled={bloqueado}
      style={({ pressed }) => [
        estilos.boton,
        bloqueado ? estilos.deshabilitado : sombra,
        pressed && estilos.presionado,
        style,
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={colores.textoSobreAcento} />
      ) : (
        <Text style={estilos.texto}>{texto}</Text>
      )}
    </Pressable>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    boton: {
      height: medidas.alturaBoton,
      borderRadius: radios.pildora,
      backgroundColor: colores.acento,
      alignItems: 'center',
      justifyContent: 'center',
    },
    deshabilitado: {
      backgroundColor: colores.acentoDeshabilitado,
    },
    presionado: {
      opacity: 0.85,
    },
    texto: {
      ...tipografia.boton,
      color: colores.textoSobreAcento,
    },
  });

import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useEstilos } from '../context/ThemeContext';
import { espaciado } from '../theme';

const INTENSIDAD_DESENFOQUE = 30;

export default function FondoDesenfocado({ visible = true, alCerrar, posicion = 'centro', enModal = true, children }) {
  const margenes = useSafeAreaInsets();
  const estilos = useEstilos(crearEstilos);
  const esAbajo = posicion === 'abajo';

  const contenido = (
    <View style={StyleSheet.absoluteFill}>
      <BlurView intensity={INTENSIDAD_DESENFOQUE} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, estilos.velo]} />

      <KeyboardAvoidingView
        behavior="padding"
        style={[
          estilos.contenedor,
          esAbajo ? estilos.abajo : estilos.centro,
          esAbajo && { paddingTop: margenes.top + espaciado.md },
        ]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={alCerrar} accessibilityLabel="Cerrar" />
        {children}
      </KeyboardAvoidingView>
    </View>
  );

  if (!enModal) {
    return contenido;
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={alCerrar} statusBarTranslucent>
      {contenido}
    </Modal>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    velo: {
      backgroundColor: colores.velo,
    },
    contenedor: {
      flex: 1,
    },
    centro: {
      justifyContent: 'center',
      paddingHorizontal: espaciado.margenLateral,
    },
    abajo: {
      justifyContent: 'flex-end',
    },
  });

import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BotonPrimario from './BotonPrimario';
import { useEstilos } from '../context/ThemeContext';
import { espaciado, fuentes, tipografia } from '../theme';

export default function DisenoAuth({
  children,
  textoBoton,
  alPresionarBoton,
  cargando,
  pregunta,
  textoEnlace,
  alPresionarEnlace,
}) {
  const estilos = useEstilos(crearEstilos);

  return (
    <SafeAreaView style={estilos.pantalla}>
      <KeyboardAvoidingView style={estilos.pantalla} behavior="padding">
        <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
          <View>{children}</View>

          <View style={estilos.acciones}>
            <BotonPrimario texto={textoBoton} alPresionar={alPresionarBoton} cargando={cargando} />
            <View style={estilos.enlace}>
              <Text style={estilos.pregunta}>{pregunta}</Text>
              <Pressable onPress={alPresionarEnlace} hitSlop={8} disabled={cargando}>
                <Text style={estilos.textoEnlace}>{textoEnlace}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    pantalla: {
      flex: 1,
      backgroundColor: colores.fondo,
    },
    contenido: {
      flexGrow: 1,
      justifyContent: 'space-between',
      gap: espaciado.xl,
      paddingTop: espaciado.lg,
      paddingBottom: espaciado.sm,
      paddingHorizontal: espaciado.margenLateral,
    },
    acciones: {
      gap: espaciado.entreCampos,
    },
    enlace: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 4,
    },
    pregunta: {
      ...tipografia.cuerpo,
      color: colores.textoSecundario,
    },
    textoEnlace: {
      ...tipografia.cuerpo,
      fontFamily: fuentes.bold,
      color: colores.acento,
    },
  });

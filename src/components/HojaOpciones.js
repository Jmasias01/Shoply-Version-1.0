import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FondoDesenfocado from './FondoDesenfocado';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';
import { espaciado, radios, sombras, tipografia } from '../theme';

const ESPERA_AL_CERRAR_MS = 300;

export default function HojaOpciones({ visible, titulo = null, opciones, alCerrar }) {
  const margenes = useSafeAreaInsets();
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const rellenoInferior = Math.max(margenes.bottom, espaciado.lg) + espaciado.md;

  function elegir(opcion) {
    alCerrar();
    setTimeout(opcion.alPresionar, ESPERA_AL_CERRAR_MS);
  }

  return (
    <FondoDesenfocado visible={visible} posicion="abajo" alCerrar={alCerrar}>
      <View style={[estilos.hoja, { paddingBottom: rellenoInferior }]}>
        {titulo ? (
          <>
            <View style={estilos.asa} />
            <View style={estilos.encabezado}>
              <Text style={estilos.titulo} numberOfLines={1}>
                {titulo}
              </Text>
              <Pressable onPress={alCerrar} hitSlop={8} accessibilityLabel="Cerrar" style={estilos.botonCerrar}>
                <Icono nombre="x" tamano={18} />
              </Pressable>
            </View>
          </>
        ) : (
          <View style={estilos.barraCompacta}>
            <View style={estilos.espacioCompacto} />
            <View style={estilos.asa} />
            <Pressable onPress={alCerrar} hitSlop={8} accessibilityLabel="Cerrar" style={estilos.botonCerrar}>
              <Icono nombre="x" tamano={18} />
            </Pressable>
          </View>
        )}

        <View style={estilos.lista}>
          {opciones.map((opcion, indice) => (
            <View key={opcion.texto}>
              {indice > 0 ? <View style={estilos.divisor} /> : null}
              <Pressable
                onPress={() => elegir(opcion)}
                style={({ pressed }) => [estilos.fila, pressed && estilos.filaPresionada]}
              >
                <View style={[estilos.cajaIcono, opcion.peligro && estilos.cajaIconoPeligro]}>
                  <Icono nombre={opcion.icono} tamano={18} color={opcion.peligro ? colores.error : colores.texto} />
                </View>
                <Text style={[estilos.texto, opcion.peligro && estilos.textoPeligro]} numberOfLines={1}>
                  {opcion.texto}
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
      </View>
    </FondoDesenfocado>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    hoja: {
      gap: espaciado.entreCampos,
      paddingTop: espaciado.md,
      paddingHorizontal: espaciado.margenLateral,
      borderTopLeftRadius: radios.dialogo,
      borderTopRightRadius: radios.dialogo,
      backgroundColor: colores.fondo,
      ...sombras.hoja,
    },
    asa: {
      alignSelf: 'center',
      width: 40,
      height: 5,
      borderRadius: 3,
      backgroundColor: colores.borde,
    },
    encabezado: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: espaciado.md,
    },
    barraCompacta: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    espacioCompacto: {
      width: 36,
    },
    titulo: {
      flex: 1,
      ...tipografia.h2,
      color: colores.texto,
    },
    botonCerrar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colores.superficie,
      alignItems: 'center',
      justifyContent: 'center',
    },
    lista: {
      borderRadius: radios.lista,
      backgroundColor: colores.superficie,
      overflow: 'hidden',
    },
    divisor: {
      height: 1,
      marginLeft: 66,
      marginRight: espaciado.lg,
      backgroundColor: colores.borde,
    },
    fila: {
      height: 58,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingHorizontal: espaciado.lg,
    },
    filaPresionada: {
      opacity: 0.7,
    },
    cajaIcono: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: colores.fondo,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cajaIconoPeligro: {
      backgroundColor: colores.errorSuave,
    },
    texto: {
      flex: 1,
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    textoPeligro: {
      color: colores.error,
    },
  });

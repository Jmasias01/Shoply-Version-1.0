import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';
import { espaciado, sombras, tipografia } from '../theme';

const ALTURA_OPCION = 44;
const RELLENO = 6;
const SEPARACION_OPCIONES = 2;
const DISTANCIA_AL_BOTON = 6;
const ANCHO_MINIMO_MENU = 172;
const ESPERA_AL_CERRAR_MS = 300;

function calcularAltoMenu(cantidadOpciones) {
  return RELLENO * 2 + ALTURA_OPCION * cantidadOpciones + SEPARACION_OPCIONES * (cantidadOpciones - 1);
}

export default function MenuFlotante({
  ancla,
  opciones,
  alCerrar,
  espacioInferior = 120,
}) {
  const { width: anchoPantalla, height: altoPantalla } = useWindowDimensions();
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);

  if (!ancla) {
    return null;
  }

  const altoMenu = calcularAltoMenu(opciones.length);
  const arribaDelBoton = ancla.y - DISTANCIA_AL_BOTON - altoMenu;
  const debajoDelBoton = ancla.y + ancla.alto + DISTANCIA_AL_BOTON;
  const cabeAbajo = debajoDelBoton + altoMenu <= altoPantalla - espacioInferior;
  const top = cabeAbajo ? debajoDelBoton : arribaDelBoton;
  const right = anchoPantalla - (ancla.x + ancla.ancho);

  function elegir(opcion) {
    alCerrar();
    setTimeout(opcion.alPresionar, ESPERA_AL_CERRAR_MS);
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={alCerrar} statusBarTranslucent>
      <Pressable style={[StyleSheet.absoluteFill, estilos.velo]} onPress={alCerrar} />

      <View
        pointerEvents="none"
        style={[
          estilos.botonResaltado,
          {
            left: ancla.x,
            top: ancla.y,
            width: ancla.ancho,
            height: ancla.alto,
            borderRadius: ancla.ancho / 2,
          },
        ]}
      >
        <Icono nombre="ellipsis" tamano={ancla.ancho > 40 ? 20 : 16} color={colores.acento} />
      </View>

      <View style={[estilos.menu, { top, right }]}>
        {opciones.map((opcion) => (
          <Pressable
            key={opcion.texto}
            onPress={() => elegir(opcion)}
            style={({ pressed }) => [estilos.opcion, pressed && estilos.opcionPresionada]}
          >
            <Icono nombre={opcion.icono} tamano={18} color={opcion.peligro ? colores.error : colores.texto} />
            <Text style={[estilos.texto, opcion.peligro && estilos.textoPeligro]} numberOfLines={1}>
              {opcion.texto}
            </Text>
          </Pressable>
        ))}
      </View>
    </Modal>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    velo: {
      backgroundColor: colores.veloMenu,
    },
    botonResaltado: {
      position: 'absolute',
      backgroundColor: colores.acentoSuave,
      alignItems: 'center',
      justifyContent: 'center',
    },
    menu: {
      position: 'absolute',
      minWidth: ANCHO_MINIMO_MENU,
      padding: RELLENO,
      gap: SEPARACION_OPCIONES,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colores.borde,
      backgroundColor: colores.fondo,
      ...sombras.menu,
    },
    opcion: {
      height: ALTURA_OPCION,
      flexDirection: 'row',
      alignItems: 'center',
      gap: espaciado.md,
      paddingHorizontal: espaciado.md,
      borderRadius: 12,
    },
    opcionPresionada: {
      backgroundColor: colores.superficie,
    },
    texto: {
      ...tipografia.cuerpoMedium,
      color: colores.texto,
    },
    textoPeligro: {
      color: colores.error,
    },
  });

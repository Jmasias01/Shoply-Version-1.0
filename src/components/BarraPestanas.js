import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';
import { espaciado, tipografia } from '../theme';

const ICONO_POR_RUTA = {
  Inicio: 'house',
  Historial: 'history',
  Reportes: 'chart-column',
  Perfil: 'user',
};

export default function BarraPestanas({ state, descriptors, navigation }) {
  const margenes = useSafeAreaInsets();
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);

  return (
    <View style={[estilos.barra, { paddingBottom: Math.max(margenes.bottom, 6) }]}>
      {state.routes.map((ruta, indice) => {
        const activa = state.index === indice;
        const titulo = descriptors[ruta.key].options.title ?? ruta.name;
        const color = activa ? colores.acento : colores.placeholder;

        function alPresionar() {
          const evento = navigation.emit({ type: 'tabPress', target: ruta.key, canPreventDefault: true });
          if (!activa && !evento.defaultPrevented) {
            navigation.navigate(ruta.name);
          }
        }

        return (
          <Pressable
            key={ruta.key}
            onPress={alPresionar}
            accessibilityRole="tab"
            accessibilityState={{ selected: activa }}
            style={estilos.pestana}
          >
            <View style={[estilos.pildora, activa && estilos.pildoraActiva]}>
              <Icono nombre={ICONO_POR_RUTA[ruta.name]} color={color} />
            </View>
            <Text style={[estilos.texto, { color }]}>{titulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    barra: {
      flexDirection: 'row',
      paddingTop: 10,
      paddingHorizontal: espaciado.md,
      borderTopWidth: 1,
      borderTopColor: colores.borde,
      backgroundColor: colores.fondo,
    },
    pestana: {
      flex: 1,
      alignItems: 'center',
      gap: 4,
    },
    pildora: {
      width: 56,
      height: 30,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pildoraActiva: {
      backgroundColor: colores.acentoSuave,
    },
    texto: {
      ...tipografia.pestana,
    },
  });

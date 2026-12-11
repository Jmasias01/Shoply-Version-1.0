import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEstilos, useTema } from '../context/ThemeContext';
import { espaciado, fuentes, tipografia } from '../theme';

const ALTURA_MAXIMA_BARRA = 112;
const ALTURA_MINIMA_CON_GASTO = 14;
const ALTURA_SIN_GASTO = 4;
const MESES_POR_BLOQUE = 4;

function calcularAlturaBarra(total, maximo) {
  if (total <= 0 || maximo <= 0) {
    return ALTURA_SIN_GASTO;
  }
  return Math.max(ALTURA_MINIMA_CON_GASTO, Math.round((total / maximo) * ALTURA_MAXIMA_BARRA));
}

function dividirEnBloques(meses, tamano) {
  const bloques = [];
  for (let i = 0; i < meses.length; i += tamano) {
    bloques.push(meses.slice(i, i + tamano));
  }
  return bloques;
}

export default function GraficaMensual({
  meses,
  mesSeleccionado,
  modoAnual = false,
  bloqueFijo = null,
  alSeleccionarMes,
}) {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const refScroll = useRef(null);
  const refPosicionado = useRef(false);
  const [anchoContenedor, setAnchoContenedor] = useState(0);

  const bloques = useMemo(() => dividirEnBloques(meses, MESES_POR_BLOQUE), [meses]);
  const maximo = useMemo(() => meses.reduce((mayor, mes) => Math.max(mayor, mes.total), 0), [meses]);

  const indiceSeleccionado = useMemo(() => {
    const indice = meses.findIndex((m) => m.clave === mesSeleccionado);
    return indice >= 0 ? indice : Math.max(0, meses.length - 1);
  }, [meses, mesSeleccionado]);

  const bloqueSeleccionado = Math.floor(indiceSeleccionado / MESES_POR_BLOQUE);
  const [bloqueVisible, setBloqueVisible] = useState(bloqueSeleccionado);

  useEffect(() => {
    if (bloqueFijo != null || anchoContenedor <= 0 || !refPosicionado.current) {
      return;
    }
    refScroll.current?.scrollTo({ x: bloqueSeleccionado * anchoContenedor, animated: true });
    setBloqueVisible(bloqueSeleccionado);
  }, [bloqueFijo, anchoContenedor, bloqueSeleccionado]);

  function posicionarAlInicio() {
    if (bloqueFijo != null || refPosicionado.current || anchoContenedor <= 0) {
      return;
    }
    refPosicionado.current = true;
    refScroll.current?.scrollTo({ x: bloqueSeleccionado * anchoContenedor, animated: false });
    setBloqueVisible(bloqueSeleccionado);
  }

  function irABloque(indice) {
    if (anchoContenedor <= 0) {
      return;
    }
    setBloqueVisible(indice);
    refScroll.current?.scrollTo({ x: indice * anchoContenedor, animated: true });
  }

  function alTerminarDeslizar(evento) {
    if (anchoContenedor <= 0) {
      return;
    }
    const desplazamientoX = evento.nativeEvent.contentOffset.x;
    const indice = Math.max(0, Math.min(bloques.length - 1, Math.round(desplazamientoX / anchoContenedor)));
    setBloqueVisible(indice);
  }

  function renderizarBloque(bloque) {
    return bloque.map((mes) => {
      const activo = modoAnual ? mes.total > 0 : mes.clave === mesSeleccionado;
      const seleccionado = !modoAnual && mes.clave === mesSeleccionado;
      const altura = calcularAlturaBarra(mes.total, maximo);
      const colorBarra = activo
        ? colores.acento
        : mes.total > 0
          ? colores.barraInactiva
          : colores.borde;

      return (
        <Pressable
          key={mes.clave}
          onPress={() => alSeleccionarMes?.(mes.clave)}
          accessibilityRole="button"
          accessibilityState={{ selected: seleccionado }}
          accessibilityLabel={mes.nombre}
          style={({ pressed }) => [estilos.columna, pressed && estilos.presionada]}
        >
          <View style={estilos.zonaBarra}>
            <View
              style={[
                estilos.barra,
                {
                  height: altura,
                  backgroundColor: colorBarra,
                  borderRadius: mes.total > 0 ? 10 : 2,
                },
              ]}
            />
          </View>
          <Text
            style={[estilos.etiqueta, seleccionado && estilos.etiquetaActiva]}
            numberOfLines={1}
          >
            {mes.etiqueta}
          </Text>
        </Pressable>
      );
    });
  }

  if (bloqueFijo != null) {
    const indiceFijo = Math.max(0, Math.min(bloques.length - 1, bloqueFijo));
    const bloqueUnico = bloques[indiceFijo] ?? [];
    return <View style={estilos.bloque}>{renderizarBloque(bloqueUnico)}</View>;
  }

  return (
    <View
      style={estilos.contenedor}
      onLayout={(evento) => {
        const ancho = Math.floor(evento.nativeEvent.layout.width);
        if (ancho > 0 && ancho !== anchoContenedor) {
          setAnchoContenedor(ancho);
        }
      }}
    >
      {anchoContenedor > 0 ? (
        <ScrollView
          ref={refScroll}
          horizontal
          pagingEnabled
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: bloqueSeleccionado * anchoContenedor, y: 0 }}
          onContentSizeChange={posicionarAlInicio}
          onMomentumScrollEnd={alTerminarDeslizar}
        >
          {bloques.map((bloque, indiceBloque) => (
            <View key={indiceBloque} style={[estilos.bloque, { width: anchoContenedor }]}>
              {renderizarBloque(bloque)}
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={estilos.marcadorAlto} />
      )}

      {bloques.length > 1 ? (
        <View style={estilos.paginador}>
          {bloques.map((_, indice) => {
            const activo = indice === bloqueVisible;
            return (
              <Pressable
                key={indice}
                onPress={() => irABloque(indice)}
                hitSlop={8}
                accessibilityLabel={`Bloque ${indice + 1} de ${bloques.length}`}
              >
                <View style={[estilos.punto, activo && estilos.puntoActivo]} />
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    contenedor: {
      gap: 14,
    },
    marcadorAlto: {
      height: ALTURA_MAXIMA_BARRA + espaciado.sm + 16,
    },
    bloque: {
      flexDirection: 'row',
      alignItems: 'flex-end',
    },
    columna: {
      flex: 1,
      alignItems: 'center',
      gap: espaciado.sm,
    },
    presionada: {
      opacity: 0.7,
    },
    zonaBarra: {
      height: ALTURA_MAXIMA_BARRA,
      justifyContent: 'flex-end',
      alignItems: 'center',
      width: '100%',
    },
    barra: {
      width: 34,
    },
    etiqueta: {
      ...tipografia.pestana,
      fontFamily: fuentes.medium,
      color: colores.textoSecundario,
    },
    etiquetaActiva: {
      fontFamily: fuentes.bold,
      color: colores.texto,
    },
    paginador: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    punto: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colores.barraInactiva,
    },
    puntoActivo: {
      width: 18,
      backgroundColor: colores.acento,
    },
  });

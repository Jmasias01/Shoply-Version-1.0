import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import DesgloseTiendas from '../../components/DesgloseTiendas';
import EstadoVacio from '../../components/EstadoVacio';
import MensajeError from '../../components/MensajeError';
import ResumenReportes from '../../components/ResumenReportes';
import { useEstilos, useTema } from '../../context/ThemeContext';
import { obtenerComprasFinalizadas } from '../../services/comprasService';
import { formatearMonto, obtenerAnioActual } from '../../utils/formato';
import {
  agruparGastoPorTienda,
  calcularComparacionMesAnterior,
  calcularMetricas,
  construirResumenMensual,
  obtenerMesInicial,
} from '../../utils/reportes';
import { espaciado, fuentes, radios, tipografia } from '../../theme';

const MODOS = [
  { id: 'mes', etiqueta: 'Mes' },
  { id: 'anio', etiqueta: 'Año' },
];

export default function Reportes() {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const anioActual = obtenerAnioActual();
  const [compras, setCompras] = useState([]);
  const [modo, setModo] = useState('mes');
  const [claveMes, setClaveMes] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState(null);

  async function cargarReportes() {
    const { datos, error: errorAlCargar } = await obtenerComprasFinalizadas();
    if (!errorAlCargar) {
      setCompras(datos);
    }
    setError(errorAlCargar);
    setCargando(false);
  }

  async function actualizar() {
    setActualizando(true);
    await cargarReportes();
    setActualizando(false);
  }

  useFocusEffect(
    useCallback(() => {
      cargarReportes();
    }, [])
  );

  const meses = useMemo(() => construirResumenMensual(compras, anioActual), [compras, anioActual]);

  const claveActiva = useMemo(() => {
    if (claveMes && meses.some((m) => m.clave === claveMes)) {
      return claveMes;
    }
    return obtenerMesInicial(meses);
  }, [claveMes, meses]);

  const mesActivo = useMemo(
    () => meses.find((m) => m.clave === claveActiva) ?? meses[meses.length - 1],
    [meses, claveActiva]
  );

  const esAnual = modo === 'anio';

  const metricasAnio = useMemo(() => calcularMetricas(compras), [compras]);
  const mesesConCompras = useMemo(
    () => meses.filter((m) => m.cantidadCompras > 0).length,
    [meses]
  );
  const promedioMensualAnio = useMemo(
    () => (mesesConCompras > 0 ? Math.round((metricasAnio.total / mesesConCompras) * 100) / 100 : 0),
    [metricasAnio.total, mesesConCompras]
  );

  const metricasMes = useMemo(
    () => calcularMetricas(mesActivo?.compras ?? []),
    [mesActivo]
  );

  const comparacion = useMemo(
    () => (esAnual ? null : calcularComparacionMesAnterior(meses, claveActiva)),
    [esAnual, meses, claveActiva]
  );

  const tiendasActivas = useMemo(
    () => agruparGastoPorTienda(esAnual ? compras : mesActivo?.compras ?? []),
    [esAnual, compras, mesActivo]
  );

  function seleccionarMes(clave) {
    setClaveMes(clave);
    if (esAnual) {
      setModo('mes');
    }
  }

  const totalMostrado = esAnual ? metricasAnio.total : metricasMes.total;
  const etiquetaTotal = esAnual
    ? `Total en ${anioActual}`
    : `Gasto de ${(mesActivo?.nombre ?? '').toLowerCase()}`;

  const tarjetasMetricas = esAnual
    ? [
        { etiqueta: 'Compras', valor: String(metricasAnio.cantidadCompras) },
        { etiqueta: 'Por compra', valor: formatearMonto(metricasAnio.promedio) },
        { etiqueta: 'Meses activos', valor: String(mesesConCompras) },
      ]
    : [
        { etiqueta: 'Compras', valor: String(metricasMes.cantidadCompras) },
        { etiqueta: 'Promedio', valor: formatearMonto(metricasMes.promedio) },
        { etiqueta: `Total ${anioActual}`, valor: formatearMonto(metricasAnio.total) },
      ];

  return (
    <SafeAreaView style={estilos.pantalla} edges={['top']}>
      <ScrollView
        contentContainerStyle={estilos.contenido}
        refreshControl={
          <RefreshControl
            refreshing={actualizando}
            onRefresh={actualizar}
            tintColor={colores.acento}
            colors={[colores.acento]}
          />
        }
      >
        <View style={estilos.cabecera}>
          <Text style={estilos.titulo}>Reportes</Text>

          {!cargando && compras.length > 0 ? (
            <View style={estilos.selectorModo} accessibilityRole="tablist">
              {MODOS.map((opcion) => {
                const activo = modo === opcion.id;
                return (
                  <Pressable
                    key={opcion.id}
                    onPress={() => setModo(opcion.id)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: activo }}
                    style={[estilos.opcionModo, activo && estilos.opcionModoActiva]}
                  >
                    <Text style={[estilos.textoModo, activo && estilos.textoModoActivo]}>
                      {opcion.etiqueta}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>

        {error ? <MensajeError mensaje={error} alReintentar={cargarReportes} /> : null}

        {cargando ? <ActivityIndicator color={colores.acento} /> : null}

        {!cargando && !error && compras.length === 0 ? (
          <EstadoVacio
            icono="chart-column"
            titulo="Aún no tienes reportes"
            subtitulo="Cuando finalices tus compras, verás tus gastos aquí."
            style={estilos.vacio}
          />
        ) : null}

        {!cargando && compras.length > 0 ? (
          <>
            <ResumenReportes
              etiquetaTotal={etiquetaTotal}
              totalMostrado={totalMostrado}
              esAnual={esAnual}
              promedioMensualAnio={promedioMensualAnio}
              comparacion={comparacion}
              meses={meses}
              mesSeleccionado={claveActiva}
              alSeleccionarMes={seleccionarMes}
              tarjetasMetricas={tarjetasMetricas}
            />

            <View style={estilos.seccion}>
              <View style={estilos.encabezadoSeccion}>
                <Text style={estilos.tituloSeccion}>Por tienda</Text>
                <Text style={estilos.subtituloSeccion}>
                  {esAnual ? String(anioActual) : mesActivo?.nombre}
                </Text>
              </View>

              {tiendasActivas.length > 0 ? (
                <DesgloseTiendas tiendas={tiendasActivas} />
              ) : (
                <View style={estilos.cajaVacia}>
                  <Text style={estilos.textoVacio}>
                    Sin compras en {(mesActivo?.nombre ?? 'este mes').toLowerCase()}.
                  </Text>
                </View>
              )}
            </View>
          </>
        ) : null}
      </ScrollView>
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
      gap: espaciado.xl,
      paddingTop: espaciado.md,
      paddingBottom: espaciado.xl,
      paddingHorizontal: espaciado.margenLateral,
    },
    cabecera: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: espaciado.md,
    },
    titulo: {
      flex: 1,
      ...tipografia.h1,
      color: colores.texto,
    },
    selectorModo: {
      flexDirection: 'row',
      padding: 3,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colores.borde,
      backgroundColor: colores.superficie,
    },
    opcionModo: {
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 17,
    },
    opcionModoActiva: {
      backgroundColor: colores.fondo,
    },
    textoModo: {
      ...tipografia.pequeno,
      fontFamily: fuentes.medium,
      color: colores.textoSecundario,
    },
    textoModoActivo: {
      fontFamily: fuentes.semibold,
      color: colores.acento,
    },
    vacio: {
      marginTop: 48,
    },
    seccion: {
      gap: 10,
    },
    encabezadoSeccion: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    tituloSeccion: {
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    subtituloSeccion: {
      ...tipografia.pequeno,
      color: colores.textoSecundario,
    },
    cajaVacia: {
      borderRadius: radios.lista,
      backgroundColor: colores.superficie,
    },
    textoVacio: {
      ...tipografia.cuerpo,
      color: colores.textoSecundario,
      textAlign: 'center',
      paddingVertical: espaciado.xl,
      paddingHorizontal: espaciado.lg,
    },
  });

import { useCallback, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import BotonInvertido from '../../components/BotonInvertido';
import Icono from '../../components/Icono';
import ListaCompras from '../../components/ListaCompras';
import MensajeError from '../../components/MensajeError';
import ResumenReportes from '../../components/ResumenReportes';
import SelectorTienda from '../../components/SelectorTienda';
import TarjetaAcento from '../../components/TarjetaAcento';
import TarjetaCompraEnCurso from '../../components/TarjetaCompraEnCurso';
import { useAuth } from '../../context/AuthContext';
import { useEstilos, useTema } from '../../context/ThemeContext';
import { crearCompra, obtenerCompraEnCurso, obtenerComprasFinalizadas } from '../../services/comprasService';
import { formatearMonto, obtenerAnioActual, obtenerMesActual } from '../../utils/formato';
import {
  calcularComparacionMesAnterior,
  calcularMetricas,
  construirResumenMensual,
} from '../../utils/reportes';
import { espaciado, fuentes, opacidadTextoSobreAcento, radios, tipografia } from '../../theme';

const CANTIDAD_ULTIMAS_COMPRAS = 3;
const MESES_POR_BLOQUE = 4;

export default function Inicio({ navigation }) {
  const { nombreUsuario } = useAuth();
  const { esOscuro, colores, alternarTema } = useTema();
  const estilos = useEstilos(crearEstilos);
  const anioActual = obtenerAnioActual();
  const mesActual = obtenerMesActual();
  const bloqueActual = Math.floor(mesActual / MESES_POR_BLOQUE);

  const [compraEnCurso, setCompraEnCurso] = useState(null);
  const [comprasAnio, setComprasAnio] = useState([]);
  const [claveMes, setClaveMes] = useState(null);
  const [error, setError] = useState(null);
  const [actualizando, setActualizando] = useState(false);

  const [selectorVisible, setSelectorVisible] = useState(false);
  const [creando, setCreando] = useState(false);
  const [errorCrear, setErrorCrear] = useState(null);

  async function cargarDatos() {
    const [enCurso, finalizadas] = await Promise.all([
      obtenerCompraEnCurso(),
      obtenerComprasFinalizadas(),
    ]);
    if (!enCurso.error) {
      setCompraEnCurso(enCurso.datos);
    }
    if (!finalizadas.error) {
      setComprasAnio(finalizadas.datos);
    }
    setError(enCurso.error || finalizadas.error);
  }

  async function actualizar() {
    setActualizando(true);
    await cargarDatos();
    setActualizando(false);
  }

  useFocusEffect(
    useCallback(() => {
      cargarDatos();
    }, [])
  );

  function abrirSelector() {
    setErrorCrear(null);
    setSelectorVisible(true);
  }

  async function empezarCompra(tienda, limiteGasto) {
    setCreando(true);
    const { datos, error: errorAlCrear } = await crearCompra(tienda, limiteGasto);
    setCreando(false);
    if (errorAlCrear) {
      setErrorCrear(errorAlCrear);
      cargarDatos();
      return;
    }
    setSelectorVisible(false);
    navigation.navigate('Compra', { id: datos.id });
  }

  const ultimasCompras = useMemo(
    () => comprasAnio.slice(0, CANTIDAD_ULTIMAS_COMPRAS),
    [comprasAnio]
  );

  const meses = useMemo(() => construirResumenMensual(comprasAnio, anioActual), [comprasAnio, anioActual]);

  const clavePorDefecto = meses[mesActual]?.clave ?? meses[meses.length - 1]?.clave;
  const claveActiva = useMemo(() => {
    const inicioBloque = bloqueActual * MESES_POR_BLOQUE;
    const finBloque = inicioBloque + MESES_POR_BLOQUE;
    const mesesBloque = meses.slice(inicioBloque, finBloque);
    if (claveMes && mesesBloque.some((m) => m.clave === claveMes)) {
      return claveMes;
    }
    return clavePorDefecto;
  }, [claveMes, meses, bloqueActual, clavePorDefecto]);

  const mesActivo = useMemo(
    () => meses.find((m) => m.clave === claveActiva) ?? meses[mesActual],
    [meses, claveActiva, mesActual]
  );

  const metricasMes = useMemo(
    () => calcularMetricas(mesActivo?.compras ?? []),
    [mesActivo]
  );
  const metricasAnio = useMemo(() => calcularMetricas(comprasAnio), [comprasAnio]);
  const comparacion = useMemo(
    () => calcularComparacionMesAnterior(meses, claveActiva),
    [meses, claveActiva]
  );

  const tarjetasMetricas = [
    { etiqueta: 'Compras', valor: String(metricasMes.cantidadCompras) },
    { etiqueta: 'Promedio', valor: formatearMonto(metricasMes.promedio) },
    { etiqueta: `Total ${anioActual}`, valor: formatearMonto(metricasAnio.total) },
  ];

  return (
    <SafeAreaView style={estilos.pantalla} edges={['top']}>
      <ScrollView
        contentContainerStyle={estilos.contenido}
        refreshControl={<RefreshControl refreshing={actualizando} onRefresh={actualizar} tintColor={colores.acento} colors={[colores.acento]} />}
      >
        <View style={estilos.saludo}>
          <View style={estilos.textosSaludo}>
            <Text style={estilos.bienvenido}>Bienvenido,</Text>
            <Text style={estilos.nombre} numberOfLines={1}>
              {nombreUsuario}
            </Text>
          </View>
          <Pressable
            onPress={alternarTema}
            accessibilityRole="button"
            accessibilityLabel={esOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            style={({ pressed }) => [estilos.botonTema, pressed && estilos.presionado]}
          >
            <Icono nombre={esOscuro ? 'lightbulb-off' : 'lightbulb'} tamano={22} color={colores.acento} />
          </Pressable>
        </View>

        {compraEnCurso ? (
          <TarjetaCompraEnCurso
            compra={compraEnCurso}
            alContinuar={() => navigation.navigate('Compra', { id: compraEnCurso.id })}
          />
        ) : (
          <TarjetaAcento style={estilos.tarjeta}>
            <View style={estilos.textosTarjeta}>
              <Text style={estilos.tituloTarjeta}>¿Vas de compras hoy?</Text>
              <Text style={estilos.subtituloTarjeta}>Comienza a registrar tus productos ¡Ya!</Text>
            </View>
            <BotonInvertido texto="Iniciar compra" alPresionar={abrirSelector} />
          </TarjetaAcento>
        )}

        <View style={estilos.seccion}>
          <View style={estilos.encabezadoSeccion}>
            <Text style={estilos.tituloSeccion}>Últimas compras</Text>
            <Text style={estilos.verTodo} onPress={() => navigation.navigate('Historial')} suppressHighlighting>
              Ver todo
            </Text>
          </View>

          {error ? <MensajeError mensaje={error} alReintentar={cargarDatos} /> : null}

          {ultimasCompras.length === 0 ? (
            <View style={estilos.cajaVacia}>
              <Text style={estilos.listaVacia}>Aún no tienes compras. ¡Empieza una!</Text>
            </View>
          ) : (
            <ListaCompras
              compras={ultimasCompras}
              style={estilos.lista}
              alPresionarCompra={(compra) => navigation.navigate('Compra', { id: compra.id })}
            />
          )}
        </View>

        {comprasAnio.length > 0 ? (
          <View style={estilos.seccion}>
            <View style={estilos.encabezadoSeccion}>
              <Text style={estilos.tituloSeccion}>Últimos movimientos</Text>
              <Text style={estilos.verTodo} onPress={() => navigation.navigate('Reportes')} suppressHighlighting>
                Ver todo
              </Text>
            </View>

            <ResumenReportes
              etiquetaTotal={`Gasto de ${(mesActivo?.nombre ?? '').toLowerCase()}`}
              totalMostrado={metricasMes.total}
              comparacion={comparacion}
              meses={meses}
              mesSeleccionado={claveActiva}
              bloqueFijo={bloqueActual}
              alSeleccionarMes={setClaveMes}
              tarjetasMetricas={tarjetasMetricas}
            />
          </View>
        ) : null}
      </ScrollView>

      <SelectorTienda
        visible={selectorVisible}
        titulo="¿Dónde comprarás?"
        mostrarLimite
        cargando={creando}
        error={errorCrear}
        alConfirmar={empezarCompra}
        alCerrar={() => setSelectorVisible(false)}
      />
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
      gap: 28,
      paddingTop: espaciado.md,
      paddingBottom: espaciado.xl,
      paddingHorizontal: espaciado.margenLateral,
    },
    saludo: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: espaciado.md,
    },
    textosSaludo: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 6,
    },
    bienvenido: {
      ...tipografia.cuerpo,
      color: colores.texto,
    },
    nombre: {
      ...tipografia.h1,
      color: colores.texto,
      flexShrink: 1,
    },
    botonTema: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colores.acentoSuave,
      alignItems: 'center',
      justifyContent: 'center',
    },
    presionado: {
      opacity: 0.75,
    },
    tarjeta: {
      gap: espaciado.lg,
      paddingTop: 22,
      paddingBottom: espaciado.entreCampos,
      paddingHorizontal: espaciado.entreCampos,
    },
    textosTarjeta: {
      gap: 6,
    },
    tituloTarjeta: {
      ...tipografia.h2,
      color: colores.textoSobreAcento,
    },
    subtituloTarjeta: {
      ...tipografia.cuerpo,
      color: colores.textoSobreAcento,
      opacity: opacidadTextoSobreAcento,
    },
    seccion: {
      gap: 14,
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
    verTodo: {
      ...tipografia.pequeno,
      fontFamily: fuentes.semibold,
      color: colores.acento,
    },
    lista: {
      paddingVertical: espaciado.xs,
    },
    cajaVacia: {
      borderRadius: radios.lista,
      backgroundColor: colores.superficie,
    },
    listaVacia: {
      ...tipografia.cuerpo,
      color: colores.textoSecundario,
      textAlign: 'center',
      paddingVertical: espaciado.xl,
      paddingHorizontal: espaciado.lg,
    },
  });

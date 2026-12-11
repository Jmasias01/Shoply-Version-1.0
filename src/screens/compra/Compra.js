import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import AvisoBreve from '../../components/AvisoBreve';
import BotonAccion from '../../components/BotonAccion';
import BotonAtras from '../../components/BotonAtras';
import DialogoConfirmacion from '../../components/DialogoConfirmacion';
import EstadoVacio from '../../components/EstadoVacio';
import FilaProducto from '../../components/FilaProducto';
import HojaOpciones from '../../components/HojaOpciones';
import Icono from '../../components/Icono';
import MensajeError from '../../components/MensajeError';
import TarjetaAcento from '../../components/TarjetaAcento';
import { useEstilos, useTema } from '../../context/ThemeContext';
import { descartarCompra, finalizarCompra, obtenerCompra } from '../../services/comprasService';
import { borrarProducto } from '../../services/productosService';
import { calcularTotal } from '../../utils/calculos';
import { formatearCantidadProductos, formatearFecha, formatearMonto } from '../../utils/formato';
import { espaciado, medidas, opacidadTextoSobreAcento, radios, sombras, tipografia } from '../../theme';

const ALTO_BARRA_INFERIOR = 81;
const DURACION_AVISO_MS = 2500;

export default function Compra({ navigation, route }) {
  const { id } = route.params;
  const margenes = useSafeAreaInsets();
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);

  const [compra, setCompra] = useState(null);
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState(null);

  const [productoMenu, setProductoMenu] = useState(null);
  const [productoABorrar, setProductoABorrar] = useState(null);
  const [menuCabeceraAbierto, setMenuCabeceraAbierto] = useState(false);

  const [dialogo, setDialogo] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const [aviso, setAviso] = useState(null);
  const refTemporizador = useRef(null);

  async function cargarCompra() {
    const { datos, error: errorAlCargar } = await obtenerCompra(id);
    if (errorAlCargar) {
      setError(errorAlCargar);
      return;
    }
    if (!datos) {
      navigation.goBack();
      return;
    }
    setError(null);
    setCompra(datos);
    setProductos(datos.trip_items);
  }

  useFocusEffect(
    useCallback(() => {
      cargarCompra();
    }, [id])
  );

  useEffect(() => () => clearTimeout(refTemporizador.current), []);

  useEffect(() => {
    if (route.params?.aviso) {
      mostrarAviso(route.params.aviso);
      navigation.setParams({ aviso: undefined, avisoId: undefined });
    }
  }, [route.params?.avisoId]);

  function mostrarAviso(texto) {
    clearTimeout(refTemporizador.current);
    setAviso(texto);
    refTemporizador.current = setTimeout(() => setAviso(null), DURACION_AVISO_MS);
  }

  async function confirmarBorradoProducto() {
    if (!productoABorrar) {
      return;
    }
    const objetivo = productoABorrar;
    setProcesando(true);
    const { error: errorAlBorrar } = await borrarProducto(objetivo.id);
    setProcesando(false);
    setProductoABorrar(null);
    if (errorAlBorrar) {
      mostrarAviso(errorAlBorrar);
      return;
    }
    setProductos((actuales) => actuales.filter((p) => p.id !== objetivo.id));
  }

  function pulsarFinalizar() {
    setDialogo(productos.length > 0 ? 'finalizar' : 'vacia');
  }

  async function ejecutarYVolverAInicio(accion) {
    setProcesando(true);
    const { error: errorAccion } = await accion(id);
    if (errorAccion) {
      setProcesando(false);
      setDialogo(null);
      mostrarAviso(errorAccion);
      return;
    }
    navigation.popTo('Principal', { screen: 'Inicio' });
  }

  const total = calcularTotal(productos);
  const finalizada = compra?.estado === 'finalizado';
  const limiteGasto = Number(compra?.limite_gasto) > 0 ? Number(compra.limite_gasto) : null;
  const excesoLimite = limiteGasto != null && total > limiteGasto ? Math.round((total - limiteGasto) * 100) / 100 : 0;
  const restanteLimite =
    limiteGasto != null && total <= limiteGasto ? Math.round((limiteGasto - total) * 100) / 100 : 0;
  const progresoLimite = limiteGasto != null ? Math.min(1, total / limiteGasto) : 0;
  const altoBarra = ALTO_BARRA_INFERIOR + margenes.bottom;

  function abrirLimite() {
    navigation.navigate('LimiteCompra', {
      idCompra: id,
      limiteActual: limiteGasto,
      totalActual: total,
    });
  }

  if (!compra) {
    return (
      <SafeAreaView style={estilos.pantalla} edges={['top']}>
        <View style={estilos.cabecera}>
          <BotonAtras alPresionar={() => navigation.goBack()} />
        </View>
        <View style={estilos.centrado}>
          {error ? (
            <MensajeError mensaje={error} alReintentar={cargarCompra} />
          ) : (
            <ActivityIndicator size="large" color={colores.acento} />
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilos.pantalla} edges={['top']}>
      <View style={estilos.cabecera}>
        <BotonAtras alPresionar={() => navigation.goBack()} />
        <View style={estilos.tiendaYFecha}>
          <Text style={estilos.tienda} numberOfLines={1}>
            {compra.tienda}
          </Text>
          <Text style={estilos.fecha}>{formatearFecha(compra.fecha)}</Text>
        </View>
        <Pressable
          onPress={() => setMenuCabeceraAbierto(true)}
          accessibilityLabel="Opciones de la compra"
          style={({ pressed }) => [estilos.botonMenu, pressed && estilos.presionado]}
        >
          <Icono nombre="ellipsis" />
        </Pressable>
        {finalizada ? (
          <View style={estilos.estadoFinalizada}>
            <Icono nombre="check" tamano={17} color={colores.textoSecundario} />
            <Text style={estilos.textoFinalizada}>Finalizada</Text>
          </View>
        ) : (
          <Pressable onPress={pulsarFinalizar} style={({ pressed }) => [estilos.botonFinalizar, pressed && estilos.presionado]}>
            <Text style={estilos.textoFinalizar}>Finalizar</Text>
          </Pressable>
        )}
      </View>

      <ScrollView contentContainerStyle={estilos.contenido}>
        <TarjetaAcento variante="compacta" style={estilos.tarjetaTotal}>
          <View style={estilos.filaTotal}>
            <View style={estilos.textosTotal}>
              <Text style={estilos.etiquetaTotal}>Total de la compra</Text>
              <Text style={estilos.montoTotal}>{formatearMonto(total)}</Text>
            </View>
            <View style={estilos.cantidad}>
              <Text style={estilos.textoCantidad}>{formatearCantidadProductos(productos.length)}</Text>
            </View>
          </View>

          {limiteGasto != null ? (
            <Pressable
              onPress={abrirLimite}
              accessibilityLabel="Editar límite de gasto"
              style={({ pressed }) => [estilos.bloqueLimite, pressed && estilos.presionado]}
            >
              <View style={estilos.rielLimite}>
                <View style={[estilos.progresoLimite, { width: `${Math.round(progresoLimite * 100)}%` }]} />
              </View>
              <View style={estilos.filaLimite}>
                <Text style={estilos.textoLimite}>Límite {formatearMonto(limiteGasto)}</Text>
                {excesoLimite > 0 ? (
                  <View style={estilos.pildoraExcedido}>
                    <Icono nombre="triangle-alert" tamano={13} color={colores.acento} />
                    <Text style={estilos.textoExcedido}>+{formatearMonto(excesoLimite)}</Text>
                  </View>
                ) : (
                  <Text style={estilos.textoLimiteFuerte}>
                    {restanteLimite === 0 ? 'Límite alcanzado' : `Quedan ${formatearMonto(restanteLimite)}`}
                  </Text>
                )}
              </View>
            </Pressable>
          ) : null}
        </TarjetaAcento>

        {error ? <MensajeError mensaje={error} alReintentar={cargarCompra} /> : null}

        {productos.length === 0 ? (
          <EstadoVacio
            icono="shopping-bag"
            titulo="Aún no agregas productos"
            subtitulo="Escanea un código de barras, dicta por voz o añádelo manualmente."
            style={estilos.vacia}
          />
        ) : (
          <View style={estilos.seccion}>
            <View style={estilos.encabezadoSeccion}>
              <Text style={estilos.tituloSeccion}>Productos</Text>
              <Text style={estilos.orden}>Lo último, arriba</Text>
            </View>
            <View style={estilos.lista}>
              {productos.map((producto, indice) => (
                <View key={producto.id}>
                  {indice > 0 ? <View style={estilos.divisor} /> : null}
                  <FilaProducto
                    nombre={producto.nombre}
                    cantidad={producto.cantidad}
                    precio={producto.precio_unitario}
                    menuAbierto={productoMenu?.id === producto.id}
                    alAbrirMenu={() => setProductoMenu(producto)}
                  />
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[estilos.barraInferior, { paddingBottom: Math.max(margenes.bottom, 10) }]}>
        <BotonAccion
          texto="Escanear"
          icono="scan-barcode"
          estilo="secundario"
          alPresionar={() =>
            navigation.navigate('Camara', {
              idCompra: id,
              tienda: compra.tienda,
              totalActual: total,
              limiteGasto,
            })
          }
        />
        <Pressable
          onPress={() => navigation.navigate('Voz', { idCompra: id, totalActual: total, limiteGasto })}
          accessibilityRole="button"
          accessibilityLabel="Dictar producto por voz"
          style={({ pressed }) => [estilos.botonVoz, pressed && estilos.presionado]}
        >
          <Icono nombre="mic" tamano={24} color={colores.textoSobreAcento} />
        </Pressable>
        <BotonAccion
          texto="Manual"
          icono="pencil"
          estilo="secundario"
          alPresionar={() =>
            navigation.navigate('FormularioProducto', { idCompra: id, totalActual: total, limiteGasto })
          }
        />
      </View>

      <AvisoBreve mensaje={aviso} distanciaInferior={altoBarra + espaciado.md} />

      <HojaOpciones
        visible={Boolean(productoMenu)}
        titulo={productoMenu?.nombre ?? 'Opciones del producto'}
        alCerrar={() => setProductoMenu(null)}
        opciones={
          productoMenu
            ? [
                {
                  texto: 'Editar',
                  icono: 'pencil',
                  alPresionar: () =>
                    navigation.navigate('FormularioProducto', {
                      idCompra: id,
                      producto: productoMenu,
                      totalActual: total,
                      limiteGasto,
                    }),
                },
                {
                  texto: 'Borrar',
                  icono: 'trash',
                  peligro: true,
                  alPresionar: () => setProductoABorrar(productoMenu),
                },
              ]
            : []
        }
      />

      <HojaOpciones
        visible={menuCabeceraAbierto}
        alCerrar={() => setMenuCabeceraAbierto(false)}
        opciones={[
          {
            texto: 'Cambiar tienda',
            icono: 'store',
            alPresionar: () => navigation.navigate('CambiarTienda', { idCompra: id, tiendaActual: compra.tienda }),
          },
          {
            texto: limiteGasto != null ? 'Modificar límite' : 'Añadir límite',
            icono: 'wallet',
            alPresionar: abrirLimite,
          },
          { texto: 'Eliminar compra', icono: 'trash', peligro: true, alPresionar: () => setDialogo('descartar') },
        ]}
      />

      <DialogoConfirmacion
        visible={dialogo === 'finalizar'}
        icono="check"
        titulo="¿Finalizar compra?"
        mensaje="Podrás editarla después desde el Historial."
        resumen={{ detalle: formatearCantidadProductos(productos.length), monto: formatearMonto(total) }}
        textoCancelar="Volver"
        textoConfirmar="Finalizar"
        cargando={procesando}
        alCancelar={() => setDialogo(null)}
        alConfirmar={() => ejecutarYVolverAInicio(finalizarCompra)}
      />

      <DialogoConfirmacion
        visible={dialogo === 'vacia'}
        tipo="peligro"
        icono="trash"
        titulo="Compra sin productos"
        mensaje="No agregaste productos. ¿Quieres eliminar esta compra?"
        textoCancelar="Volver"
        textoConfirmar="Eliminar"
        cargando={procesando}
        alCancelar={() => setDialogo(null)}
        alConfirmar={() => ejecutarYVolverAInicio(descartarCompra)}
      />

      <DialogoConfirmacion
        visible={dialogo === 'descartar'}
        tipo="peligro"
        icono="trash"
        titulo="¿Eliminar compra?"
        mensaje="Se eliminará esta compra y todos sus productos."
        textoCancelar="Cancelar"
        textoConfirmar="Eliminar"
        cargando={procesando}
        alCancelar={() => setDialogo(null)}
        alConfirmar={() => ejecutarYVolverAInicio(descartarCompra)}
      />

      <DialogoConfirmacion
        visible={Boolean(productoABorrar)}
        tipo="peligro"
        icono="trash"
        titulo="¿Eliminar producto?"
        mensaje="Se eliminará el producto de esta compra."
        textoCancelar="Cancelar"
        textoConfirmar="Eliminar"
        cargando={procesando}
        alCancelar={() => setProductoABorrar(null)}
        alConfirmar={confirmarBorradoProducto}
      />
    </SafeAreaView>
  );
}

const crearEstilos = (colores) => StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colores.fondo,
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    padding: espaciado.margenLateral,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: espaciado.margenLateral,
    paddingVertical: espaciado.sm,
  },
  tiendaYFecha: {
    flex: 1,
  },
  tienda: {
    ...tipografia.cuerpoDestacado,
    color: colores.texto,
  },
  fecha: {
    ...tipografia.pequeno,
    color: colores.textoSecundario,
  },
  botonMenu: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colores.superficie,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonFinalizar: {
    height: 44,
    paddingHorizontal: espaciado.lg,
    borderRadius: 22,
    backgroundColor: colores.acentoSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presionado: {
    opacity: 0.7,
  },
  textoFinalizar: {
    ...tipografia.boton,
    color: colores.acento,
  },
  estadoFinalizada: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: espaciado.md,
    paddingRight: 14,
    borderRadius: 22,
    backgroundColor: colores.superficie,
  },
  textoFinalizada: {
    ...tipografia.pestana,
    color: colores.textoSecundario,
  },
  contenido: {
    flexGrow: 1,
    gap: espaciado.entreCampos,
    paddingTop: espaciado.md,
    paddingBottom: espaciado.lg,
    paddingHorizontal: espaciado.margenLateral,
  },
  tarjetaTotal: {
    gap: 14,
    padding: espaciado.entreCampos,
  },
  filaTotal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textosTotal: {
    gap: 2,
  },
  etiquetaTotal: {
    ...tipografia.pequeno,
    color: colores.textoSobreAcento,
    opacity: opacidadTextoSobreAcento,
  },
  montoTotal: {
    ...tipografia.montoGrande,
    color: colores.textoSobreAcento,
  },
  cantidad: {
    paddingHorizontal: espaciado.md,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colores.etiquetaSobreAcento,
  },
  textoCantidad: {
    ...tipografia.pestana,
    color: colores.textoSobreAcento,
  },
  bloqueLimite: {
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colores.etiquetaSobreAcento,
  },
  rielLimite: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colores.etiquetaSobreAcento,
    overflow: 'hidden',
  },
  progresoLimite: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colores.textoSobreAcento,
  },
  filaLimite: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espaciado.sm,
  },
  textoLimite: {
    ...tipografia.pequeno,
    color: colores.textoSobreAcento,
    opacity: opacidadTextoSobreAcento,
  },
  textoLimiteFuerte: {
    ...tipografia.pestana,
    color: colores.textoSobreAcento,
  },
  pildoraExcedido: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: colores.textoSobreAcento,
  },
  textoExcedido: {
    ...tipografia.pestana,
    color: colores.acento,
  },
  vacia: {
    flex: 1,
    paddingBottom: 40,
  },
  seccion: {
    gap: espaciado.md,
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
  orden: {
    ...tipografia.pequeno,
    color: colores.textoSecundario,
  },
  lista: {
    paddingVertical: 2,
    borderRadius: radios.lista,
    backgroundColor: colores.superficie,
  },
  divisor: {
    height: 1,
    marginHorizontal: espaciado.lg,
    backgroundColor: colores.borde,
  },
  barraInferior: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaciado.md,
    paddingTop: 14,
    paddingHorizontal: espaciado.margenLateral,
    borderTopWidth: 1,
    borderTopColor: colores.borde,
    backgroundColor: colores.fondo,
  },
  botonVoz: {
    width: medidas.alturaBoton,
    height: medidas.alturaBoton,
    borderRadius: medidas.alturaBoton / 2,
    backgroundColor: colores.acento,
    alignItems: 'center',
    justifyContent: 'center',
    ...sombras.acentoSutil,
  },
});

import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BotonPrimario from '../../components/BotonPrimario';
import CampoTexto from '../../components/CampoTexto';
import DialogoConfirmacion from '../../components/DialogoConfirmacion';
import FondoDesenfocado from '../../components/FondoDesenfocado';
import Icono from '../../components/Icono';
import SelectorCantidad from '../../components/SelectorCantidad';
import { useEstilos, useTema } from '../../context/ThemeContext';
import { agregarProducto, editarProducto } from '../../services/productosService';
import { calcularSubtotal, evaluarLimiteGasto } from '../../utils/calculos';
import { formatearMonto } from '../../utils/formato';
import { LIMITES, convertirPrecio, esProductoValido, validarPrecio } from '../../utils/validaciones';
import { espaciado, radios, sombras, tipografia } from '../../theme';

const ERROR_AL_GUARDAR = 'No se pudo guardar · revisa tu conexión';

function estadoInicial(escaneo, dato) {
  if (!escaneo) {
    return 'normal';
  }
  return dato == null ? 'error' : 'ia';
}

function mensajeDeEscaneo({ estadoNombre, estadoPrecio, escaneo }) {
  const esVoz = escaneo?.fuente === 'voz';
  const esCodigoBarras = escaneo?.fuente === 'codigo_barras';

  const faltaNombre = estadoNombre === 'error';
  const faltaPrecio = estadoPrecio === 'error';
  if (faltaNombre && faltaPrecio) {
    return {
      texto: esVoz
        ? 'No se entendió el audio. Ingrésalo a mano.'
        : 'No se pudo leer el producto. Ingrésalo a mano.',
      tipo: 'error',
    };
  }
  if (faltaPrecio) {
    return {
      texto: esVoz ? 'No se entendió el precio. Ingrésalo.' : 'No se pudo leer el precio. Ingrésalo.',
      tipo: 'error',
    };
  }
  if (faltaNombre) {
    return {
      texto: esVoz ? 'No se entendió el nombre. Ingrésalo.' : 'No se pudo leer el nombre. Ingrésalo.',
      tipo: 'error',
    };
  }
  if (estadoNombre === 'ia' && estadoPrecio === 'ia') {
    if (esCodigoBarras) {
      return {
        texto: escaneo.esPrecioTienda && escaneo.tienda
          ? `Precio de ${escaneo.tienda} · código escaneado`
          : 'Código escaneado · puedes ajustar el precio',
        tipo: 'barras',
      };
    }
    return { texto: 'Leído con IA', tipo: 'ia' };
  }
  return null;
}

function elegirMensaje({ errorGuardado, nombre, modoEditar, valido, estadoNombre, estadoPrecio, escaneo }) {
  if (errorGuardado) {
    return { texto: errorGuardado, tipo: 'error' };
  }
  if (nombre.length >= LIMITES.nombreMaximo) {
    return { texto: 'Máximo 60 caracteres', tipo: 'normal' };
  }
  if (modoEditar) {
    return null;
  }
  const deEscaneo = mensajeDeEscaneo({ estadoNombre, estadoPrecio, escaneo });
  if (deEscaneo) {
    return deEscaneo;
  }
  return {
    texto: valido ? 'Todo listo para añadir' : 'Completa nombre y precio para continuar',
    tipo: 'normal',
  };
}

const ICONO_MENSAJE = { error: 'alert-circle', ia: 'sparkles', barras: 'scan-barcode' };

function obtenerColorMensaje(tipo, colores) {
  if (tipo === 'error') {
    return colores.error;
  }
  if (tipo === 'ia' || tipo === 'barras') {
    return colores.acento;
  }
  return colores.textoSecundario;
}

export default function FormularioProducto({ navigation, route }) {
  const { idCompra, producto, escaneo, totalActual = 0, limiteGasto = null } = route.params;
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const modoEditar = Boolean(producto);
  const esCodigoBarras = escaneo?.fuente === 'codigo_barras';
  const origen = esCodigoBarras ? 'etiqueta' : 'manual';
  const margenes = useSafeAreaInsets();

  const nombreInicial = producto?.nombre ?? escaneo?.nombre ?? '';
  const precioInicial = producto?.precio_unitario ?? escaneo?.precio;
  const [nombre, setNombre] = useState(nombreInicial);
  const [precio, setPrecio] = useState(precioInicial != null ? Number(precioInicial).toFixed(2) : '');
  const [estadoNombre, setEstadoNombre] = useState(estadoInicial(escaneo, escaneo?.nombre));
  const [estadoPrecio, setEstadoPrecio] = useState(estadoInicial(escaneo, escaneo?.precio));
  const [cantidad, setCantidad] = useState(producto?.cantidad ?? escaneo?.cantidad ?? 1);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState(null);
  const [avisoLimite, setAvisoLimite] = useState(null);
  const [tecladoVisible, setTecladoVisible] = useState(false);
  const refPrecio = useRef(null);

  useEffect(() => {
    const eventoMostrar = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const eventoOcultar = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const alMostrar = Keyboard.addListener(eventoMostrar, () => setTecladoVisible(true));
    const alOcultar = Keyboard.addListener(eventoOcultar, () => setTecladoVisible(false));
    return () => {
      alMostrar.remove();
      alOcultar.remove();
    };
  }, []);

  const valido = esProductoValido({ nombre, precio, cantidad });
  const precioValido = validarPrecio(precio);
  const subtotal = precioValido ? calcularSubtotal(convertirPrecio(precio), cantidad) : 0;
  const subtotalAnterior = modoEditar ? calcularSubtotal(producto.precio_unitario, producto.cantidad) : 0;
  const mensaje = elegirMensaje({ errorGuardado, nombre, modoEditar, valido, estadoNombre, estadoPrecio, escaneo });

  function alCambiar(setValor, setEstado) {
    return (valor) => {
      setValor(valor);
      setErrorGuardado(null);
      setEstado?.('normal');
    };
  }

  async function guardar() {
    setGuardando(true);
    const datos = { nombre, precio, cantidad };
    const { datos: resultado, error } = modoEditar
      ? await editarProducto(idCompra, producto.id, datos)
      : await agregarProducto(idCompra, datos, origen);
    setGuardando(false);

    if (error) {
      setAvisoLimite(null);
      setErrorGuardado(ERROR_AL_GUARDAR);
      return;
    }

    if (resultado?.combinado) {
      navigation.popTo('Compra', {
        id: idCompra,
        aviso: `Cantidad actualizada a ${resultado.cantidadFinal}`,
        avisoId: Date.now(),
      });
      return;
    }

    navigation.goBack();
  }

  function intentarGuardar() {
    const evaluacion = evaluarLimiteGasto({
      limiteGasto,
      totalActual,
      subtotalAnterior,
      subtotalNuevo: subtotal,
    });

    if (evaluacion.excede) {
      Keyboard.dismiss();
      setAvisoLimite(evaluacion);
      return;
    }

    guardar();
  }

  const cerrar = () => navigation.goBack();

  const rellenoInferior = tecladoVisible
    ? espaciado.lg
    : Math.max(margenes.bottom, espaciado.lg) + espaciado.lg;

  return (
    <FondoDesenfocado enModal={false} posicion="abajo" alCerrar={cerrar}>
      <View style={estilos.hoja}>
        <View style={estilos.asa} />

        <View style={estilos.encabezado}>
          <Text style={estilos.titulo}>{modoEditar ? 'Editar producto' : 'Añadir producto'}</Text>
          <Pressable onPress={cerrar} hitSlop={8} accessibilityLabel="Cerrar" style={estilos.botonCerrar}>
            <Icono nombre="x" tamano={18} />
          </Pressable>
        </View>

        <ScrollView
          style={estilos.scroll}
          contentContainerStyle={[estilos.cuerpo, { paddingBottom: rellenoInferior }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={estilos.campos}>
            <CampoTexto
              etiqueta="Nombre del producto"
              placeholder="Ej. Leche Gloria 400 g"
              icono="tag"
              valor={nombre}
              alCambiar={alCambiar(setNombre, setEstadoNombre)}
              estado={estadoNombre}
              maxLength={LIMITES.nombreMaximo}
              autoCapitalize="sentences"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => refPrecio.current?.focus()}
            />
            <CampoTexto
              refInput={refPrecio}
              etiqueta="Precio unitario (S/)"
              placeholder="0.00"
              icono="banknote"
              valor={precio}
              alCambiar={alCambiar(setPrecio, setEstadoPrecio)}
              estado={estadoPrecio}
              maxLength={LIMITES.precioCaracteres}
              keyboardType="decimal-pad"
              returnKeyType="done"
            />

            <View style={estilos.bloqueCantidad}>
              <Text style={estilos.etiqueta}>Cantidad</Text>
              <View style={estilos.filaCantidad}>
                <SelectorCantidad valor={cantidad} alCambiar={alCambiar(setCantidad)} />
                <View style={estilos.subtotal}>
                  <Text style={estilos.textoSubtotal}>Subtotal</Text>
                  <Text style={[estilos.montoSubtotal, !precioValido && estilos.montoVacio]}>
                    {formatearMonto(subtotal)}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <BotonPrimario
            texto={modoEditar ? 'Guardar' : 'Añadir'}
            alPresionar={intentarGuardar}
            deshabilitado={!valido}
            cargando={guardando}
            sombra={sombras.acentoSutil}
            style={estilos.botonGuardar}
          />

          {mensaje ? (
            <View style={estilos.filaMensaje}>
              {ICONO_MENSAJE[mensaje.tipo] ? (
                <Icono nombre={ICONO_MENSAJE[mensaje.tipo]} tamano={16} color={obtenerColorMensaje(mensaje.tipo, colores)} />
              ) : null}
              <Text style={[estilos.mensaje, { color: obtenerColorMensaje(mensaje.tipo, colores) }]} numberOfLines={1}>
                {mensaje.texto}
              </Text>
            </View>
          ) : null}
        </ScrollView>
      </View>

      <DialogoConfirmacion
        visible={Boolean(avisoLimite)}
        tipo="peligro"
        icono="triangle-alert"
        titulo="Superarás tu límite"
        mensaje={
          avisoLimite
            ? `Con este producto excederás tu límite de ${formatearMonto(limiteGasto)} por ${formatearMonto(avisoLimite.exceso)}. ¿Deseas ignorarlo y continuar?`
            : ''
        }
        resumen={avisoLimite ? { detalle: 'Nuevo total', monto: formatearMonto(avisoLimite.nuevoTotal) } : null}
        textoCancelar="Volver"
        textoConfirmar={modoEditar ? 'Guardar igual' : 'Agregar igual'}
        cargando={guardando}
        alCancelar={() => setAvisoLimite(null)}
        alConfirmar={guardar}
      />
    </FondoDesenfocado>
  );
}

const crearEstilos = (colores) => StyleSheet.create({
  hoja: {
    maxHeight: '100%',
    paddingTop: espaciado.md,
    borderTopLeftRadius: radios.dialogo,
    borderTopRightRadius: radios.dialogo,
    backgroundColor: colores.fondo,
    ...sombras.hoja,
  },
  asa: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    marginBottom: espaciado.entreCampos,
    borderRadius: 3,
    backgroundColor: colores.borde,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaciado.md,
    paddingHorizontal: espaciado.margenLateral,
    paddingBottom: espaciado.entreCampos,
  },
  scroll: {
    flexGrow: 0,
  },
  cuerpo: {
    gap: espaciado.entreCampos,
    paddingHorizontal: espaciado.margenLateral,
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
  campos: {
    gap: 18,
  },
  bloqueCantidad: {
    gap: espaciado.sm,
  },
  etiqueta: {
    ...tipografia.etiqueta,
    color: colores.texto,
  },
  filaCantidad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subtotal: {
    alignItems: 'flex-end',
  },
  textoSubtotal: {
    ...tipografia.pequeno,
    color: colores.textoSecundario,
  },
  montoSubtotal: {
    ...tipografia.h2,
    color: colores.texto,
  },
  montoVacio: {
    color: colores.placeholder,
  },
  botonGuardar: {
    alignSelf: 'center',
    minWidth: 176,
    paddingHorizontal: 36,
  },
  filaMensaje: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  mensaje: {
    ...tipografia.pequeno,
    flexShrink: 1,
  },
});

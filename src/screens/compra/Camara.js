import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { CameraView, useCameraPermissions } from 'expo-camera';
import BotonPrimario from '../../components/BotonPrimario';
import Icono from '../../components/Icono';
import { useEstilos, useTema } from '../../context/ThemeContext';
import { buscarProductoPorCodigo } from '../../services/catalogoService';
import { espaciado, sombras, tipografia } from '../../theme';

const ALTO_MARCO = 180;
const MARGEN_MARCO = 38;
const DURACION_AVISO_MS = 2000;
const TIPOS_CODIGO_BARRAS = ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'itf14'];

export default function Camara({ navigation, route }) {
  const { idCompra, tienda, totalActual, limiteGasto } = route.params;
  const margenes = useSafeAreaInsets();
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const { width: anchoPantalla, height: altoPantalla } = useWindowDimensions();
  const [vista, setVista] = useState(null);

  const [permiso, pedirPermiso] = useCameraPermissions();
  const refBloqueado = useRef(false);
  const refMontado = useRef(true);
  const refTemporizador = useRef(null);
  const [linterna, setLinterna] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [codigoActual, setCodigoActual] = useState(null);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    refMontado.current = true;
    return () => {
      refMontado.current = false;
      clearTimeout(refTemporizador.current);
    };
  }, []);

  const tamanoVista = vista ?? { ancho: anchoPantalla, alto: altoPantalla };
  const marco = {
    x: MARGEN_MARCO,
    y: tamanoVista.alto * 0.36,
    ancho: tamanoVista.ancho - MARGEN_MARCO * 2,
    alto: ALTO_MARCO,
  };

  const pausado = buscando || Boolean(aviso);
  const colorEsquinas = buscando || aviso ? colores.acento : colores.textoSobreAcento;

  function mostrarAvisoTemporal(mensaje) {
    clearTimeout(refTemporizador.current);
    setAviso(mensaje);
    refTemporizador.current = setTimeout(() => {
      if (!refMontado.current) {
        return;
      }
      setAviso(null);
      setCodigoActual(null);
      refBloqueado.current = false;
    }, DURACION_AVISO_MS);
  }

  async function manejarCodigoEscaneado(resultado) {
    if (refBloqueado.current) {
      return;
    }
    const codigo = String(resultado?.data || '').trim();
    if (!codigo) {
      return;
    }

    refBloqueado.current = true;
    setCodigoActual(codigo);
    setAviso(null);
    setBuscando(true);

    const { datos, error } = await buscarProductoPorCodigo(codigo, tienda);

    if (!refMontado.current) {
      return;
    }

    if (error) {
      setBuscando(false);
      mostrarAvisoTemporal(error);
      return;
    }

    if (!datos) {
      setBuscando(false);
      mostrarAvisoTemporal('Producto no reconocido');
      return;
    }

    navigation.replace('FormularioProducto', {
      idCompra,
      totalActual,
      limiteGasto,
      escaneo: {
        nombre: datos.nombre,
        precio: datos.precio,
        codigoBarras: datos.codigoBarras,
        esPrecioTienda: datos.esPrecioTienda,
        tienda,
        fuente: 'codigo_barras',
      },
    });
  }

  if (!permiso) {
    return <View style={estilos.pantalla} />;
  }

  if (!permiso.granted) {
    return (
      <View style={[estilos.pantalla, estilos.sinPermiso, { paddingTop: margenes.top + espaciado.xl }]}>
        <StatusBar style="light" />
        <Icono nombre="scan-barcode" tamano={40} color={colores.textoSobreAcento} />
        <Text style={estilos.tituloPermiso}>Permite el uso de la cámara</Text>
        <Text style={estilos.textoPermiso}>Shoply la usa para escanear los códigos de barras de los productos.</Text>
        <View style={estilos.botonesPermiso}>
          <BotonPrimario
            texto={permiso.canAskAgain ? 'Permitir cámara' : 'Abrir Ajustes'}
            alPresionar={permiso.canAskAgain ? pedirPermiso : () => Linking.openSettings()}
          />
          <Text style={estilos.enlacePermiso} onPress={() => navigation.goBack()}>
            Cerrar
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View
      style={estilos.pantalla}
      onLayout={(evento) => {
        const { width, height } = evento.nativeEvent.layout;
        setVista({ ancho: width, alto: height });
      }}
    >
      <StatusBar style="light" />

      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={linterna}
        barcodeScannerSettings={{ barcodeTypes: TIPOS_CODIGO_BARRAS }}
        onBarcodeScanned={pausado ? undefined : manejarCodigoEscaneado}
      />

      <View style={[estilos.velo, { top: 0, left: 0, right: 0, height: marco.y }]} />
      <View style={[estilos.velo, { top: marco.y + marco.alto, left: 0, right: 0, bottom: 0 }]} />
      <View style={[estilos.velo, { top: marco.y, left: 0, width: MARGEN_MARCO, height: ALTO_MARCO }]} />
      <View style={[estilos.velo, { top: marco.y, right: 0, width: MARGEN_MARCO, height: ALTO_MARCO }]} />

      <View style={[estilos.marco, { top: marco.y, left: marco.x, width: marco.ancho }]} pointerEvents="none">
        <View style={[estilos.esquina, estilos.esquinaSupIzq, { borderColor: colorEsquinas }]} />
        <View style={[estilos.esquina, estilos.esquinaSupDer, { borderColor: colorEsquinas }]} />
        <View style={[estilos.esquina, estilos.esquinaInfIzq, { borderColor: colorEsquinas }]} />
        <View style={[estilos.esquina, estilos.esquinaInfDer, { borderColor: colorEsquinas }]} />
        {!pausado ? <View style={estilos.lineaEscaneo} /> : null}
      </View>

      <View style={[estilos.controlesSuperiores, { top: margenes.top + espaciado.sm }]}>
        <Pressable onPress={() => navigation.goBack()} accessibilityLabel="Cerrar" style={estilos.botonRedondo}>
          <Icono nombre="x" color={colores.textoSobreAcento} />
        </Pressable>
        <Text style={estilos.titulo}>Código de barras</Text>
        <Pressable
          onPress={() => setLinterna(!linterna)}
          accessibilityLabel={linterna ? 'Apagar linterna' : 'Encender linterna'}
          style={[estilos.botonRedondo, linterna && estilos.botonActivo]}
        >
          <Icono nombre="zap" color={linterna ? colores.texto : colores.textoSobreAcento} />
        </Pressable>
      </View>

      <View style={[estilos.zonaMensaje, { top: marco.y + marco.alto + espaciado.xl }]}>
        {buscando ? (
          <View style={estilos.tarjetaEstado}>
            <View style={estilos.circuloCarga}>
              <ActivityIndicator color={colores.acento} />
            </View>
            <View style={estilos.textosEstado}>
              <Text style={estilos.tituloEstado}>Buscando producto…</Text>
              <Text style={estilos.subtituloEstado}>{codigoActual}</Text>
            </View>
          </View>
        ) : aviso ? (
          <View style={[estilos.indicacion, estilos.indicacionAviso]}>
            <Icono nombre="alert-circle" tamano={16} color={colores.textoSobreAcento} />
            <Text style={estilos.textoIndicacion}>{aviso}</Text>
          </View>
        ) : (
          <View style={estilos.indicacion}>
            <Icono nombre="scan-barcode" tamano={16} color={colores.textoSobreAcento} />
            <Text style={estilos.textoIndicacion}>Apunta al código de barras del producto</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const LARGO_ESQUINA = 30;
const GROSOR_ESQUINA = 3;

const crearEstilos = (colores) => StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colores.fondoCamara,
  },
  sinPermiso: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaciado.md,
    paddingHorizontal: espaciado.margenLateral,
  },
  tituloPermiso: {
    ...tipografia.h2,
    color: colores.textoSobreAcento,
    textAlign: 'center',
  },
  textoPermiso: {
    ...tipografia.cuerpo,
    color: colores.placeholder,
    textAlign: 'center',
  },
  botonesPermiso: {
    alignSelf: 'stretch',
    gap: espaciado.lg,
    marginTop: espaciado.xl,
  },
  enlacePermiso: {
    ...tipografia.boton,
    color: colores.textoSobreAcento,
    textAlign: 'center',
  },
  velo: {
    position: 'absolute',
    backgroundColor: colores.veloCamara,
  },
  marco: {
    position: 'absolute',
    height: ALTO_MARCO,
    justifyContent: 'center',
  },
  lineaEscaneo: {
    height: 2,
    marginHorizontal: 18,
    borderRadius: 1,
    backgroundColor: colores.acento,
    opacity: 0.85,
  },
  esquina: {
    position: 'absolute',
    width: LARGO_ESQUINA,
    height: LARGO_ESQUINA,
  },
  esquinaSupIzq: { top: 0, left: 0, borderTopWidth: GROSOR_ESQUINA, borderLeftWidth: GROSOR_ESQUINA, borderTopLeftRadius: 14 },
  esquinaSupDer: { top: 0, right: 0, borderTopWidth: GROSOR_ESQUINA, borderRightWidth: GROSOR_ESQUINA, borderTopRightRadius: 14 },
  esquinaInfIzq: { bottom: 0, left: 0, borderBottomWidth: GROSOR_ESQUINA, borderLeftWidth: GROSOR_ESQUINA, borderBottomLeftRadius: 14 },
  esquinaInfDer: { bottom: 0, right: 0, borderBottomWidth: GROSOR_ESQUINA, borderRightWidth: GROSOR_ESQUINA, borderBottomRightRadius: 14 },
  controlesSuperiores: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: espaciado.margenLateral,
  },
  botonRedondo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colores.botonSobreCamara,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonActivo: {
    backgroundColor: colores.textoSobreAcento,
  },
  titulo: {
    ...tipografia.cuerpoDestacado,
    color: colores.textoSobreAcento,
  },
  zonaMensaje: {
    position: 'absolute',
    left: espaciado.margenLateral,
    right: espaciado.margenLateral,
    alignItems: 'center',
  },
  indicacion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colores.indicacionCamara,
  },
  indicacionAviso: {
    backgroundColor: colores.acento,
  },
  textoIndicacion: {
    ...tipografia.pequeno,
    color: colores.textoSobreAcento,
    flexShrink: 1,
  },
  tarjetaEstado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaciado.md,
    paddingLeft: 18,
    paddingRight: 22,
    paddingVertical: 14,
    borderRadius: 20,
    backgroundColor: colores.fondo,
    ...sombras.neutra,
  },
  circuloCarga: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colores.acentoSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textosEstado: {
    flex: 1,
    gap: 2,
  },
  tituloEstado: {
    ...tipografia.cuerpoDestacado,
    color: colores.texto,
  },
  subtituloEstado: {
    ...tipografia.pequeno,
    color: colores.textoSecundario,
  },
});

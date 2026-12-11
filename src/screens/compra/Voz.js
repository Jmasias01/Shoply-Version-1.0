import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  RecordingPresets,
  getRecordingPermissionsAsync,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import BotonPrimario from '../../components/BotonPrimario';
import FondoDesenfocado from '../../components/FondoDesenfocado';
import Icono from '../../components/Icono';
import { useEstilos, useTema } from '../../context/ThemeContext';
import { leerArchivoComoBase64, leerVoz } from '../../services/vozService';
import { espaciado, fuentes, radios, sombras, tipografia } from '../../theme';

const DURACION_MINIMA_MS = 400;
const DURACION_MAXIMA_MS = 15000;
const NO_ES_PRODUCTO = 'No se escuchó un producto. Inténtalo de nuevo.';
const AUDIO_MUY_CORTO = 'El audio fue muy corto. Habla un poco más e inténtalo de nuevo.';

const OPCIONES_VOZ = {
  ...RecordingPresets.HIGH_QUALITY,
  numberOfChannels: 1,
  bitRate: 64000,
};

function formatearDuracion(milisegundos) {
  const segundos = Math.max(0, Math.floor((milisegundos || 0) / 1000));
  const min = Math.floor(segundos / 60);
  const seg = String(segundos % 60).padStart(2, '0');
  return `${min}:${seg}`;
}

export default function Voz({ navigation, route }) {
  const { idCompra, totalActual, limiteGasto } = route.params;
  const margenes = useSafeAreaInsets();
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);

  const grabador = useAudioRecorder(OPCIONES_VOZ);
  const estadoGrabador = useAudioRecorderState(grabador, 200);

  const [permiso, setPermiso] = useState(null);
  const [leyendo, setLeyendo] = useState(false);
  const [error, setError] = useState(null);

  const refMontado = useRef(true);
  const refDeteniendo = useRef(false);
  const refInicioMs = useRef(0);
  const pulso = useRef(new Animated.Value(0)).current;

  async function iniciarGrabacion() {
    setError(null);
    refDeteniendo.current = false;
    try {
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      await grabador.prepareToRecordAsync();
      refInicioMs.current = Date.now();
      grabador.record();
    } catch {
      if (refMontado.current) {
        setError('No se pudo iniciar el micrófono. Inténtalo de nuevo.');
      }
    }
  }

  async function solicitarPermisoYGrabar() {
    const resultado = await requestRecordingPermissionsAsync();
    if (!refMontado.current) {
      return;
    }
    setPermiso(resultado);
    if (resultado.granted) {
      await iniciarGrabacion();
    }
  }

  useEffect(() => {
    refMontado.current = true;
    (async () => {
      const actual = await getRecordingPermissionsAsync();
      if (!refMontado.current) {
        return;
      }
      if (actual.granted) {
        setPermiso(actual);
        await iniciarGrabacion();
        return;
      }
      if (actual.canAskAgain) {
        await solicitarPermisoYGrabar();
      } else {
        setPermiso(actual);
      }
    })();

    return () => {
      refMontado.current = false;
      if (grabador.isRecording) {
        grabador.stop().catch(() => {});
      }
      setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (!estadoGrabador.isRecording) {
      pulso.setValue(0);
      return;
    }

    const animacion = Animated.loop(
      Animated.sequence([
        Animated.timing(pulso, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(pulso, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    );
    animacion.start();
    return () => animacion.stop();
  }, [estadoGrabador.isRecording, pulso]);

  useEffect(() => {
    if (estadoGrabador.isRecording && estadoGrabador.durationMillis >= DURACION_MAXIMA_MS) {
      detenerYProcesar();
    }
  }, [estadoGrabador.isRecording, estadoGrabador.durationMillis]);

  async function detenerYProcesar() {
    if (refDeteniendo.current || leyendo || !estadoGrabador.isRecording) {
      return;
    }
    refDeteniendo.current = true;

    const duracion = Math.max(estadoGrabador.durationMillis, Date.now() - refInicioMs.current);
    try {
      await grabador.stop();
      await setAudioModeAsync({ allowsRecording: false });
    } catch {
      refDeteniendo.current = false;
      if (refMontado.current) {
        setError('No se pudo detener la grabación. Inténtalo de nuevo.');
      }
      return;
    }

    if (!refMontado.current) {
      return;
    }

    if (duracion < DURACION_MINIMA_MS || !grabador.uri) {
      refDeteniendo.current = false;
      setError(AUDIO_MUY_CORTO);
      return;
    }

    setLeyendo(true);
    setError(null);

    try {
      const audioBase64 = await leerArchivoComoBase64(grabador.uri);
      const { datos, error: errorLectura } = await leerVoz(audioBase64, 'audio/m4a');

      if (!refMontado.current) {
        return;
      }

      if (errorLectura) {
        setError(errorLectura);
        setLeyendo(false);
        refDeteniendo.current = false;
        return;
      }

      if (!datos.esProducto) {
        setError(NO_ES_PRODUCTO);
        setLeyendo(false);
        refDeteniendo.current = false;
        return;
      }

      navigation.replace('FormularioProducto', {
        idCompra,
        totalActual,
        limiteGasto,
        escaneo: {
          nombre: datos.nombre,
          precio: datos.precio,
          cantidad: datos.cantidad,
          fuente: 'voz',
        },
      });
    } catch {
      if (refMontado.current) {
        setError('No se pudo procesar el audio. Inténtalo de nuevo.');
        setLeyendo(false);
        refDeteniendo.current = false;
      }
    }
  }

  async function cerrar() {
    if (leyendo) {
      return;
    }
    refDeteniendo.current = true;
    if (grabador.isRecording) {
      await grabador.stop().catch(() => {});
    }
    await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    navigation.goBack();
  }

  const escalaHalo = pulso.interpolate({ inputRange: [0, 1], outputRange: [1, 1.32] });
  const opacidadHalo = pulso.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0.08] });
  const rellenoInferior = Math.max(margenes.bottom, espaciado.lg) + espaciado.lg;

  return (
    <FondoDesenfocado enModal={false} posicion="abajo" alCerrar={cerrar}>
      <View style={[estilos.hoja, { paddingBottom: rellenoInferior }]}>
        <View style={estilos.asa} />

        <View style={estilos.encabezado}>
          <Text style={estilos.titulo}>Dictar producto</Text>
          <Pressable
            onPress={cerrar}
            disabled={leyendo}
            hitSlop={8}
            accessibilityLabel="Cerrar"
            style={[estilos.botonCerrar, leyendo && estilos.atenuado]}
          >
            <Icono nombre="x" tamano={18} />
          </Pressable>
        </View>

        {permiso && !permiso.granted ? (
          <View style={estilos.cuerpoCentro}>
            <View style={estilos.circuloSuave}>
              <Icono nombre="mic" tamano={30} color={colores.acento} />
            </View>
            <View style={estilos.textosCentro}>
              <Text style={estilos.estadoTitulo}>Permite el uso del micrófono</Text>
              <Text style={estilos.estadoSubtitulo}>
                Shoply lo usa solo para dictar el nombre, precio y cantidad de tus productos.
              </Text>
            </View>
            <View style={estilos.accionesPermiso}>
              <BotonPrimario
                texto={permiso.canAskAgain ? 'Permitir micrófono' : 'Abrir Ajustes'}
                alPresionar={permiso.canAskAgain ? solicitarPermisoYGrabar : () => Linking.openSettings()}
              />
            </View>
          </View>
        ) : leyendo ? (
          <View style={estilos.cuerpoCentro}>
            <View style={estilos.circuloSuave}>
              <ActivityIndicator size="large" color={colores.acento} />
            </View>
            <View style={estilos.textosCentro}>
              <Text style={estilos.estadoTitulo}>Interpretando audio…</Text>
              <Text style={estilos.estadoSubtitulo}>Esto toma unos segundos</Text>
            </View>
          </View>
        ) : (
          <View style={estilos.cuerpoCentro}>
            <View style={estilos.zonaMicrofono}>
              {estadoGrabador.isRecording ? (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    estilos.halo,
                    { transform: [{ scale: escalaHalo }], opacity: opacidadHalo },
                  ]}
                />
              ) : null}

              <Pressable
                onPress={estadoGrabador.isRecording ? detenerYProcesar : iniciarGrabacion}
                accessibilityRole="button"
                accessibilityLabel={estadoGrabador.isRecording ? 'Detener grabación' : 'Empezar a grabar'}
                style={({ pressed }) => [estilos.botonMicrofono, pressed && estilos.presionado]}
              >
                <Icono
                  nombre={estadoGrabador.isRecording ? 'square' : 'mic'}
                  tamano={estadoGrabador.isRecording ? 24 : 30}
                  color={colores.textoSobreAcento}
                />
              </Pressable>
            </View>

            <View style={estilos.textosCentro}>
              <Text style={estilos.estadoTitulo}>
                {estadoGrabador.isRecording
                  ? `Escuchando · ${formatearDuracion(estadoGrabador.durationMillis)}`
                  : 'Toca el micrófono para dictar'}
              </Text>
              <Text style={estilos.estadoSubtitulo}>
                {estadoGrabador.isRecording
                  ? 'Toca el botón rojo cuando termines'
                  : 'Ej. «Dos leches Gloria a cuatro cincuenta»'}
              </Text>
            </View>

            {error ? (
              <View style={estilos.cajaError}>
                <Icono nombre="alert-circle" tamano={16} color={colores.error} />
                <Text style={estilos.textoError}>{error}</Text>
              </View>
            ) : (
              <View style={estilos.pildoraEjemplo}>
                <Icono nombre="sparkles" tamano={15} color={colores.acento} />
                <Text style={estilos.textoEjemplo}>
                  Di producto, precio y cantidad
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </FondoDesenfocado>
  );
}

const crearEstilos = (colores) => StyleSheet.create({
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
  atenuado: {
    opacity: 0.4,
  },
  cuerpoCentro: {
    alignItems: 'center',
    gap: espaciado.lg,
    paddingTop: espaciado.sm,
  },
  zonaMicrofono: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colores.acento,
  },
  botonMicrofono: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colores.acento,
    alignItems: 'center',
    justifyContent: 'center',
    ...sombras.acentoSutil,
  },
  presionado: {
    transform: [{ scale: 0.94 }],
  },
  circuloSuave: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colores.acentoSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textosCentro: {
    alignItems: 'center',
    gap: 6,
  },
  estadoTitulo: {
    ...tipografia.cuerpoDestacado,
    color: colores.texto,
    textAlign: 'center',
  },
  estadoSubtitulo: {
    ...tipografia.cuerpo,
    color: colores.textoSecundario,
    textAlign: 'center',
  },
  pildoraEjemplo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: espaciado.sm,
    borderRadius: 20,
    backgroundColor: colores.acentoSuave,
  },
  textoEjemplo: {
    ...tipografia.pequeno,
    fontFamily: fuentes.medium,
    color: colores.acento,
  },
  cajaError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: espaciado.sm,
    borderRadius: 14,
    backgroundColor: colores.errorSuave,
  },
  textoError: {
    ...tipografia.pequeno,
    color: colores.error,
    flexShrink: 1,
    textAlign: 'center',
  },
  accionesPermiso: {
    alignSelf: 'stretch',
    gap: espaciado.md,
    marginTop: espaciado.sm,
  },
});

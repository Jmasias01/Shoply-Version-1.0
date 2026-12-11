import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DialogoConfirmacion from '../../components/DialogoConfirmacion';
import Icono from '../../components/Icono';
import { useAuth } from '../../context/AuthContext';
import { useEstilos, useTema } from '../../context/ThemeContext';
import { espaciado, tipografia } from '../../theme';

const PREGUNTAS_FAQ = [
  {
    pregunta: '¿Qué es Shoply?',
    respuesta:
      'Shoply te ayuda a llevar el control de tus compras del supermercado en tiempo real. Puedes añadir productos escaneando su código de barras, dictándolos por voz o manualmente.',
  },
  {
    pregunta: '¿Cuánto dura mi historial?',
    respuesta:
      'Tus compras finalizadas y reportes se conservan durante todo el año en curso. Cada 1 de enero el historial anterior se elimina automáticamente.',
  },
  {
    pregunta: '¿Qué pasa si cambio de tienda?',
    respuesta:
      'Si cambias de tienda durante una compra, los productos que agregues después tomarán el precio de la nueva tienda, mientras que los ya añadidos conservarán su precio anterior.',
  },
  {
    pregunta: '¿Cómo funciona el límite de gasto?',
    respuesta:
      'Al iniciar una compra puedes establecer un presupuesto máximo opcional, o modificarlo luego desde las opciones de la compra. Si un producto supera ese monto, Shoply te avisará.',
  },
];

export default function Ajustes() {
  const { usuario, nombreUsuario, cerrarSesion, eliminarCuenta } = useAuth();
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const [preguntaAbierta, setPreguntaAbierta] = useState(null);
  const [dialogo, setDialogo] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const inicial = (nombreUsuario || '?').charAt(0).toUpperCase();

  function alternarPregunta(indice) {
    setPreguntaAbierta((actual) => (actual === indice ? null : indice));
  }

  async function confirmarCierre() {
    setProcesando(true);
    const { error } = await cerrarSesion();
    if (error) {
      setProcesando(false);
      setDialogo(null);
      Alert.alert('No se pudo cerrar sesión', error);
    }
  }

  async function confirmarEliminacion() {
    setProcesando(true);
    const { error } = await eliminarCuenta();
    if (error) {
      setProcesando(false);
      setDialogo(null);
      Alert.alert('No se pudo eliminar tu cuenta', error);
    }
  }

  return (
    <SafeAreaView style={estilos.pantalla} edges={['top']}>
      <ScrollView contentContainerStyle={estilos.contenido} showsVerticalScrollIndicator={false}>
        <Text style={estilos.titulo}>Perfil</Text>

        <View style={estilos.perfil}>
          <View style={estilos.avatar}>
            <Text style={estilos.inicial}>{inicial}</Text>
          </View>
          <View style={estilos.datosPerfil}>
            <Text style={estilos.nombre} numberOfLines={1}>
              {nombreUsuario}
            </Text>
            <Text style={estilos.correo} numberOfLines={1}>
              {usuario?.email}
            </Text>
          </View>
        </View>

        <View style={estilos.seccion}>
          <Text style={estilos.tituloSeccion}>Cuenta</Text>
          <View style={estilos.lista}>
            <Pressable
              onPress={() => setDialogo('cerrar')}
              style={({ pressed }) => [estilos.fila, pressed && estilos.filaPresionada]}
            >
              <View style={[estilos.cajaIcono, estilos.cajaIconoNeutra]}>
                <Icono nombre="log-out" color={colores.texto} />
              </View>
              <Text style={estilos.textoFila}>Cerrar sesión</Text>
            </Pressable>

            <View style={estilos.divisor} />

            <Pressable
              onPress={() => setDialogo('eliminar')}
              style={({ pressed }) => [estilos.fila, pressed && estilos.filaPresionada]}
            >
              <View style={[estilos.cajaIcono, estilos.cajaIconoError]}>
                <Icono nombre="trash" color={colores.error} />
              </View>
              <Text style={[estilos.textoFila, estilos.textoError]}>Eliminar cuenta</Text>
            </Pressable>
          </View>
        </View>

        <View style={estilos.seccion}>
          <Text style={estilos.tituloSeccion}>FAQ</Text>
          <View style={estilos.lista}>
            {PREGUNTAS_FAQ.map((item, indice) => {
              const abierta = preguntaAbierta === indice;
              return (
                <View key={item.pregunta}>
                  {indice > 0 ? <View style={estilos.divisor} /> : null}
                  <Pressable
                    onPress={() => alternarPregunta(indice)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: abierta }}
                    style={({ pressed }) => [estilos.filaFaq, pressed && estilos.filaPresionada]}
                  >
                    <Text style={estilos.preguntaFaq}>{item.pregunta}</Text>
                    <Icono
                      nombre={abierta ? 'chevron-up' : 'chevron-down'}
                      tamano={18}
                      color={abierta ? colores.acento : colores.textoSecundario}
                    />
                  </Pressable>
                  {abierta ? (
                    <View style={estilos.cajaRespuesta}>
                      <Text style={estilos.respuestaFaq}>{item.respuesta}</Text>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        </View>

        <View style={estilos.espacio} />
        <Text style={estilos.version}>Shoply · versión 1.0</Text>
      </ScrollView>

      <DialogoConfirmacion
        visible={dialogo === 'cerrar'}
        tipo="peligro"
        icono="log-out"
        titulo="¿Cerrar sesión?"
        mensaje="Tendrás que ingresar tu correo y contraseña otra vez."
        textoCancelar="Cancelar"
        textoConfirmar="Cerrar sesión"
        cargando={procesando}
        alCancelar={() => setDialogo(null)}
        alConfirmar={confirmarCierre}
      />

      <DialogoConfirmacion
        visible={dialogo === 'eliminar'}
        tipo="peligro"
        icono="triangle-alert"
        titulo="¿Estás seguro de eliminar tu cuenta?"
        mensaje="Se borrarán tus datos permanentemente, incluyendo tu perfil, historial de compras y reportes."
        textoCancelar="Cancelar"
        textoConfirmar="Eliminar"
        cargando={procesando}
        alCancelar={() => setDialogo(null)}
        alConfirmar={confirmarEliminacion}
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
      flexGrow: 1,
      gap: espaciado.xl,
      paddingTop: espaciado.md,
      paddingBottom: espaciado.entreCampos,
      paddingHorizontal: espaciado.margenLateral,
    },
    titulo: {
      ...tipografia.h1,
      color: colores.texto,
    },
    perfil: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      padding: espaciado.lg,
      borderRadius: 20,
      backgroundColor: colores.superficie,
    },
    avatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colores.acentoSuave,
      alignItems: 'center',
      justifyContent: 'center',
    },
    inicial: {
      ...tipografia.cuerpoDestacado,
      color: colores.acento,
    },
    datosPerfil: {
      flex: 1,
      gap: 2,
    },
    nombre: {
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    correo: {
      ...tipografia.pequeno,
      color: colores.textoSecundario,
    },
    seccion: {
      gap: 10,
    },
    tituloSeccion: {
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    lista: {
      paddingVertical: 2,
      borderRadius: 20,
      backgroundColor: colores.superficie,
      overflow: 'hidden',
    },
    fila: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingHorizontal: espaciado.lg,
      paddingVertical: 14,
    },
    filaPresionada: {
      opacity: 0.7,
    },
    cajaIcono: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cajaIconoNeutra: {
      backgroundColor: colores.fondo,
    },
    cajaIconoError: {
      backgroundColor: colores.errorSuave,
    },
    textoFila: {
      flex: 1,
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    textoError: {
      color: colores.error,
    },
    divisor: {
      height: 1,
      marginHorizontal: espaciado.lg,
      backgroundColor: colores.borde,
    },
    filaFaq: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: espaciado.md,
      paddingHorizontal: espaciado.lg,
      paddingVertical: 15,
    },
    preguntaFaq: {
      flex: 1,
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    cajaRespuesta: {
      paddingHorizontal: espaciado.lg,
      paddingBottom: 15,
    },
    respuestaFaq: {
      ...tipografia.pequeno,
      lineHeight: 20,
      color: colores.textoSecundario,
    },
    espacio: {
      flex: 1,
    },
    version: {
      ...tipografia.pequeno,
      color: colores.placeholder,
      textAlign: 'center',
    },
  });

import { useEffect, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import BotonPrimario from './BotonPrimario';
import FondoDesenfocado from './FondoDesenfocado';
import Icono from './Icono';
import LogoTienda from './LogoTienda';
import { useEstilos, useTema } from '../context/ThemeContext';
import { LIMITES, convertirLimiteGasto, validarLimiteGasto } from '../utils/validaciones';
import { espaciado, medidas, radios, sombras, tipografia } from '../theme';

export const TIENDAS = ['Plaza Vea', 'Tottus', 'Wong', 'Metro'];

const OTRA = 'otra';

export default function SelectorTienda({
  visible = true,
  enModal = true,
  titulo,
  subtitulo,
  tiendaInicial,
  mostrarLimite = false,
  mostrarBoton = true,
  textoBoton = 'Empezar',
  cargando = false,
  error,
  alConfirmar,
  alCerrar,
}) {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const [seleccion, setSeleccion] = useState(null);
  const [otraTienda, setOtraTienda] = useState('');
  const [limiteTexto, setLimiteTexto] = useState('');
  const [desplegado, setDesplegado] = useState(false);

  useEffect(() => {
    if (!visible) {
      return;
    }
    if (TIENDAS.includes(tiendaInicial)) {
      setSeleccion(tiendaInicial);
      setOtraTienda('');
    } else if (tiendaInicial) {
      setSeleccion(OTRA);
      setOtraTienda(tiendaInicial);
    } else {
      setSeleccion(null);
      setOtraTienda('');
    }
    setLimiteTexto('');
    setDesplegado(false);
  }, [visible, tiendaInicial]);

  const tiendaElegida = seleccion === OTRA ? otraTienda.trim() || null : seleccion;
  const otraSeleccionada = seleccion === OTRA;
  const sinCambios = Boolean(tiendaInicial) && !mostrarLimite && tiendaElegida === tiendaInicial;
  const limiteValido = !mostrarLimite || validarLimiteGasto(limiteTexto);
  const limiteNumerico = mostrarLimite ? convertirLimiteGasto(limiteTexto) : null;
  const errorLimite = mostrarLimite && !limiteValido ? 'Ingresa un límite válido' : null;

  function alternarLista() {
    Keyboard.dismiss();
    setDesplegado((prev) => !prev);
  }

  function elegirOpcion(opcion) {
    setSeleccion(opcion);
    setDesplegado(false);
  }

  function cerrar() {
    if (mostrarBoton) {
      alCerrar();
    } else {
      alConfirmar(tiendaElegida);
    }
  }

  function confirmar() {
    if (!tiendaElegida || !limiteValido) {
      return;
    }
    alConfirmar(tiendaElegida, limiteNumerico ?? null);
  }

  return (
    <FondoDesenfocado visible={visible} alCerrar={cerrar} enModal={enModal}>
      <View style={[estilos.tarjeta, !mostrarBoton && estilos.tarjetaSinBoton]}>
        <View style={[estilos.encabezado, !subtitulo && estilos.encabezadoCentrado]}>
          <View style={estilos.textos}>
            <Text style={estilos.titulo} numberOfLines={1}>
              {titulo}
            </Text>
            {subtitulo ? (
              <Text style={estilos.subtitulo} numberOfLines={1}>
                {subtitulo}
              </Text>
            ) : null}
          </View>
          <Pressable onPress={cerrar} hitSlop={8} accessibilityLabel="Cerrar" style={estilos.botonCerrar}>
            <Icono nombre="x" tamano={18} />
          </Pressable>
        </View>

        <ScrollView
          style={estilos.scroll}
          contentContainerStyle={estilos.contenidoScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={estilos.bloqueDesplegable}>
            <Pressable
              onPress={alternarLista}
              accessibilityRole="button"
              accessibilityState={{ expanded: desplegado }}
              style={[estilos.disparador, desplegado && estilos.disparadorAbierto]}
            >
              {seleccion ? (
                <LogoTienda tienda={otraSeleccionada ? '' : seleccion} tamano={28} />
              ) : (
                <Icono nombre="store" color={colores.placeholder} />
              )}
              <Text
                style={seleccion ? estilos.valorDesplegable : estilos.placeholderDesplegable}
                numberOfLines={1}
              >
                {otraSeleccionada ? 'Otra tienda' : seleccion ?? 'Elige una opción'}
              </Text>
              <Icono
                nombre={desplegado ? 'chevron-up' : 'chevron-down'}
                tamano={18}
                color={desplegado ? colores.acento : colores.textoSecundario}
              />
            </Pressable>

            {desplegado ? (
              <View style={estilos.menuOpciones}>
                {TIENDAS.map((tienda, indice) => {
                  const activa = seleccion === tienda;
                  return (
                    <View key={tienda}>
                      {indice > 0 ? <View style={estilos.divisorOpcion} /> : null}
                      <Pressable
                        onPress={() => elegirOpcion(tienda)}
                        style={({ pressed }) => [
                          estilos.filaOpcion,
                          activa && estilos.filaOpcionActiva,
                          pressed && estilos.filaOpcionPresionada,
                        ]}
                      >
                        <LogoTienda tienda={tienda} tamano={28} />
                        <Text style={estilos.textoOpcion} numberOfLines={1}>
                          {tienda}
                        </Text>
                        {activa ? <Icono nombre="check" tamano={18} color={colores.acento} /> : null}
                      </Pressable>
                    </View>
                  );
                })}

                <View style={estilos.divisorOpcion} />
                <Pressable
                  onPress={() => elegirOpcion(OTRA)}
                  style={({ pressed }) => [
                    estilos.filaOpcion,
                    otraSeleccionada && estilos.filaOpcionActiva,
                    pressed && estilos.filaOpcionPresionada,
                  ]}
                >
                  <LogoTienda tienda="" tamano={28} />
                  <Text style={estilos.textoOpcion} numberOfLines={1}>
                    Otra tienda
                  </Text>
                  {otraSeleccionada ? <Icono nombre="check" tamano={18} color={colores.acento} /> : null}
                </Pressable>
              </View>
            ) : null}
          </View>

          {otraSeleccionada ? (
            <View style={estilos.bloqueOtraTienda}>
              <View style={[estilos.otraTienda, estilos.otraTiendaSeleccionada]}>
                <Icono nombre="pencil" color={colores.acento} />
                <TextInput
                  style={estilos.inputOtraTienda}
                  value={otraTienda}
                  onChangeText={setOtraTienda}
                  placeholder="Nombre de la tienda"
                  placeholderTextColor={colores.placeholder}
                  maxLength={LIMITES.tiendaMaximo}
                  autoCapitalize="words"
                  returnKeyType="done"
                  autoFocus
                />
              </View>
              {otraTienda.length >= LIMITES.tiendaMaximo ? (
                <Text style={estilos.avisoLimiteTexto}>Máximo {LIMITES.tiendaMaximo} caracteres</Text>
              ) : null}
            </View>
          ) : null}

          {mostrarLimite ? (
            <View style={estilos.bloqueLimite}>
              <Text style={estilos.etiquetaLimite}>Límite (Opcional)</Text>
              <View style={[estilos.campoLimite, errorLimite && estilos.campoLimiteError]}>
                <Icono nombre="wallet" color={errorLimite ? colores.error : colores.placeholder} />
                <Text style={estilos.prefijoMoneda}>S/</Text>
                <TextInput
                  style={estilos.inputLimite}
                  value={limiteTexto}
                  onChangeText={setLimiteTexto}
                  placeholder="0.00"
                  placeholderTextColor={colores.placeholder}
                  keyboardType="decimal-pad"
                  returnKeyType="done"
                  maxLength={LIMITES.limiteGastoCaracteres}
                />
              </View>
            </View>
          ) : null}

          {errorLimite || error ? <Text style={estilos.error}>{errorLimite || error}</Text> : null}

          {mostrarBoton ? (
            <BotonPrimario
              texto={textoBoton}
              alPresionar={confirmar}
              deshabilitado={!tiendaElegida || !limiteValido || sinCambios}
              cargando={cargando}
              sombra={sombras.acentoSutil}
              style={estilos.botonEmpezar}
            />
          ) : null}
        </ScrollView>
      </View>
    </FondoDesenfocado>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    tarjeta: {
      maxHeight: '100%',
      backgroundColor: colores.fondo,
      borderRadius: radios.dialogo,
      padding: espaciado.xl,
      gap: espaciado.entreCampos,
      ...sombras.neutra,
    },
    tarjetaSinBoton: {
      gap: 18,
    },
    encabezado: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: espaciado.md,
    },
    encabezadoCentrado: {
      alignItems: 'center',
    },
    textos: {
      flex: 1,
      gap: 6,
    },
    titulo: {
      ...tipografia.h2,
      color: colores.texto,
    },
    subtitulo: {
      ...tipografia.cuerpo,
      color: colores.textoSecundario,
    },
    botonCerrar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colores.superficie,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scroll: {
      flexGrow: 0,
      marginBottom: -10,
    },
    contenidoScroll: {
      gap: espaciado.entreCampos,
      paddingBottom: 10,
    },
    bloqueDesplegable: {
      gap: 8,
    },
    disparador: {
      height: medidas.alturaCampo,
      flexDirection: 'row',
      alignItems: 'center',
      gap: espaciado.md,
      paddingHorizontal: espaciado.lg,
      borderRadius: radios.campo,
      borderWidth: 1,
      borderColor: colores.borde,
      backgroundColor: colores.superficie,
    },
    disparadorAbierto: {
      borderWidth: 1.5,
      borderColor: colores.acento,
      backgroundColor: colores.fondo,
    },
    placeholderDesplegable: {
      flex: 1,
      ...tipografia.cuerpo,
      color: colores.placeholder,
    },
    valorDesplegable: {
      flex: 1,
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    menuOpciones: {
      borderRadius: radios.campo,
      borderWidth: 1,
      borderColor: colores.borde,
      backgroundColor: colores.fondo,
      overflow: 'hidden',
    },
    filaOpcion: {
      height: 50,
      flexDirection: 'row',
      alignItems: 'center',
      gap: espaciado.md,
      paddingHorizontal: espaciado.lg,
    },
    filaOpcionActiva: {
      backgroundColor: colores.acentoSuave,
    },
    filaOpcionPresionada: {
      opacity: 0.75,
    },
    divisorOpcion: {
      height: 1,
      backgroundColor: colores.borde,
    },
    textoOpcion: {
      flex: 1,
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    bloqueOtraTienda: {
      gap: 6,
    },
    avisoLimiteTexto: {
      ...tipografia.pequeno,
      color: colores.textoSecundario,
    },
    otraTienda: {
      height: medidas.alturaCampo,
      flexDirection: 'row',
      alignItems: 'center',
      gap: espaciado.md,
      paddingHorizontal: espaciado.lg,
      borderRadius: radios.campo,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: colores.borde,
      backgroundColor: colores.fondo,
    },
    otraTiendaSeleccionada: {
      borderWidth: 1.5,
      borderStyle: 'solid',
      borderColor: colores.acento,
      backgroundColor: colores.acentoSuave,
    },
    inputOtraTienda: {
      flex: 1,
      height: '100%',
      fontFamily: tipografia.cuerpo.fontFamily,
      fontSize: tipografia.cuerpo.fontSize,
      color: colores.texto,
      paddingVertical: 0,
      textAlignVertical: 'center',
    },
    bloqueLimite: {
      gap: espaciado.sm,
    },
    etiquetaLimite: {
      ...tipografia.etiqueta,
      color: colores.texto,
    },
    campoLimite: {
      height: medidas.alturaCampo,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: espaciado.lg,
      borderRadius: radios.campo,
      borderWidth: 1,
      borderColor: colores.borde,
      backgroundColor: colores.superficie,
    },
    campoLimiteError: {
      borderWidth: 1.5,
      borderColor: colores.error,
      backgroundColor: colores.errorSuave,
    },
    prefijoMoneda: {
      ...tipografia.cuerpoDestacado,
      color: colores.textoSecundario,
    },
    inputLimite: {
      flex: 1,
      height: '100%',
      fontFamily: tipografia.cuerpo.fontFamily,
      fontSize: tipografia.cuerpo.fontSize,
      color: colores.texto,
      paddingVertical: 0,
      textAlignVertical: 'center',
    },
    botonEmpezar: {
      alignSelf: 'center',
      minWidth: 176,
      paddingHorizontal: 36,
    },
    error: {
      ...tipografia.pequeno,
      color: colores.error,
      textAlign: 'center',
    },
  });

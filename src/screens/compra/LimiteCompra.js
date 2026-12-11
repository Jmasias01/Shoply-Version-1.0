import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import BotonPrimario from '../../components/BotonPrimario';
import CampoTexto from '../../components/CampoTexto';
import FondoDesenfocado from '../../components/FondoDesenfocado';
import Icono from '../../components/Icono';
import { useEstilos } from '../../context/ThemeContext';
import { actualizarLimiteCompra } from '../../services/comprasService';
import { formatearMonto } from '../../utils/formato';
import { LIMITES, convertirLimiteGasto, validarLimiteGasto } from '../../utils/validaciones';
import { espaciado, fuentes, radios, sombras, tipografia } from '../../theme';

export default function LimiteCompra({ navigation, route }) {
  const { idCompra, limiteActual, totalActual = 0 } = route.params;
  const estilos = useEstilos(crearEstilos);
  const tieneLimiteActual = Number(limiteActual) > 0;

  const [monto, setMonto] = useState(tieneLimiteActual ? Number(limiteActual).toFixed(2) : '');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  const valido = validarLimiteGasto(monto);
  const montoConvertido = convertirLimiteGasto(monto);
  const sinCambios = montoConvertido === (tieneLimiteActual ? Number(limiteActual) : null);

  async function guardar(nuevoLimite) {
    if (guardando) {
      return;
    }
    setError(null);
    setGuardando(true);
    const { error: errorAlGuardar } = await actualizarLimiteCompra(idCompra, nuevoLimite);
    setGuardando(false);
    if (errorAlGuardar) {
      setError(errorAlGuardar);
      return;
    }
    navigation.goBack();
  }

  return (
    <FondoDesenfocado enModal={false} alCerrar={() => navigation.goBack()}>
      <View style={estilos.tarjeta}>
        <View style={estilos.encabezado}>
          <Text style={estilos.titulo} numberOfLines={1}>
            Editar límite
          </Text>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={8}
            accessibilityLabel="Cerrar"
            style={estilos.botonCerrar}
          >
            <Icono nombre="x" tamano={18} />
          </Pressable>
        </View>

        <View style={estilos.campos}>
          <CampoTexto
            etiqueta="Monto máximo (S/)"
            placeholder="0.00"
            icono="wallet"
            valor={monto}
            alCambiar={(texto) => {
              setMonto(texto);
              setError(null);
            }}
            estado={!valido ? 'error' : 'normal'}
            keyboardType="decimal-pad"
            returnKeyType="done"
            maxLength={LIMITES.limiteGastoCaracteres}
            autoFocus
          />

          {totalActual > 0 ? (
            <Text style={estilos.ayuda}>Total actual de esta compra: {formatearMonto(totalActual)}</Text>
          ) : null}
        </View>

        {!valido ? (
          <Text style={estilos.error}>Ingresa un límite válido</Text>
        ) : error ? (
          <Text style={estilos.error}>{error}</Text>
        ) : null}

        <View style={estilos.acciones}>
          <BotonPrimario
            texto="Guardar"
            alPresionar={() => guardar(montoConvertido)}
            deshabilitado={!valido || (!tieneLimiteActual && montoConvertido === null) || sinCambios}
            cargando={guardando}
            sombra={sombras.acentoSutil}
            style={estilos.botonGuardar}
          />

          {tieneLimiteActual ? (
            <Pressable
              onPress={() => guardar(null)}
              disabled={guardando}
              hitSlop={8}
              style={({ pressed }) => [estilos.enlaceQuitar, pressed && estilos.presionado]}
            >
              <Text style={estilos.textoQuitar}>Quitar límite</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </FondoDesenfocado>
  );
}

const crearEstilos = (colores) => StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.fondo,
    borderRadius: radios.dialogo,
    padding: espaciado.xl,
    gap: espaciado.entreCampos,
    ...sombras.neutra,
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
  campos: {
    gap: espaciado.sm,
  },
  ayuda: {
    ...tipografia.pequeno,
    color: colores.textoSecundario,
  },
  error: {
    ...tipografia.pequeno,
    color: colores.error,
    textAlign: 'center',
  },
  acciones: {
    alignItems: 'center',
    gap: 14,
  },
  botonGuardar: {
    alignSelf: 'center',
    minWidth: 176,
    paddingHorizontal: 36,
  },
  enlaceQuitar: {
    paddingVertical: espaciado.xs,
    paddingHorizontal: espaciado.md,
  },
  presionado: {
    opacity: 0.7,
  },
  textoQuitar: {
    ...tipografia.cuerpoDestacado,
    fontFamily: fuentes.semibold,
    color: colores.error,
  },
});

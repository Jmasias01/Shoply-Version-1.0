import { StyleSheet, Text, View } from 'react-native';
import GraficaMensual from './GraficaMensual';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';
import { formatearMonto } from '../utils/formato';
import { espaciado, radios, tipografia } from '../theme';

export default function ResumenReportes({
  etiquetaTotal,
  totalMostrado,
  esAnual = false,
  promedioMensualAnio = 0,
  comparacion,
  meses,
  mesSeleccionado,
  bloqueFijo = null,
  alSeleccionarMes,
  tarjetasMetricas,
}) {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);

  return (
    <View style={estilos.contenedor}>
      <View style={estilos.tarjetaGrafica}>
        <View style={estilos.resumenPrincipal}>
          <Text style={estilos.etiquetaTotal}>{etiquetaTotal}</Text>
          <Text style={estilos.montoPrincipal}>{formatearMonto(totalMostrado)}</Text>

          {esAnual ? (
            <View style={[estilos.pildora, estilos.pildoraNeutra]}>
              <Text style={[estilos.textoPildora, estilos.textoPildoraNeutra]}>
                Promedio {formatearMonto(promedioMensualAnio)} / mes
              </Text>
            </View>
          ) : comparacion ? (
            <View
              style={[
                estilos.pildora,
                comparacion.direccion === 'bajo'
                  ? estilos.pildoraExito
                  : comparacion.direccion === 'subio'
                    ? estilos.pildoraAcento
                    : estilos.pildoraNeutra,
              ]}
            >
              {comparacion.direccion !== 'igual' ? (
                <Icono
                  nombre={comparacion.direccion === 'bajo' ? 'arrow-down' : 'arrow-up'}
                  tamano={14}
                  color={comparacion.direccion === 'bajo' ? colores.exitoTexto : colores.acento}
                />
              ) : null}
              <Text
                style={[
                  estilos.textoPildora,
                  comparacion.direccion === 'bajo'
                    ? estilos.textoPildoraExito
                    : comparacion.direccion === 'subio'
                      ? estilos.textoPildoraAcento
                      : estilos.textoPildoraNeutra,
                ]}
              >
                {comparacion.direccion === 'igual'
                  ? `Igual que ${comparacion.mesAnterior}`
                  : `${Math.abs(comparacion.porcentaje)}% vs ${comparacion.mesAnterior}`}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={estilos.divisorTarjeta} />

        <GraficaMensual
          meses={meses}
          mesSeleccionado={mesSeleccionado}
          modoAnual={esAnual}
          bloqueFijo={bloqueFijo}
          alSeleccionarMes={alSeleccionarMes}
        />
      </View>

      <View style={estilos.filaMetricas}>
        {tarjetasMetricas.map((metrica) => (
          <View key={metrica.etiqueta} style={estilos.tarjetaMetrica}>
            <Text
              style={estilos.valorMetrica}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {metrica.valor}
            </Text>
            <Text style={estilos.etiquetaMetrica} numberOfLines={1}>
              {metrica.etiqueta}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    contenedor: {
      gap: espaciado.lg,
    },
    tarjetaGrafica: {
      gap: espaciado.lg,
      padding: espaciado.entreCampos,
      borderRadius: radios.tarjetaAcento,
      backgroundColor: colores.superficie,
    },
    resumenPrincipal: {
      gap: 4,
    },
    etiquetaTotal: {
      ...tipografia.pequeno,
      color: colores.textoSecundario,
    },
    montoPrincipal: {
      ...tipografia.montoGrande,
      color: colores.texto,
    },
    pildora: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 4,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    pildoraExito: {
      backgroundColor: colores.exitoSuave,
    },
    pildoraAcento: {
      backgroundColor: colores.acentoSuave,
    },
    pildoraNeutra: {
      backgroundColor: colores.fondo,
    },
    textoPildora: {
      ...tipografia.pestana,
    },
    textoPildoraExito: {
      color: colores.exitoTexto,
    },
    textoPildoraAcento: {
      color: colores.acento,
    },
    textoPildoraNeutra: {
      color: colores.textoSecundario,
    },
    divisorTarjeta: {
      height: 1,
      backgroundColor: colores.borde,
    },
    filaMetricas: {
      flexDirection: 'row',
      gap: 10,
    },
    tarjetaMetrica: {
      flex: 1,
      alignItems: 'center',
      gap: 2,
      paddingVertical: 14,
      paddingHorizontal: 10,
      borderRadius: radios.tarjeta,
      backgroundColor: colores.superficie,
    },
    valorMetrica: {
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    etiquetaMetrica: {
      ...tipografia.pequeno,
      color: colores.textoSecundario,
    },
  });

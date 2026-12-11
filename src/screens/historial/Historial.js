import { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import EstadoVacio from '../../components/EstadoVacio';
import ListaCompras from '../../components/ListaCompras';
import MensajeError from '../../components/MensajeError';
import { useEstilos, useTema } from '../../context/ThemeContext';
import { obtenerComprasFinalizadas } from '../../services/comprasService';
import { formatearMonto } from '../../utils/formato';
import { agruparComprasPorMes } from '../../utils/historial';
import { espaciado, tipografia } from '../../theme';

export default function Historial({ navigation }) {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const [meses, setMeses] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState(null);

  async function cargarHistorial() {
    const { datos, error: errorAlCargar } = await obtenerComprasFinalizadas();
    if (!errorAlCargar) {
      setMeses(agruparComprasPorMes(datos));
    }
    setError(errorAlCargar);
    setCargando(false);
  }

  async function actualizar() {
    setActualizando(true);
    await cargarHistorial();
    setActualizando(false);
  }

  useFocusEffect(
    useCallback(() => {
      cargarHistorial();
    }, [])
  );

  return (
    <SafeAreaView style={estilos.pantalla} edges={['top']}>
      <ScrollView
        contentContainerStyle={estilos.contenido}
        refreshControl={<RefreshControl refreshing={actualizando} onRefresh={actualizar} tintColor={colores.acento} colors={[colores.acento]} />}
      >
        <Text style={estilos.titulo}>Historial</Text>

        {error ? <MensajeError mensaje={error} alReintentar={cargarHistorial} /> : null}

        {cargando ? <ActivityIndicator color={colores.acento} /> : null}

        {!cargando && !error && meses.length === 0 ? (
          <EstadoVacio
            icono="history"
            titulo="Aún no tienes compras finalizadas"
            subtitulo="Cuando finalices tus compras, las podrás ver aquí."
            style={estilos.vacio}
          />
        ) : null}

        {meses.map((mes) => (
          <View key={mes.clave} style={estilos.mes}>
            <View style={estilos.encabezadoMes}>
              <Text style={estilos.tituloMes}>{mes.titulo}</Text>
              <Text style={estilos.totalMes}>Total {formatearMonto(mes.total)}</Text>
            </View>
            <ListaCompras
              compras={mes.compras}
              alPresionarCompra={(compra) => navigation.navigate('Compra', { id: compra.id })}
            />
          </View>
        ))}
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
    titulo: {
      ...tipografia.h1,
      color: colores.texto,
    },
    vacio: {
      marginTop: 48,
    },
    mes: {
      gap: 10,
    },
    encabezadoMes: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    tituloMes: {
      ...tipografia.cuerpoDestacado,
      color: colores.texto,
    },
    totalMes: {
      ...tipografia.pequeno,
      color: colores.textoSecundario,
    },
  });

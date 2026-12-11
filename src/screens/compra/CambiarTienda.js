import { useState } from 'react';
import SelectorTienda from '../../components/SelectorTienda';
import { cambiarTienda } from '../../services/comprasService';

export default function CambiarTienda({ navigation, route }) {
  const { idCompra, tiendaActual } = route.params;
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  async function guardarYCerrar(tienda) {
    if (guardando) {
      return;
    }
    if (!tienda || tienda === tiendaActual) {
      navigation.goBack();
      return;
    }
    setError(null);
    setGuardando(true);
    const { error: errorAlCambiar } = await cambiarTienda(idCompra, tienda);
    setGuardando(false);
    if (errorAlCambiar) {
      setError(errorAlCambiar);
      return;
    }
    navigation.goBack();
  }

  return (
    <SelectorTienda
      enModal={false}
      titulo="Cambiar tienda"
      subtitulo="Selecciona una opción"
      tiendaInicial={tiendaActual}
      textoBoton="Guardar"
      cargando={guardando}
      error={error}
      alConfirmar={guardarYCerrar}
      alCerrar={() => navigation.goBack()}
    />
  );
}

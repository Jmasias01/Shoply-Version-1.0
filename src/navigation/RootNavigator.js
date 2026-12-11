import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PantallaCarga from '../components/PantallaCarga';
import { useAuth } from '../context/AuthContext';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
import Compra from '../screens/compra/Compra';
import FormularioProducto from '../screens/compra/FormularioProducto';
import CambiarTienda from '../screens/compra/CambiarTienda';
import LimiteCompra from '../screens/compra/LimiteCompra';
import Camara from '../screens/compra/Camara';
import Voz from '../screens/compra/Voz';

const Pila = createNativeStackNavigator();

const opcionesPopUp = {
  presentation: 'transparentModal',
  animation: 'fade',
  contentStyle: { backgroundColor: 'transparent' },
};

const opcionesCamara = {
  presentation: 'fullScreenModal',
  animation: 'slide_from_bottom',
};

export default function RootNavigator() {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return <PantallaCarga />;
  }

  return (
    <Pila.Navigator screenOptions={{ headerShown: false }}>
      {usuario ? (
        <>
          <Pila.Screen name="Principal" component={MainTabs} />
          <Pila.Screen name="Compra" component={Compra} />
          <Pila.Screen name="FormularioProducto" component={FormularioProducto} options={opcionesPopUp} />
          <Pila.Screen name="CambiarTienda" component={CambiarTienda} options={opcionesPopUp} />
          <Pila.Screen name="LimiteCompra" component={LimiteCompra} options={opcionesPopUp} />
          <Pila.Screen name="Camara" component={Camara} options={opcionesCamara} />
          <Pila.Screen name="Voz" component={Voz} options={opcionesPopUp} />
        </>
      ) : (
        <Pila.Screen name="Autenticacion" component={AuthStack} />
      )}
    </Pila.Navigator>
  );
}

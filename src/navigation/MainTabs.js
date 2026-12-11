import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import BarraPestanas from '../components/BarraPestanas';
import Inicio from '../screens/inicio/Inicio';
import Historial from '../screens/historial/Historial';
import Reportes from '../screens/reportes/Reportes';
import Ajustes from '../screens/ajustes/Ajustes';

const Pestanas = createBottomTabNavigator();

export default function MainTabs() {
  return (
    <Pestanas.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <BarraPestanas {...props} />}
    >
      <Pestanas.Screen name="Inicio" component={Inicio} />
      <Pestanas.Screen name="Historial" component={Historial} />
      <Pestanas.Screen name="Reportes" component={Reportes} />
      <Pestanas.Screen name="Perfil" component={Ajustes} />
    </Pestanas.Navigator>
  );
}

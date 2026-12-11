import { useMemo } from 'react';
import { StatusBar } from 'expo-status-bar';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import AvisoSinConexion from './src/components/AvisoSinConexion';
import PantallaCarga from './src/components/PantallaCarga';
import { AuthProvider } from './src/context/AuthContext';
import { ThemeProvider, useTema } from './src/context/ThemeContext';
import RootNavigator from './src/navigation/RootNavigator';

function ContenidoApp() {
  const { esOscuro, colores } = useTema();
  const [fuentesCargadas] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  const temaNavegacion = useMemo(() => {
    const base = esOscuro ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colores.fondo,
        card: colores.fondo,
        text: colores.texto,
        border: colores.borde,
        primary: colores.acento,
      },
    };
  }, [esOscuro, colores]);

  if (!fuentesCargadas) {
    return (
      <>
        <PantallaCarga />
        <StatusBar style={esOscuro ? 'light' : 'dark'} />
      </>
    );
  }

  return (
    <AuthProvider>
      <NavigationContainer theme={temaNavegacion}>
        <RootNavigator />
      </NavigationContainer>
      <AvisoSinConexion />
      <StatusBar style={esOscuro ? 'light' : 'dark'} />
    </AuthProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ContenidoApp />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

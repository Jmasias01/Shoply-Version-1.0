import 'react-native-url-polyfill/auto';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, processLock } from '@supabase/supabase-js';

const urlSupabase = process.env.EXPO_PUBLIC_SUPABASE_URL;
const clavePublica = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!urlSupabase || !clavePublica) {
  throw new Error(
    'Faltan EXPO_PUBLIC_SUPABASE_URL o EXPO_PUBLIC_SUPABASE_ANON_KEY. ' +
      'Copia .env.example como .env, completa los valores y reinicia con «npx expo start -c».'
  );
}

export const supabase = createClient(urlSupabase, clavePublica, {
  auth: {
    storage: AsyncStorage, 
    autoRefreshToken: true, 
    persistSession: true, 
    detectSessionInUrl: false, 
    lock: processLock, 
  },
});

AppState.addEventListener('change', (estado) => {
  if (estado === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

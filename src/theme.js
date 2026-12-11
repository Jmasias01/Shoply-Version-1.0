const ACENTOS = {
  rojo: { primario: '#D92D20', suave: '#FEECEB', deshabilitado: '#F4B9B4' },
  morado: { primario: '#5B4BE1', suave: '#EEEBFD', deshabilitado: '#C8C1F5' },
  naranja: { primario: '#EA580C', suave: '#FFF1E6', deshabilitado: '#F9C9A6' },
  negro: { primario: '#111111', suave: '#EDEDF0', deshabilitado: '#B9BAC1' },
};

const acento = ACENTOS.rojo;

export const coloresClaros = {
  fondo: '#FFFFFF',
  superficie: '#F6F7FB',

  texto: '#111111',
  textoSecundario: '#6B7080',
  placeholder: '#A0A5B5',
  textoSobreAcento: '#FFFFFF',

  borde: '#ECEDF3',

  acento: acento.primario,
  acentoSuave: acento.suave,
  acentoDeshabilitado: acento.deshabilitado,

  error: '#E5484D',
  errorSuave: '#FDECEC',

  exito: '#4ADE80',
  exitoTexto: '#15803D',
  exitoSuave: '#ECFDF3',

  barraInactiva: '#E4E6F0',
  fondoAviso: '#111111',

  velo: 'rgba(17, 17, 17, 0.32)',
  veloMenu: 'rgba(17, 17, 17, 0.04)',

  decoracion: 'rgba(255, 255, 255, 0.10)',
  etiquetaSobreAcento: 'rgba(255, 255, 255, 0.18)',

  fondoCamara: '#0F0F14',
  botonSobreCamara: 'rgba(255, 255, 255, 0.16)',
  veloCamara: 'rgba(0, 0, 0, 0.5)',
  indicacionCamara: 'rgba(0, 0, 0, 0.45)',
};

export const coloresOscuros = {
  fondo: '#0E0F13',
  superficie: '#181A22',

  texto: '#F5F6FA',
  textoSecundario: '#9CA3B5',
  placeholder: '#6E7587',
  textoSobreAcento: '#FFFFFF',

  borde: '#262936',

  acento: '#EF4438',
  acentoSuave: '#2F1919',
  acentoDeshabilitado: '#5A2927',

  error: '#F87171',
  errorSuave: '#30191B',

  exito: '#4ADE80',
  exitoTexto: '#4ADE80',
  exitoSuave: '#142B1E',

  barraInactiva: '#2C3040',
  fondoAviso: '#262936',

  velo: 'rgba(0, 0, 0, 0.62)',
  veloMenu: 'rgba(0, 0, 0, 0.28)',

  decoracion: 'rgba(255, 255, 255, 0.10)',
  etiquetaSobreAcento: 'rgba(255, 255, 255, 0.18)',

  fondoCamara: '#0F0F14',
  botonSobreCamara: 'rgba(255, 255, 255, 0.16)',
  veloCamara: 'rgba(0, 0, 0, 0.5)',
  indicacionCamara: 'rgba(0, 0, 0, 0.45)',
};

export const colores = coloresClaros;

export const opacidadTextoSobreAcento = 0.82;

export const fuentes = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
};

export const tipografia = {
  h1: { fontFamily: fuentes.bold, fontSize: 28, lineHeight: 36, letterSpacing: -0.56 },
  h2: { fontFamily: fuentes.bold, fontSize: 22, lineHeight: 30, letterSpacing: -0.22 },
  cuerpo: { fontFamily: fuentes.regular, fontSize: 15, lineHeight: 22 },
  cuerpoMedium: { fontFamily: fuentes.medium, fontSize: 15, lineHeight: 22 },
  cuerpoDestacado: { fontFamily: fuentes.semibold, fontSize: 15, lineHeight: 22 },
  pequeno: { fontFamily: fuentes.regular, fontSize: 13, lineHeight: 18 },
  etiqueta: { fontFamily: fuentes.medium, fontSize: 14, lineHeight: 20 },
  boton: { fontFamily: fuentes.semibold, fontSize: 16, lineHeight: 22 },
  pestana: { fontFamily: fuentes.semibold, fontSize: 12, lineHeight: 16 },
  montoGrande: { fontFamily: fuentes.bold, fontSize: 32, lineHeight: 40, letterSpacing: -0.64 },
};

export const espaciado = {
  margenLateral: 24,
  entreCampos: 20,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

export const radios = {
  campo: 14,
  tarjeta: 16,
  marca: 20,
  lista: 20,
  tarjetaAcento: 24,
  dialogo: 28,
  pildora: 28,
};

export const medidas = {
  alturaCampo: 54,
  alturaBoton: 56,
  botonAtras: 44,
  icono: 20,
  trazoIcono: 1.8,
};

export const sombras = {
  acento: {
    shadowColor: colores.acento,
    shadowOpacity: 0.28,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  acentoSutil: {
    shadowColor: colores.acento,
    shadowOpacity: 0.16,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  neutra: {
    shadowColor: '#121233',
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 20 },
    elevation: 12,
  },
  tarjetaAcento: {
    shadowColor: colores.acento,
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  menu: {
    shadowColor: '#111111',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  hoja: {
    shadowColor: '#121233',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -8 },
    elevation: 16,
  },
};

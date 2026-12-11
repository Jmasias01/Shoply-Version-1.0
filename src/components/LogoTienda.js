import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';

function LogoPlazaVea({ tamano }) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 40 40" fill="none">
      <Rect width="40" height="40" rx="20" fill="#CC292E" />
      <Path
        d="M32.7162 11.4669C31.9843 11.2075 30.5204 11 29.0042 11C23.5145 11 17.0838 14.8386 12.6921 20.9078C10.444 24.0202 9.92117 25.5764 9.92117 25.5764C9.92117 25.5764 10.0257 22.8271 9.65976 21.0634C9.39834 19.9222 8.98009 19.6109 8.3527 19.4553C7.41162 19.2478 6.52282 19.7147 6 20.2334C6.5751 20.7522 7.09792 21.7896 7.20249 22.9308C7.35934 24.3833 7.41162 25.6801 7.41162 28.3775C7.41162 28.8444 7.30705 29 7.67303 29H9.71204C10.1303 29 10.444 28.8444 10.5486 28.585C11.3328 26.7694 13.5809 22.3602 16.2473 19.7147C20.7959 15.2017 24.6648 13.6974 28.795 13.6974C30.7818 13.6974 32.0888 13.9568 32.9776 14.4755C33.8664 14.2161 34.8598 12.1931 32.7162 11.4669Z"
        fill="#FFC700"
        stroke="#FFC700"
        strokeWidth={0.3125}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function LogoTottus({ tamano }) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 40 40" fill="none">
      <Rect x="0.5" y="0.5" width="39" height="39" rx="19.5" fill="#FFFFFF" stroke="#E5E7EB" />
      <Circle cx="12.35" cy="12.35" r="2.99" fill="#E1E03F" />
      <Circle cx="27.65" cy="12.35" r="2.99" fill="#E1E03F" />
      <Circle cx="12.35" cy="27.65" r="2.99" fill="#E1E03F" />
      <Circle cx="27.65" cy="27.65" r="2.99" fill="#E1E03F" />
      <Circle cx="20" cy="11.36" r="3.39" fill="#5EA72B" />
      <Circle cx="20" cy="28.64" r="3.39" fill="#5EA72B" />
      <Circle cx="11.36" cy="20" r="3.39" fill="#5EA72B" />
      <Circle cx="28.64" cy="20" r="3.39" fill="#5EA72B" />
      <Circle cx="20" cy="20" r="3.73" fill="#00633A" />
    </Svg>
  );
}

function LogoWong({ tamano }) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 40 40" fill="none">
      <Rect width="40" height="40" rx="20" fill="#FF161F" />
      <Path
        d="M17.329 28.275C18.127 27.852 18.401 27.501 19.228 25.841C19.624 25.048 19.97 24.4 19.998 24.4C20.027 24.401 20.4 25.096 20.828 25.945C21.653 27.585 21.981 27.982 22.836 28.382C23.774 28.821 24.964 28.709 25.852 28.099C26.507 27.648 26.374 27.88 29.573 21.6C30.344 20.088 31.636 17.556 32.444 15.975L33.914 13.1H32.323H30.732L29.27 15.975C28.466 17.556 27.301 19.85 26.679 21.072C26.058 22.295 25.494 23.317 25.425 23.344C25.164 23.447 25.026 23.249 24.15 21.522C23.655 20.545 22.488 18.251 21.556 16.423L19.863 13.1H17.074H14.286L16.345 17.144L18.405 21.188L17.881 22.242C17.326 23.357 17.166 23.517 16.895 23.229C16.803 23.131 15.815 21.25 14.7 19.05C13.586 16.85 12.451 14.611 12.179 14.075L11.684 13.1H8.88496H6.08496L7.47996 15.825C8.24696 17.324 9.58396 19.945 10.451 21.65C13.612 27.863 13.485 27.643 14.15 28.1C15.113 28.763 16.287 28.827 17.329 28.275ZM25.955 17.688C26.942 17.44 27.696 16.427 27.696 15.35C27.696 13.211 25.165 12.116 23.637 13.594C21.834 15.339 23.512 18.303 25.955 17.688Z"
        fill="#FFFFFF"
      />
    </Svg>
  );
}

function LogoMetro({ tamano }) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 40 40" fill="none">
      <Rect width="40" height="40" rx="20" fill="#FFF112" />
      <Path
        d="M7.15201 28.5313C7.10081 28.4481 7.84961 26.6209 8.81601 24.4705C9.78241 22.3201 11.4784 18.5265 12.5856 16.0401L14.5984 11.5201H17.136C21.5952 11.5201 21.4928 11.3617 20.9024 17.3185C20.6672 19.6993 20.5024 21.6753 20.5376 21.7105C20.5728 21.7457 21.7408 19.7425 23.1344 17.2593C26.0384 12.0849 26.1392 11.9441 27.1088 11.6993C27.8992 11.5009 32.9024 11.4497 33.0064 11.6401C33.1232 11.8529 30.1584 28.3057 29.9696 28.4945C29.848 28.6161 29.2048 28.6561 28.024 28.6161C25.2736 28.5217 25.1024 28.2145 25.7616 24.5745C26.552 20.2113 27.1872 16.4129 27.1328 16.3601C27.1024 16.3281 25.6928 18.8449 24.0032 21.9505C20.6992 28.0257 20.5568 28.2385 19.6912 28.4801C18.9408 28.6881 17.04 28.6833 16.2736 28.4705C15.08 28.1393 15.072 28.0257 15.7504 21.7793C16.0768 18.7793 16.32 16.2033 16.2928 16.0577C16.264 15.9105 15.1296 18.3409 13.7712 21.4561C11.008 27.7969 11.0544 27.7057 10.2992 28.1729C9.70241 28.5409 7.32481 28.8129 7.15201 28.5313Z"
        fill="#EE4037"
      />
    </Svg>
  );
}

const LOGOS_POR_TIENDA = {
  'plaza vea': LogoPlazaVea,
  plazavea: LogoPlazaVea,
  tottus: LogoTottus,
  wong: LogoWong,
  metro: LogoMetro,
};

function normalizarNombreTienda(tienda) {
  return (tienda || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export default function LogoTienda({ tienda, tamano = 44 }) {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const Logo = LOGOS_POR_TIENDA[normalizarNombreTienda(tienda)];

  if (Logo) {
    return (
      <View style={{ width: tamano, height: tamano }}>
        <Logo tamano={tamano} />
      </View>
    );
  }

  return (
    <View style={[estilos.iconoPorDefecto, { width: tamano, height: tamano, borderRadius: tamano / 2 }]}>
      <Icono nombre="store" tamano={Math.round(tamano * 0.46)} color={colores.acento} />
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    iconoPorDefecto: {
      backgroundColor: colores.acentoSuave,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

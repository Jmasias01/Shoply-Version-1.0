import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Icono from './Icono';
import { useEstilos, useTema } from '../context/ThemeContext';
import { espaciado, medidas, radios, tipografia } from '../theme';

export default function CampoTexto({
  etiqueta,
  valor,
  alCambiar,
  placeholder,
  icono,
  error,
  estado = 'normal',
  esContrasena = false,
  refInput,
  ...propsInput
}) {
  const { colores } = useTema();
  const estilos = useEstilos(crearEstilos);
  const [enfocado, setEnfocado] = useState(false);
  const [contrasenaVisible, setContrasenaVisible] = useState(false);

  const hayError = Boolean(error) || estado === 'error';
  const leidoConIa = estado === 'ia' && !hayError;

  const estiloCaja = [
    estilos.caja,
    enfocado && estilos.cajaEnfocada,
    leidoConIa && estilos.cajaIa,
    hayError && estilos.cajaError,
  ];
  const colorIcono = (enfocado || leidoConIa) && !hayError ? colores.acento : colores.placeholder;

  return (
    <View style={estilos.contenedor}>
      {etiqueta ? <Text style={estilos.etiqueta}>{etiqueta}</Text> : null}

      <View style={estiloCaja}>
        {icono ? <Icono nombre={icono} color={colorIcono} /> : null}

        <TextInput
          ref={refInput}
          style={estilos.input}
          value={valor}
          onChangeText={alCambiar}
          placeholder={placeholder}
          placeholderTextColor={colores.placeholder}
          secureTextEntry={esContrasena && !contrasenaVisible}
          onFocus={() => setEnfocado(true)}
          onBlur={() => setEnfocado(false)}
          {...propsInput}
        />

        {esContrasena ? (
          <Pressable
            onPress={() => setContrasenaVisible(!contrasenaVisible)}
            hitSlop={10}
            accessibilityLabel={contrasenaVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            <Icono nombre={contrasenaVisible ? 'eye' : 'eye-off'} color={colores.placeholder} />
          </Pressable>
        ) : null}

        {leidoConIa ? <Icono nombre="sparkles" color={colores.acento} /> : null}
      </View>

      {error ? (
        <View style={estilos.filaError}>
          <Icono nombre="alert-circle" color={colores.error} tamano={16} />
          <Text style={estilos.textoError}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    contenedor: {
      gap: espaciado.sm,
    },
    etiqueta: {
      ...tipografia.etiqueta,
      color: colores.texto,
    },
    caja: {
      height: medidas.alturaCampo,
      flexDirection: 'row',
      alignItems: 'center',
      gap: espaciado.md,
      paddingHorizontal: espaciado.lg,
      borderRadius: radios.campo,
      borderWidth: 1,
      borderColor: colores.borde,
      backgroundColor: colores.superficie,
    },
    cajaEnfocada: {
      borderWidth: 1.5,
      borderColor: colores.acento,
      backgroundColor: colores.fondo,
    },
    cajaIa: {
      borderColor: colores.acentoDeshabilitado,
      backgroundColor: colores.acentoSuave,
    },
    cajaError: {
      borderWidth: 1.5,
      borderColor: colores.error,
      backgroundColor: colores.superficie,
    },
    input: {
      flex: 1,
      height: '100%',
      fontFamily: tipografia.cuerpo.fontFamily,
      fontSize: tipografia.cuerpo.fontSize,
      color: colores.texto,
      paddingVertical: 0,
      textAlignVertical: 'center',
    },
    filaError: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    textoError: {
      ...tipografia.pequeno,
      color: colores.error,
    },
  });

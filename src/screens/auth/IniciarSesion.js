import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CampoTexto from '../../components/CampoTexto';
import DisenoAuth from '../../components/DisenoAuth';
import LogoMarca from '../../components/LogoMarca';
import { useAuth } from '../../context/AuthContext';
import { useEstilos } from '../../context/ThemeContext';
import { LIMITES, validarCorreo } from '../../utils/validaciones';
import { espaciado, tipografia } from '../../theme';

export default function IniciarSesion({ navigation }) {
  const { iniciarSesion } = useAuth();
  const estilos = useEstilos(crearEstilos);

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  function cambiarCorreo(texto) {
    setCorreo(texto);
    setErrores({ ...errores, correo: null });
  }

  function cambiarContrasena(texto) {
    setContrasena(texto);
    setErrores({ ...errores, contrasena: null });
  }

  async function enviar() {
    const erroresLocales = {
      correo: validarCorreo(correo),
      contrasena: contrasena ? null : 'Este campo es obligatorio',
    };
    if (erroresLocales.correo || erroresLocales.contrasena) {
      setErrores(erroresLocales);
      return;
    }

    setCargando(true);
    const { error } = await iniciarSesion(correo, contrasena);
    setCargando(false);

    if (error) {
      setErrores({ correo: null, contrasena: error });
    }
  }

  return (
    <DisenoAuth
      textoBoton="Iniciar sesión"
      alPresionarBoton={enviar}
      cargando={cargando}
      pregunta="¿No tienes una cuenta?"
      textoEnlace="Regístrate"
      alPresionarEnlace={() => navigation.navigate('CrearCuenta')}
    >
      <View style={estilos.superior}>
        <View style={estilos.encabezado}>
          <LogoMarca />
          <View style={estilos.textos}>
            <Text style={estilos.titulo}>Bienvenido de nuevo</Text>
            <Text style={estilos.subtitulo}>Inicia sesión para acceder a la aplicación</Text>
          </View>
        </View>

        <View style={estilos.formulario}>
          <CampoTexto
            etiqueta="Correo electrónico"
            placeholder="Ingresa tu correo"
            icono="mail"
            valor={correo}
            alCambiar={cambiarCorreo}
            error={errores.correo}
            maxLength={LIMITES.correoMaximo}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
          />
          <CampoTexto
            etiqueta="Contraseña"
            placeholder="Ingresa tu contraseña"
            icono="lock"
            esContrasena
            valor={contrasena}
            alCambiar={cambiarContrasena}
            error={errores.contrasena}
            maxLength={LIMITES.contrasenaMaxima}
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            onSubmitEditing={enviar}
          />
        </View>
      </View>
    </DisenoAuth>
  );
}

const crearEstilos = (colores) =>
  StyleSheet.create({
    superior: {
      gap: 36,
    },
    encabezado: {
      gap: 28,
    },
    textos: {
      gap: espaciado.sm,
    },
    titulo: {
      ...tipografia.h1,
      color: colores.texto,
    },
    subtitulo: {
      ...tipografia.cuerpo,
      color: colores.textoSecundario,
    },
    formulario: {
      gap: espaciado.entreCampos,
    },
  });

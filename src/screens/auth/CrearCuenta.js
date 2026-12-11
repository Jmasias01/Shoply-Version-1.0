import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import BotonAtras from '../../components/BotonAtras';
import CampoTexto from '../../components/CampoTexto';
import DisenoAuth from '../../components/DisenoAuth';
import { useAuth } from '../../context/AuthContext';
import { useEstilos } from '../../context/ThemeContext';
import { LIMITES, validarContrasena, validarCorreo, validarNombreUsuario } from '../../utils/validaciones';
import { espaciado, tipografia } from '../../theme';

export default function CrearCuenta({ navigation }) {
  const { registrarse } = useAuth();
  const estilos = useEstilos(crearEstilos);

  const [nombreUsuario, setNombreUsuario] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  function cambiarCampo(campo, setValor) {
    return (texto) => {
      setValor(texto);
      setErrores({ ...errores, [campo]: null });
    };
  }

  async function enviar() {
    const erroresLocales = {
      nombreUsuario: validarNombreUsuario(nombreUsuario),
      correo: validarCorreo(correo),
      contrasena: validarContrasena(contrasena),
    };
    if (erroresLocales.nombreUsuario || erroresLocales.correo || erroresLocales.contrasena) {
      setErrores(erroresLocales);
      return;
    }

    setCargando(true);
    const { datos: sesion, error } = await registrarse(nombreUsuario, correo, contrasena);
    setCargando(false);

    if (error) {
      const campo = error.includes('correo') ? 'correo' : 'contrasena';
      setErrores({ [campo]: error });
      return;
    }

    if (!sesion) {
      Alert.alert('Revisa tu correo', 'Te enviamos un enlace para confirmar tu cuenta.');
      navigation.goBack();
    }
  }

  return (
    <DisenoAuth
      textoBoton="Crear cuenta"
      alPresionarBoton={enviar}
      cargando={cargando}
      pregunta="¿Ya tienes una cuenta?"
      textoEnlace="Inicia sesión"
      alPresionarEnlace={() => navigation.goBack()}
    >
      <View style={estilos.superior}>
        <BotonAtras alPresionar={() => navigation.goBack()} />

        <View style={estilos.textos}>
          <Text style={estilos.titulo}>Crea tu cuenta</Text>
          <Text style={estilos.subtitulo}>Regístrate para empezar a usar la aplicación</Text>
        </View>

        <View style={estilos.formulario}>
          <CampoTexto
            etiqueta="Nombre de usuario"
            placeholder="Ingresa un usuario"
            icono="user"
            valor={nombreUsuario}
            alCambiar={cambiarCampo('nombreUsuario', setNombreUsuario)}
            error={errores.nombreUsuario}
            maxLength={LIMITES.usuarioMaximo}
            autoCapitalize="words"
            autoComplete="name"
          />
          <CampoTexto
            etiqueta="Correo electrónico"
            placeholder="Ingresa un correo"
            icono="mail"
            valor={correo}
            alCambiar={cambiarCampo('correo', setCorreo)}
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
            placeholder="Mínimo 6 caracteres"
            icono="lock"
            esContrasena
            valor={contrasena}
            alCambiar={cambiarCampo('contrasena', setContrasena)}
            error={errores.contrasena}
            maxLength={LIMITES.contrasenaMaxima}
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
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

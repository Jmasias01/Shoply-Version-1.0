// @ts-nocheck

const MODELO = 'gemini-3.5-flash-lite';
const URL_GEMINI = 'https://generativelanguage.googleapis.com/v1beta/interactions';

const NOMBRE_MAXIMO = 60;
const PRECIO_MAXIMO = 9999.99;

const INSTRUCCIONES = `Lee la etiqueta de precio de un estante de supermercado en Perú (precios en soles).
Responde solo con el JSON pedido:
- "esEtiqueta": true si la foto muestra una etiqueta o cartel de precio de supermercado,
  aunque esté incompleta, borrosa o solo se lea el nombre o solo el precio.
  false solo si claramente no es una etiqueta: personas, animales, paisajes, recibos, menús, etc.
  Si es false, usa "" para el nombre y 0 para el precio.
- "nombre": marca, producto y presentación, en formato de título (no todo en mayúsculas).
  Ejemplo: "Leche Gloria Evaporada 400 g". Máximo ${NOMBRE_MAXIMO} caracteres.
- "precio": precio a pagar por UNA unidad, como número con punto decimal (ejemplo: 4.5).
  Si hay precio normal y precio de oferta, usa el de oferta.
Si no puedes leer un dato con seguridad, usa "" para el nombre y 0 para el precio. No inventes datos.`;

const ESQUEMA_RESPUESTA = {
  type: 'object',
  properties: {
    esEtiqueta: { type: 'boolean' },
    nombre: { type: 'string' },
    precio: { type: 'number' },
  },
  required: ['esEtiqueta', 'nombre', 'precio'],
};

const CABECERAS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
};

function responder(cuerpo, estado = 200) {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: CABECERAS });
}

async function hayUsuarioConectado(peticion) {
  const autorizacion = peticion.headers.get('Authorization');
  const clavePublica = peticion.headers.get('apikey');
  if (!autorizacion || !clavePublica) {
    return false;
  }
  const respuesta = await fetch(`${Deno.env.get('SUPABASE_URL')}/auth/v1/user`, {
    headers: { Authorization: autorizacion, apikey: clavePublica },
  });
  return respuesta.ok;
}

function extraerTexto(interaccion) {
  for (const paso of interaccion.steps ?? []) {
    if (paso.type !== 'model_output') continue;
    for (const parte of paso.content ?? []) {
      if (parte.type === 'text' && parte.text) return parte.text;
    }
  }
  return '';
}

function interpretar(texto) {
  const json = texto.slice(texto.indexOf('{'), texto.lastIndexOf('}') + 1);
  let datos = {};
  try {
    datos = JSON.parse(json);
  } catch {
    datos = {};
  }

  if (datos.esEtiqueta === false) {
    return { esEtiqueta: false, nombre: null, precio: null };
  }

  const nombre = typeof datos.nombre === 'string' ? datos.nombre.trim().slice(0, NOMBRE_MAXIMO) : '';
  const precio = Number(datos.precio);
  const precioValido = Number.isFinite(precio) && precio > 0 && precio <= PRECIO_MAXIMO;

  return {
    esEtiqueta: true,
    nombre: nombre || null,
    precio: precioValido ? Math.round(precio * 100) / 100 : null,
  };
}

Deno.serve(async (peticion) => {
  if (peticion.method === 'OPTIONS') {
    return new Response('ok', { headers: CABECERAS });
  }

  try {
    if (!(await hayUsuarioConectado(peticion))) {
      return responder({ error: 'Debes iniciar sesión.' }, 401);
    }

    const { imagenBase64, tipoMime = 'image/jpeg' } = await peticion.json();
    if (!imagenBase64) {
      return responder({ error: 'Falta la imagen.' }, 400);
    }

    const clave = Deno.env.get('GEMINI_API_KEY');
    if (!clave) {
      return responder({ error: 'Falta configurar el secreto GEMINI_API_KEY en Supabase.' }, 500);
    }

    const respuestaGemini = await fetch(URL_GEMINI, {
      method: 'POST',
      headers: { 'x-goog-api-key': clave, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODELO,
        input: [
          { type: 'text', text: INSTRUCCIONES },
          { type: 'image', data: imagenBase64, mime_type: tipoMime },
        ],
        response_format: { type: 'text', mime_type: 'application/json', schema: ESQUEMA_RESPUESTA },
      }),
    });

    if (!respuestaGemini.ok) {
      console.error('Gemini respondió', respuestaGemini.status, await respuestaGemini.text());
      if (respuestaGemini.status === 429) {
        return responder({ error: 'Se alcanzó el límite de lecturas.' }, 429);
      }
      return responder({ error: 'No se pudo leer la etiqueta.' }, 502);
    }

    const interaccion = await respuestaGemini.json();
    return responder(interpretar(extraerTexto(interaccion)));
  } catch (error) {
    console.error('Error en leer-etiqueta:', error);
    return responder({ error: 'No se pudo leer la etiqueta.' }, 500);
  }
});

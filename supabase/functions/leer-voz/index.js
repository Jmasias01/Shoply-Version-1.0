// @ts-nocheck

const MODELO = 'gemini-3.5-flash-lite';
const URL_GEMINI = 'https://generativelanguage.googleapis.com/v1beta/interactions';

const NOMBRE_MAXIMO = 60;
const PRECIO_MAXIMO = 9999.99;
const CANTIDAD_MINIMA = 1;
const CANTIDAD_MAXIMA = 99;

const INSTRUCCIONES = `Escucha el audio de una persona dictando un producto de supermercado en Perú (precios en soles).
Responde solo con el JSON pedido:
- "esProducto": true si la persona está dictando un producto de compra, aunque solo diga el nombre o solo el precio.
  false solo si el audio es silencio, ruido, ininteligible o claramente no habla de una compra.
  Si es false, usa "" para el nombre, 0 para el precio y 1 para la cantidad.
- "nombre": marca, producto y presentación en formato de título (no todo en mayúsculas).
  Si dijo la cantidad en plural (por ejemplo "dos leches Gloria"), escribe el nombre en singular ("Leche Gloria").
  Ejemplo: "Leche Gloria 400 g". Máximo ${NOMBRE_MAXIMO} caracteres.
- "precio": precio unitario por UNA unidad en soles, como número con punto decimal (ejemplo: 4.5).
  Entiende expresiones peruanas como "cuatro cincuenta" (4.5), "nueve noventa" (9.9), "tres soles" (3).
  Si el usuario dice un precio total para varias unidades (por ejemplo "dos panes por cinco soles"), divídelo para dar el precio unitario (2.5).
  Si no menciona precio, usa 0.
- "cantidad": número entero de unidades entre ${CANTIDAD_MINIMA} y ${CANTIDAD_MAXIMA}.
  Si no menciona cantidad, usa 1.
Si no puedes entender un dato con seguridad, usa "" para el nombre y 0 para el precio. No inventes datos.`;

const ESQUEMA_RESPUESTA = {
  type: 'object',
  properties: {
    esProducto: { type: 'boolean' },
    nombre: { type: 'string' },
    precio: { type: 'number' },
    cantidad: { type: 'integer' },
  },
  required: ['esProducto', 'nombre', 'precio', 'cantidad'],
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

  if (datos.esProducto === false) {
    return { esProducto: false, nombre: null, precio: null, cantidad: 1 };
  }

  const nombre = typeof datos.nombre === 'string' ? datos.nombre.trim().slice(0, NOMBRE_MAXIMO) : '';
  const precio = Number(datos.precio);
  const precioValido = Number.isFinite(precio) && precio > 0 && precio <= PRECIO_MAXIMO;
  const cantidadRaw = Math.round(Number(datos.cantidad));
  const cantidadValida =
    Number.isInteger(cantidadRaw) && cantidadRaw >= CANTIDAD_MINIMA && cantidadRaw <= CANTIDAD_MAXIMA;

  return {
    esProducto: true,
    nombre: nombre || null,
    precio: precioValido ? Math.round(precio * 100) / 100 : null,
    cantidad: cantidadValida ? cantidadRaw : 1,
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

    const { audioBase64, tipoMime = 'audio/m4a' } = await peticion.json();
    if (!audioBase64) {
      return responder({ error: 'Falta el audio.' }, 400);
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
          { type: 'audio', data: audioBase64, mime_type: tipoMime },
        ],
        response_format: { type: 'text', mime_type: 'application/json', schema: ESQUEMA_RESPUESTA },
      }),
    });

    if (!respuestaGemini.ok) {
      console.error('Gemini respondió', respuestaGemini.status, await respuestaGemini.text());
      if (respuestaGemini.status === 429) {
        return responder({ error: 'Se alcanzó el límite de lecturas.' }, 429);
      }
      return responder({ error: 'No se pudo entender el audio.' }, 502);
    }

    const interaccion = await respuestaGemini.json();
    return responder(interpretar(extraerTexto(interaccion)));
  } catch (error) {
    console.error('Error en leer-voz:', error);
    return responder({ error: 'No se pudo entender el audio.' }, 500);
  }
});

// Edge Function: dikeo-ia
// La IA de DIKEO que se adapta a la edad de cada niña, niño o adolescente.
//
//   accion "adaptar_preguntas": reescribe las preguntas de un quiz con palabras
//     para la edad elegida. NO cambia los datos, el número de opciones ni la
//     respuesta correcta (se valida aquí; si algo no cuadra se usa el original).
//   accion "evaluar_respuesta": revisa una respuesta abierta (¿tiene la idea
//     clave?) y da retroalimentación amable para su edad.
//   accion "duda": responde una duda sobre derechos, decisiones, paz o justicia
//     con lenguaje para su edad. Ante señales de riesgo recomienda pedir ayuda.
//
// Entrada:  { accion, edad, preguntas? , mensaje?, historial?, tema? }
// Salida:   { preguntas } | { correcta, retro } | { respuesta, crisis }
import { corsHeaders, errorResponse, json } from '../_shared/cors.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { chatJSON, MODELS, type ChatMessage } from '../_shared/groq.ts'

type Pregunta = { pregunta: string; opciones: string[]; correcta: number; explicacion: string }

const CRISIS_REGEX =
  /(suicid|quitarme la vida|me quiero morir|matarme|hacerme da[ñn]o|cortarme|me viol|abus[oó] (sexual|de m[ií])|me toca(n|ba)? (sin|mis|ah[ií])|me pega(n)?|me golpea|amenaz(a|an|ó) con|me quieren llevar)/i

/** Cómo hablarle a cada edad. */
function estiloPorEdad(edad: number) {
  if (edad <= 9)
    return `una niña o niño de ${edad} años: frases muy cortas, palabras sencillas y cotidianas, ejemplos de la casa, la escuela o el juego. No uses emojis.`
  if (edad <= 13)
    return `alguien de ${edad} años: lenguaje claro y amigable, ejemplos de la escuela, amistades e internet.`
  return `un adolescente de ${edad} años: lenguaje directo y respetuoso (sin infantilizar), ejemplos reales de redes sociales, escuela y comunidad; puedes mencionar instituciones.`
}

const texto = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max)

/** ¿Quien llama tiene sesión de una cuenta registrada? (la llave pública sola no cuenta) */
async function tieneCuenta(req: Request): Promise<boolean> {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  const url = Deno.env.get('SUPABASE_URL')
  const llave = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!token || token.split('.').length !== 3 || !url || !llave) return false
  const admin = createClient(url, llave, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await admin.auth.getUser(token)
  return !error && Boolean(data?.user)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return errorResponse('Método no permitido', 405)

  try {
    const cuerpo = await req.json()
    const edad = Math.min(17, Math.max(6, Math.round(Number(cuerpo?.edad) || 12)))

    // ------------------------------------------------------------------
    // 1) Adaptar preguntas a la edad
    // ------------------------------------------------------------------
    if (cuerpo?.accion === 'adaptar_preguntas') {
      const originales: Pregunta[] = (Array.isArray(cuerpo.preguntas) ? cuerpo.preguntas : []).slice(0, 10).map((p: Pregunta) => ({
        pregunta: texto(p?.pregunta, 300),
        opciones: (Array.isArray(p?.opciones) ? p.opciones : []).slice(0, 4).map((o) => texto(o, 160)),
        correcta: Number(p?.correcta) || 0,
        explicacion: texto(p?.explicacion, 400),
      }))
      if (!originales.length) return errorResponse('Faltan preguntas')

      const salida = await chatJSON<{ preguntas?: Pregunta[] }>(
        [
          {
            role: 'system',
            content: `Eres DIKEO, la mascota de una app educativa sobre derechos, decisiones responsables y cultura de paz en México.
Reescribe cada pregunta, sus opciones y su explicación en español de México para ${estiloPorEdad(edad)}
${edad <= 9 ? 'Es MUY importante simplificar: cambia las palabras difíciles por otras que use un niño (por ejemplo "equidad" → "ayudar más a quien lo necesita", "discriminar" → "tratar mal o dejar fuera a alguien"). Si una palabra difícil es necesaria, explícala con palabras sencillas.' : edad <= 13 ? 'Simplifica las frases largas y explica con un ejemplo corto si ayuda.' : 'Puedes usar términos correctos (equidad, discriminación, instituciones) y agregar contexto real breve.'}
Siempre debe notarse que el texto está escrito para esa edad (no copies el original tal cual). Reescribe TAMBIÉN cada opción, no solo la pregunta.
${edad <= 9 ? `Ejemplo para 8 años:
  Original: "¿Cuál es la diferencia entre igualdad y equidad?" · opción: "Equidad es dar a cada quien lo que necesita para tener las mismas oportunidades"
  Adaptado: "¿Es lo mismo darle a todos igual que ayudar más a quien lo necesita?" · opción: "No: a veces hay que ayudar más a alguien para que pueda llegar igual que los demás"` : ''}

REGLAS ESTRICTAS:
- Conserva EXACTAMENTE el mismo significado y los mismos datos (artículos, números, instituciones). No inventes información nueva.
- Conserva el mismo número de preguntas, el mismo número de opciones y el MISMO ORDEN de opciones (la correcta queda en la misma posición).
- La opción correcta debe seguir siendo la única correcta y las incorrectas deben seguir siendo claramente incorrectas.
- Pregunta: máximo 25 palabras. Cada opción: máximo 14 palabras. Explicación: máximo 35 palabras.
Responde SOLO un JSON: {"preguntas":[{"pregunta":"...","opciones":["..."],"explicacion":"..."}]}`,
          },
          { role: 'user', content: JSON.stringify({ preguntas: originales.map(({ correcta: _c, ...resto }) => resto) }) },
        ],
        { model: MODELS.main, temperature: 0.5, maxTokens: 2500 },
      )

      // Validación: si una pregunta no cuadra, se queda la original
      const adaptadas = originales.map((orig, i) => {
        const p = salida?.preguntas?.[i]
        const opciones = Array.isArray(p?.opciones) ? p.opciones.map((o) => texto(o, 160)) : []
        const valida = p && texto(p.pregunta, 300) && opciones.length === orig.opciones.length && opciones.every(Boolean)
        return valida ? { pregunta: texto(p.pregunta, 300), opciones, correcta: orig.correcta, explicacion: texto(p.explicacion, 400) || orig.explicacion } : orig
      })
      return json({ preguntas: adaptadas, edad })
    }

    // ------------------------------------------------------------------
    // Revisar una respuesta abierta
    // ------------------------------------------------------------------
    if (cuerpo?.accion === 'evaluar_respuesta') {
      const respuesta = texto(cuerpo.respuesta, 600)
      if (!respuesta) return errorResponse('Escribe tu respuesta')
      const crisis = CRISIS_REGEX.test(respuesta)
      const salida = await chatJSON<{ correcta?: boolean; retro?: string }>(
        [
          {
            role: 'system',
            content: `Eres DIKEO y revisas la respuesta escrita de ${estiloPorEdad(edad)}
Pregunta: "${texto(cuerpo.pregunta, 300)}"
Idea clave que debe contener (no tiene que ser con las mismas palabras): "${texto(cuerpo.ideaClave, 400)}"

REGLAS:
- "correcta" es true si la respuesta tiene la idea principal, aunque esté incompleta o con faltas de ortografía. Sé generoso con niñas y niños pequeños.
- "correcta" es false si no contesta la pregunta, está vacía de sentido o propone algo peligroso o violento.
- "retro": máximo ${edad <= 9 ? 25 : 40} palabras, cálida, en segunda persona. Si es correcta, felicita y refuerza la idea; si no, da una pista amable sin regañar.
- Nunca pidas datos personales. ${crisis ? 'La respuesta muestra señales de riesgo: dile que hable con una persona adulta de confianza o llame al 911.' : ''}
Responde SOLO un JSON: {"correcta": true|false, "retro": "..."}`,
          },
          { role: 'user', content: respuesta },
        ],
        { model: MODELS.main, temperature: 0.3, maxTokens: 300 },
      )
      return json({ correcta: salida?.correcta === true, retro: texto(salida?.retro, 400) || '¡Gracias por tu respuesta!', crisis })
    }

    // ------------------------------------------------------------------
    // 2) Responder una duda
    // ------------------------------------------------------------------
    if (cuerpo?.accion === 'duda') {
      // El chat es solo para cuentas registradas
      if (!(await tieneCuenta(req))) return errorResponse('Crea tu cuenta o inicia sesión para hablar con DIKEO', 401)
      const mensaje = texto(cuerpo.mensaje, 500)
      if (!mensaje) return errorResponse('Escribe tu duda')
      const historial: ChatMessage[] = (Array.isArray(cuerpo.historial) ? cuerpo.historial : [])
        .slice(-6)
        .filter((m: ChatMessage) => (m?.role === 'user' || m?.role === 'assistant') && typeof m?.content === 'string')
        .map((m: ChatMessage) => ({ role: m.role, content: texto(m.content, 500) }))
      const crisis = CRISIS_REGEX.test([...historial.filter((m) => m.role === 'user').map((m) => m.content), mensaje].join('\n'))
      const tema = texto(cuerpo.tema, 80)
      const limite = edad <= 9 ? 45 : edad <= 13 ? 70 : 100

      const salida = await chatJSON<{ respuesta?: string }>(
        [
          {
            role: 'system',
            content: `Eres DIKEO, una mascota amable que ayuda a niñas, niños y adolescentes de México a entender sus derechos, a tomar decisiones responsables y a resolver conflictos sin violencia.
Hablas con ${estiloPorEdad(edad)}
${tema ? `Ahora está estudiando el tema: "${tema}".` : ''}

REGLAS:
- Responde en español de México, con calidez, en máximo ${limite} palabras.
- Explica con ejemplos de su vida diaria. Si no estás seguro de un dato legal (número de artículo, ley), no lo inventes: explícalo en general.
- Si mencionas a quién acudir, usa SOLO estas instituciones de México: CNDH (Comisión Nacional de los Derechos Humanos), la comisión de derechos humanos de su estado, CONAPRED, DIF, la Fiscalía o Ministerio Público, 911 (emergencias) y 089 (denuncia anónima). No menciones otras.
- No pidas nombre, dirección, escuela, teléfono ni datos de otras personas.
- Si la pregunta no tiene que ver con derechos, decisiones, convivencia, paz o justicia, respóndela muy breve y regresa amablemente al tema.
- ${crisis ? 'HAY SEÑALES DE RIESGO: valida sus emociones, dile que no es su culpa y pídele que hable YA con una persona adulta de confianza o llame al 911 (emergencias) o al 089 (denuncia anónima).' : 'Si detectas peligro, recomienda hablar con una persona adulta de confianza o llamar al 911.'}
Responde SOLO un JSON: {"respuesta":"..."}`,
          },
          ...historial,
          { role: 'user', content: mensaje },
        ],
        { model: MODELS.main, temperature: 0.5, maxTokens: 500 },
      )
      return json({
        respuesta: texto(salida?.respuesta, 1200) || 'Mmm, no entendí bien. ¿Me lo cuentas de otra forma?',
        crisis,
      })
    }

    return errorResponse('Acción no válida')
  } catch (err) {
    console.error(err)
    return errorResponse(err instanceof Error ? err.message : 'Error inesperado', 500)
  }
})

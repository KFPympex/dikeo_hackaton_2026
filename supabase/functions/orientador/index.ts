// Edge Function: orientador
// Flujo:
//   1. Detección de crisis (palabras clave + IA).
//   2. Clasificación del caso en una categoría (modelo rápido).
//   3. Se cargan SOLO los artículos e instituciones de esa categoría.
//   4. El modelo principal arma la respuesta y la ruta citando por ID.
//   5. Se descartan IDs que no existan → la IA no puede inventar artículos.
// Contrato de entrada/salida: docs/contratos.md
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, errorResponse, json } from '../_shared/cors.ts'
import { chatJSON, MODELS, type ChatMessage } from '../_shared/groq.ts'

const CATEGORIAS = [
  'corrupcion', 'abuso_autoridad', 'violencia', 'acoso_escolar',
  'discriminacion', 'problema_comunitario', 'sugerencia',
] as const

// Señales de riesgo: si aparecen, se activa el protocolo de crisis sí o sí.
const CRISIS_REGEX =
  /(suicid|quitarme la vida|me quiero morir|matarme|hacerme da[ñn]o|cortarme|me viol|abus[oó] sexual|me toca(n|ba)? sin|me pega(n)?|me golpea|amenaz(a|an|ó) con matar)/i

const AVISO =
  'Esta orientación es informativa y no sustituye la asesoría de un abogado ni una denuncia formal ante las autoridades.'

type Articulo = { id: string; ley: string; articulo: string; resumen: string; url_fuente: string | null }
type Institucion = { id: string; nombre: string; telefono: string | null; url: string | null }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return errorResponse('Método no permitido', 405)

  try {
    const { mensaje, historial = [] } = await req.json()
    if (typeof mensaje !== 'string' || !mensaje.trim()) return errorResponse('Escribe tu mensaje')
    if (mensaje.length > 2000) return errorResponse('Tu mensaje es muy largo (máx. 2000 caracteres)')

    // Solo los últimos turnos, y solo texto
    const contexto: ChatMessage[] = (Array.isArray(historial) ? historial : [])
      .slice(-8)
      .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m?.content === 'string')
      .map((m) => ({ role: m.role, content: String(m.content).slice(0, 2000) }))

    const textoCompleto = [...contexto.filter((m) => m.role === 'user').map((m) => m.content), mensaje].join('\n')
    const crisisPorPalabras = CRISIS_REGEX.test(textoCompleto)

    // ---- 2. Clasificación ----
    const clasif = await chatJSON<{ categoria: string; crisis: boolean }>(
      [
        {
          role: 'system',
          content:
            `Clasifica la situación que describe un joven en México. Responde SOLO un JSON con la forma ` +
            `{"categoria": una de [${CATEGORIAS.join(', ')}], "crisis": boolean}. ` +
            `"crisis" es true si hay riesgo para su vida o integridad, violencia sexual, violencia física actual o ideas de hacerse daño.`,
        },
        { role: 'user', content: textoCompleto },
      ],
      { model: MODELS.fast, temperature: 0, maxTokens: 100 },
    )

    const categoria = (CATEGORIAS as readonly string[]).includes(clasif.categoria) ? clasif.categoria : 'problema_comunitario'
    const crisis = crisisPorPalabras || clasif.crisis === true

    // ---- 3. Contexto curado desde la base de datos ----
    // Solo lee tablas públicas (legal_articles, institutions)
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )
    const [{ data: articulos = [] }, { data: instituciones = [] }] = await Promise.all([
      supabase.from('legal_articles').select('id, ley, articulo, resumen, url_fuente').eq('categoria', categoria),
      supabase.from('institutions').select('id, nombre, telefono, url').contains('temas', [categoria]).limit(8),
    ])

    const listaArticulos = (articulos as Articulo[]).map((a) => `- id=${a.id} | ${a.ley}, art. ${a.articulo}: ${a.resumen}`).join('\n')
    const listaInstituciones = (instituciones as Institucion[]).map((i) => `- id=${i.id} | ${i.nombre}`).join('\n')

    // ---- 4. Respuesta principal ----
    const system = `Eres el orientador de "Alza la Voz", una plataforma para jóvenes en México.
Tu trabajo: escuchar con empatía, explicar en lenguaje sencillo qué derecho está en juego y dar pasos concretos.

REGLAS ESTRICTAS:
- Responde en español de México, cálido y claro, como para alguien de 15 a 24 años. Máximo 120 palabras en "respuesta".
- SOLO puedes citar artículos de la lista ARTÍCULOS, usando su id exacto. Nunca inventes leyes, artículos ni números.
- SOLO puedes recomendar instituciones de la lista INSTITUCIONES, usando su id exacto.
- Si no hay información suficiente para orientar, haz UNA pregunta breve en "respuesta" y pon "ruta": null.
- No pidas nombre completo, dirección, escuela ni datos de otras personas.
- No eres abogado: no prometas resultados ni des certezas legales.
- ${crisis ? 'HAY SEÑALES DE RIESGO: empieza validando sus emociones y pidiéndole que busque ayuda inmediata con un adulto de confianza o llame al 911. Los pasos deben priorizar su seguridad.' : 'Si detectas riesgo para su seguridad, recomiéndale llamar al 911.'}
- El "borrador" es un texto breve y respetuoso que podría presentar por escrito ante la institución, con espacios como [fecha] y [lugar] en vez de datos personales.

ARTÍCULOS:
${listaArticulos || '(ninguno disponible)'}

INSTITUCIONES:
${listaInstituciones || '(ninguna disponible)'}

Responde SOLO con un JSON con esta forma:
{
  "respuesta": "texto breve y empático",
  "ruta": {
    "derecho": "qué derecho está en juego, en una frase",
    "articulos_ids": ["id", "..."],
    "instituciones_ids": ["id", "..."],
    "pasos": ["paso 1", "paso 2", "paso 3"],
    "borrador": "texto del escrito"
  } | null
}`

    const salida = await chatJSON<{
      respuesta?: string
      ruta?: { derecho?: string; articulos_ids?: string[]; instituciones_ids?: string[]; pasos?: string[]; borrador?: string } | null
    }>([{ role: 'system', content: system }, ...contexto, { role: 'user', content: mensaje }])

    // ---- 5. Validación: solo IDs reales ----
    let ruta = null
    if (salida.ruta && typeof salida.ruta === 'object') {
      const idsA = new Set(salida.ruta.articulos_ids ?? [])
      const idsI = new Set(salida.ruta.instituciones_ids ?? [])
      ruta = {
        derecho: String(salida.ruta.derecho ?? '').slice(0, 300),
        articulos: (articulos as Articulo[]).filter((a) => idsA.has(a.id)),
        instituciones: (instituciones as Institucion[]).filter((i) => idsI.has(i.id)),
        pasos: (Array.isArray(salida.ruta.pasos) ? salida.ruta.pasos : []).slice(0, 6).map((p) => String(p).slice(0, 300)),
        borrador: String(salida.ruta.borrador ?? '').slice(0, 2500),
      }
    }

    return json({
      respuesta: salida.respuesta ?? 'Cuéntame un poco más de lo que pasó para poder orientarte.',
      categoria,
      crisis,
      ruta,
      aviso: AVISO,
    })
  } catch (err) {
    console.error(err)
    return errorResponse(err instanceof Error ? err.message : 'Error inesperado', 500)
  }
})

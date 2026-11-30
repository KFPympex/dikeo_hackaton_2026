// Edge Function: mediador (juego "Modo Mediador", EXTRA)
// La IA interpreta a dos compañeros en conflicto. El jugador media.
// Al alcanzar un acuerdo o tras MAX_TURNOS, se evalúa del 0 al 10.
import { corsHeaders, errorResponse, json } from '../_shared/cors.ts'
import { chatJSON } from '../_shared/groq.ts'

const MAX_TURNOS = 5

const ESCENARIOS: Record<string, { contexto: string; personajes: string[] }> = {
  'proyecto-equipo': {
    personajes: ['Sofía', 'Mateo'],
    contexto:
      'Sofía y Mateo (16 años) deben entregar un proyecto en equipo mañana. Sofía siente que hizo todo sola y que Mateo no ayudó. ' +
      'Mateo siente que Sofía nunca lo dejó opinar y por eso dejó de participar. Ambos están enojados, pero en el fondo quieren aprobar.',
  },
}

type Turno = { personaje: string; texto: string }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return errorResponse('Método no permitido', 405)

  try {
    const { escenarioId, historial = [] } = await req.json()
    const escenario = ESCENARIOS[escenarioId]
    if (!escenario) return errorResponse('Escenario no encontrado')

    const turnos: Turno[] = (Array.isArray(historial) ? historial : [])
      .slice(-20)
      .map((t) => ({ personaje: String(t?.personaje ?? ''), texto: String(t?.texto ?? '').slice(0, 600) }))
    const turnosJugador = turnos.filter((t) => t.personaje === 'Tú').length
    const transcript = turnos.map((t) => `${t.personaje}: ${t.texto}`).join('\n')

    const rol = await chatJSON<{ respuestas: Turno[]; acuerdo_alcanzado: boolean }>(
      [
        {
          role: 'system',
          content: `Eres el narrador de un juego educativo sobre mediación de conflictos para jóvenes.
Interpretas a ${escenario.personajes.join(' y ')}. Contexto: ${escenario.contexto}
"Tú" es el jugador, que actúa como mediador.
- Responde como los personajes, 1 o 2 intervenciones cortas (máx. 40 palabras cada una), lenguaje juvenil mexicano y respetuoso, sin groserías.
- Si el mediador escucha, valida emociones, hace preguntas abiertas y propone acuerdos justos, los personajes se van calmando.
- Si el mediador toma partido, juzga o regaña, se ponen a la defensiva.
- "acuerdo_alcanzado" es true solo cuando ambos aceptan un acuerdo concreto.
Responde SOLO JSON: {"respuestas":[{"personaje":"Sofía","texto":"..."}],"acuerdo_alcanzado":false}`,
        },
        { role: 'user', content: transcript || 'Tú: Hola, ¿qué está pasando?' },
      ],
      { temperature: 0.7, maxTokens: 400 },
    )

    // Tolerante a variaciones del modelo: "Sofia" sin acento, minúsculas, o campos con otro nombre
    const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
    // deno-lint-ignore no-explicit-any
    const lista: any[] = Array.isArray(rol.respuestas) ? rol.respuestas : []
    const respuestas = lista
      .map((r, i) => {
        const nombre = String(r?.personaje ?? r?.nombre ?? '')
        const personaje = escenario.personajes.find((p) => normalizar(p) === normalizar(nombre)) ?? escenario.personajes[i % escenario.personajes.length]
        const texto = String(r?.texto ?? r?.mensaje ?? r?.content ?? '').trim()
        return { personaje, texto: texto.slice(0, 400) }
      })
      .filter((r) => r.texto)
      .slice(0, 2)
    if (respuestas.length === 0) console.warn('Mediador sin respuestas', JSON.stringify(rol).slice(0, 500))

    const terminado = rol.acuerdo_alcanzado === true || turnosJugador >= MAX_TURNOS
    let evaluacion = null

    if (terminado) {
      const final = [...turnos, ...respuestas].map((t) => `${t.personaje}: ${t.texto}`).join('\n')
      const ev = await chatJSON<{ puntaje: number; comentario: string }>(
        [
          {
            role: 'system',
            content: `Evalúa al mediador ("Tú") en esta conversación según: escucha activa, imparcialidad, comunicación asertiva y si ayudó a llegar a un acuerdo.
Da un puntaje entero de 0 a 10 y un comentario breve (máx. 60 palabras), motivador y con un consejo concreto.
Responde SOLO JSON: {"puntaje": 7, "comentario": "..."}`,
          },
          { role: 'user', content: final },
        ],
        { temperature: 0.2, maxTokens: 200 },
      )
      evaluacion = {
        puntaje: Math.max(0, Math.min(10, Math.round(Number(ev.puntaje) || 0))),
        comentario: String(ev.comentario ?? '').slice(0, 500),
      }
    }

    return json({ respuestas, terminado, evaluacion })
  } catch (err) {
    console.error(err)
    return errorResponse(err instanceof Error ? err.message : 'Error inesperado', 500)
  }
})

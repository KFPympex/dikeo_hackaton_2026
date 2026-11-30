// Cliente mínimo de Groq (API compatible con OpenAI).
// Modelos configurables por secretos; revisen los vigentes en https://console.groq.com/docs/models
// (Groq retiró Llama 3.1 8B y Llama 3.3 70B el 16/08/2026; se reemplazaron por gpt-oss.)
const GROQ_URL = 'https://api.groq.com/openai/v1'

export const MODELS = {
  main: Deno.env.get('GROQ_MODEL') ?? 'openai/gpt-oss-120b',
  fast: Deno.env.get('GROQ_FAST_MODEL') ?? 'openai/gpt-oss-20b',
  whisper: Deno.env.get('GROQ_WHISPER_MODEL') ?? 'whisper-large-v3-turbo',
}

// Los modelos gpt-oss razonan antes de responder y ese razonamiento gasta tokens.
// Con esfuerzo bajo responden más rápido, y se agrega margen de tokens para que no se corten.
const esRazonador = (model: string) => model.startsWith('openai/gpt-oss')
const MARGEN_RAZONAMIENTO = 1024

function apiKey() {
  const key = Deno.env.get('GROQ_API_KEY')
  if (!key) throw new Error('Falta el secreto GROQ_API_KEY')
  return key
}

/**
 * Convierte un error de Groq en un mensaje claro. El cuerpo de error de Groq
 * nunca incluye la API key, así que es seguro mostrar su motivo.
 */
async function groqError(res: Response, model: string) {
  const body = await res.text()
  console.error('Groq error', res.status, model, body)
  let detalle = ''
  try {
    detalle = JSON.parse(body)?.error?.message ?? ''
  } catch {
    detalle = body.slice(0, 200)
  }
  const causa =
    res.status === 401
      ? 'La GROQ_API_KEY es inválida. Vuelve a configurarla con: npx supabase secrets set GROQ_API_KEY=gsk_...'
      : res.status === 429
        ? 'Se alcanzó el límite de uso de Groq. Espera un momento o revisa tu cuota en console.groq.com.'
        : res.status === 400 || res.status === 404
          ? `Groq rechazó la petición (¿modelo "${model}" retirado? revisa console.groq.com/docs/models).`
          : 'El servicio de IA no respondió.'
  return new Error(`[Groq ${res.status}] ${causa} ${detalle}`.trim())
}

export type ChatMessage ={ role: 'system' | 'user' | 'assistant'; content: string }

/** Llama al chat de Groq pidiendo una respuesta en JSON y la regresa ya parseada. */
export async function chatJSON<T = Record<string, unknown>>(
  messages: ChatMessage[],
  { model = MODELS.main, temperature = 0.3, maxTokens = 1500 } = {},
): Promise<T> {
  const res = await fetch(`${GROQ_URL}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: esRazonador(model) ? maxTokens + MARGEN_RAZONAMIENTO : maxTokens,
      response_format: { type: 'json_object' },
      ...(esRazonador(model) && { reasoning_effort: 'low' }),
    }),
  })

  if (!res.ok) throw await groqError(res, model)

  const data = await res.json()
  const choice = data.choices?.[0]
  if (choice?.finish_reason === 'length') console.warn('Respuesta de Groq cortada por max_tokens', model)
  const content = choice?.message?.content || '{}'
  try {
    return JSON.parse(content) as T
  } catch {
    console.error('JSON inválido de Groq', content)
    throw new Error('La IA respondió en un formato inesperado.')
  }
}

/** Transcribe audio a texto en español con Whisper. */
export async function transcribe(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file, file.name || 'audio.webm')
  form.append('model', MODELS.whisper)
  form.append('language', 'es')
  form.append('response_format', 'json')

  const res = await fetch(`${GROQ_URL}/audio/transcriptions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey()}` },
    body: form,
  })
  if (!res.ok) throw await groqError(res, MODELS.whisper)
  const data = await res.json()
  return (data.text ?? '').trim()
}

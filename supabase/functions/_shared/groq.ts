// Cliente mínimo de Groq (API compatible con OpenAI).
// Modelos configurables por secretos; revisen los vigentes en https://console.groq.com/docs/models
const GROQ_URL = 'https://api.groq.com/openai/v1'

export const MODELS = {
  main: Deno.env.get('GROQ_MODEL') ?? 'llama-3.3-70b-versatile',
  fast: Deno.env.get('GROQ_FAST_MODEL') ?? 'llama-3.1-8b-instant',
  whisper: Deno.env.get('GROQ_WHISPER_MODEL') ?? 'whisper-large-v3-turbo',
}

function apiKey() {
  const key = Deno.env.get('GROQ_API_KEY')
  if (!key) throw new Error('Falta el secreto GROQ_API_KEY')
  return key
}

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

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
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
    }),
  })

  if (!res.ok) {
    console.error('Groq error', res.status, await res.text())
    throw new Error('El servicio de IA no respondió. Intenta de nuevo en un momento.')
  }

  const data = await res.json()
  const content = data.choices?.[0]?.message?.content ?? '{}'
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
  if (!res.ok) {
    console.error('Whisper error', res.status, await res.text())
    throw new Error('No se pudo transcribir el audio.')
  }
  const data = await res.json()
  return (data.text ?? '').trim()
}

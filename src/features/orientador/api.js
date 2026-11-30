import { callFunction, supabase } from '@/lib/supabase'

/**
 * Envía la situación del usuario a la Edge Function `orientador`.
 * Contrato de respuesta: ver docs/contratos.md
 *
 * @param {{ mensaje: string, historial?: {role: 'user'|'assistant', content: string}[], estado?: string }} input
 */
export function consultarOrientador(input) {
  return callFunction('orientador', input)
}

/**
 * Manda un audio grabado a la Edge Function `transcribir` (Groq Whisper)
 * y regresa el texto en español.
 * @param {Blob} audioBlob
 * @returns {Promise<string>}
 */
export async function transcribirAudio(audioBlob) {
  const form = new FormData()
  const ext = audioBlob.type.includes('mp4') ? 'mp4' : 'webm'
  form.append('audio', audioBlob, `voz.${ext}`)

  const { data, error } = await supabase.functions.invoke('transcribir', { body: form })
  if (error) throw new Error('No pudimos entender el audio. Intenta de nuevo o escribe tu mensaje.')
  return data.texto
}

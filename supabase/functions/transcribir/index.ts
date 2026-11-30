// Edge Function: transcribir
// Recibe multipart/form-data con el campo "audio" y regresa { texto }.
import { corsHeaders, errorResponse, json } from '../_shared/cors.ts'
import { transcribe } from '../_shared/groq.ts'

const MAX_BYTES = 10 * 1024 * 1024 // 10 MB (~ varios minutos de audio)

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return errorResponse('Método no permitido', 405)

  try {
    const form = await req.formData()
    const audio = form.get('audio')
    if (!(audio instanceof File)) return errorResponse('No se recibió audio')
    if (audio.size > MAX_BYTES) return errorResponse('El audio es muy largo')

    const texto = await transcribe(audio)
    if (!texto) return errorResponse('No se escuchó nada. Intenta hablar más cerca del micrófono.')
    return json({ texto })
  } catch (err) {
    console.error(err)
    return errorResponse(err instanceof Error ? err.message : 'Error inesperado', 500)
  }
})

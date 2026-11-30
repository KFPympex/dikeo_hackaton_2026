import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/** true cuando .env.local tiene las variables de Supabase. */
export const isSupabaseConfigured = Boolean(url && anonKey)

if (!isSupabaseConfigured) {
  console.warn(
    '[Alza la Voz] Falta VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Copia .env.example a .env.local.',
  )
}

// Con valores de relleno para que la app cargue aunque no haya .env.local todavía.
export const supabase = createClient(
  url || 'http://localhost:54321',
  anonKey || 'public-anon-key-placeholder',
)

/**
 * Llama a una Edge Function de Supabase y regresa su JSON.
 * Lanza un Error con mensaje legible si algo falla.
 */
export async function callFunction(name, body) {
  const { data, error } = await supabase.functions.invoke(name, { body })
  if (error) {
    let message = error.message
    try {
      const detail = await error.context?.json?.()
      if (detail?.error) message = detail.error
    } catch {
      /* respuesta sin JSON */
    }
    throw new Error(message)
  }
  return data
}

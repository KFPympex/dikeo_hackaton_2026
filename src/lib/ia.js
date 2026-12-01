import { callFunction, isSupabaseConfigured } from '@/lib/supabase'

/**
 * IA de DIKEO (Edge Function `dikeo-ia`): adapta preguntas a la edad y
 * responde dudas. Si la IA no está disponible, la app sigue funcionando
 * con las preguntas originales.
 */

/** Grupos de edad: la IA adapta igual a todos los de un grupo (menos llamadas). */
export function grupoEdad(edad) {
  if (!edad) return null
  if (edad <= 9) return { id: 'peques', nombre: '6 a 9 años', representativa: 8 }
  if (edad <= 13) return { id: 'medianos', nombre: '10 a 13 años', representativa: 11 }
  return { id: 'grandes', nombre: '14 a 17 años', representativa: 15 }
}

const conLimite = (promesa, ms) =>
  Promise.race([promesa, new Promise((_, rechazar) => setTimeout(() => rechazar(new Error('La IA tardó demasiado')), ms))])

const leer = (clave) => {
  try {
    return JSON.parse(localStorage.getItem(clave))
  } catch {
    return null
  }
}
const guardar = (clave, valor) => {
  try {
    localStorage.setItem(clave, JSON.stringify(valor))
  } catch {
    /* sin almacenamiento */
  }
}

/**
 * Regresa las preguntas del banco reescritas para la edad (guardadas en el
 * dispositivo para no volver a pedirlas). Si falla, regresa las originales.
 * @returns {Promise<{ preguntas: object[], adaptadas: boolean }>}
 */
export async function preguntasParaEdad(banco, preguntas, edad) {
  const grupo = grupoEdad(edad)
  if (!grupo || !isSupabaseConfigured) return { preguntas, adaptadas: false }
  const clave = `dikeo:ia:preguntas:v1:${banco}:${grupo.id}`
  const guardadas = leer(clave)
  if (Array.isArray(guardadas) && guardadas.length === preguntas.length) return { preguntas: guardadas, adaptadas: true }
  try {
    const data = await conLimite(callFunction('dikeo-ia', { accion: 'adaptar_preguntas', edad: grupo.representativa, preguntas }), 12000)
    const nuevas = data?.preguntas
    const validas =
      Array.isArray(nuevas) &&
      nuevas.length === preguntas.length &&
      nuevas.every((p, i) => p?.pregunta && p.opciones?.length === preguntas[i].opciones.length && p.correcta === preguntas[i].correcta)
    if (!validas) return { preguntas, adaptadas: false }
    guardar(clave, nuevas)
    return { preguntas: nuevas, adaptadas: true }
  } catch (error) {
    console.warn('[DIKEO IA] Se usan las preguntas originales:', error.message)
    return { preguntas, adaptadas: false }
  }
}

/** Pregúntale a DIKEO: responde una duda con palabras para la edad. */
export async function preguntarDuda({ mensaje, historial, edad, tema }) {
  if (!isSupabaseConfigured) throw new Error('La IA no está configurada todavía.')
  return conLimite(callFunction('dikeo-ia', { accion: 'duda', mensaje, historial, edad: edad ?? 12, tema }), 20000)
}

/**
 * Revisa una respuesta abierta con la IA (con palabras para la edad).
 * Sin IA: acepta cualquier respuesta con al menos 3 palabras y muestra un ejemplo.
 * @returns {Promise<{ correcta: boolean, retro: string, conIA: boolean }>}
 */
export async function evaluarRespuesta({ pregunta, ideaClave, respuesta, edad }) {
  const palabras = respuesta.trim().split(/\s+/).filter(Boolean).length
  const local = {
    correcta: palabras >= 3,
    retro: palabras >= 3 ? '¡Gracias por tu respuesta! Compárala con el ejemplo de abajo.' : 'Escribe un poquito más: usa al menos 3 palabras.',
    conIA: false,
  }
  if (!isSupabaseConfigured || palabras < 2) return local
  try {
    const r = await conLimite(callFunction('dikeo-ia', { accion: 'evaluar_respuesta', pregunta, ideaClave, respuesta, edad: edad ?? 12 }), 15000)
    if (typeof r?.correcta !== 'boolean' || !r?.retro) return local
    return { correcta: r.correcta, retro: r.retro, conIA: true }
  } catch (error) {
    console.warn('[DIKEO IA] Revisión local:', error.message)
    return local
  }
}

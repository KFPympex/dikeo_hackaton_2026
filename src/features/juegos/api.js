import { callFunction, supabase } from '@/lib/supabase'

/**
 * Guarda una partida y suma XP al perfil. El servidor limita el XP máximo
 * por partida (función RPC `registrar_partida`), así nadie se infla el puntaje.
 * @returns {Promise<{ xp_ganado: number, xp_total: number }>}
 */
export async function registrarPartida({ gameId, score, total, xpMax }) {
  const xp = total > 0 ? Math.round((score / total) * xpMax) : 0
  const { data, error } = await supabase.rpc('registrar_partida', {
    p_game_id: gameId,
    p_score: score,
    p_total: total,
    p_xp: xp,
  })
  if (error) throw new Error(error.message)
  return data
}

/** Turno del juego Modo Mediador (Edge Function `mediador`). */
export function turnoMediador({ escenarioId, historial, mensaje }) {
  return callFunction('mediador', { escenarioId, historial, mensaje })
}

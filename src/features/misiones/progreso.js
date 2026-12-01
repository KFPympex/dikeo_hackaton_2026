import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useRef } from 'react'
import { useAuth } from '@/context/AuthProvider'
import { supabase } from '@/lib/supabase'
import { getJuego } from '@/features/juegos/catalogo'
import { registrarPartida } from '@/features/juegos/api'
import { UMBRAL_MISION, ZONAS } from './zonas'

/**
 * Progreso del Mapa de Misiones.
 *
 * - Con sesión: la fuente de verdad es la tabla `game_progress` de Supabase
 *   (la misma que usan los Juegos y que suma XP con `registrar_partida`).
 * - Sin sesión: el avance se guarda en este dispositivo (localStorage) y se
 *   sube a la cuenta en cuanto la persona inicia sesión.
 */

export const QUERY_PROGRESO = 'progreso-misiones'
const LS_INVITADO = 'dikeo:misiones:invitado:v1'

const leerLS = (clave, vacio) => {
  try {
    return JSON.parse(localStorage.getItem(clave)) ?? vacio
  } catch {
    return vacio
  }
}
const escribirLS = (clave, valor) => {
  try {
    localStorage.setItem(clave, JSON.stringify(valor))
  } catch {
    /* modo privado o almacenamiento lleno: el mapa sigue funcionando */
  }
}

/** Se queda con el mejor resultado de cada juego: { [gameId]: { score, total } } */
function mejorResultado(acc, { game_id, score, total }) {
  const previo = acc[game_id]
  if (!previo || score / total > previo.score / previo.total) acc[game_id] = { score, total }
  return acc
}

/** Guarda una partida de invitado en este dispositivo. */
export function guardarPartidaInvitado(gameId, score, total) {
  const actuales = leerLS(LS_INVITADO, {})
  escribirLS(LS_INVITADO, mejorResultado(actuales, { game_id: gameId, score, total }))
}

async function leerServidor(userId) {
  const { data, error } = await supabase.from('game_progress').select('game_id, score, total').eq('user_id', userId)
  if (error) throw new Error(error.message)
  return data.reduce(mejorResultado, {})
}

export const misionCompletada = (resultados, gameId) => {
  const r = resultados[gameId]
  return Boolean(r && r.total > 0 && r.score / r.total >= UMBRAL_MISION)
}

/**
 * Calcula el estado de cada zona a partir de los mejores resultados.
 * Estados: bloqueada · disponible · en_progreso · completada
 */
export function calcularZonas(resultados) {
  let anteriorCompleta = true
  const zonas = ZONAS.map((zona) => {
    // Orden de la lección: preguntas y práctica primero; el juego principal al final
    const lista = zona.juego ? [...zona.misiones, { id: zona.juego, principal: true }] : zona.misiones
    const zonaAbierta = anteriorCompleta
    let obligatoriasPrevias = true // ¿ya terminó todas las obligatorias anteriores?
    const misiones = lista.map((m) => {
      const juego = getJuego(m.id)
      const hecha = misionCompletada(resultados, m.id)
      // Una misión se abre cuando terminaste las obligatorias que van antes (las opcionales siempre)
      const bloqueada = !zonaAbierta || (!m.opcional && !obligatoriasPrevias)
      if (!m.opcional && !hecha) obligatoriasPrevias = false
      return { ...m, titulo: juego?.titulo ?? m.id, icono: juego?.icono, xpMax: juego?.xpMax ?? 0, hecha, bloqueada }
    })
    const hechas = misiones.filter((m) => m.hecha).length
    const obligatoriasListas = misiones.every((m) => m.opcional || m.hecha)

    let estado = 'disponible'
    if (!anteriorCompleta) estado = 'bloqueada'
    else if (obligatoriasListas) estado = 'completada'
    else if (hechas > 0) estado = 'en_progreso'

    anteriorCompleta = estado === 'completada'
    return {
      ...zona,
      misiones,
      estado,
      hechas,
      total: misiones.length,
      xp: misiones.reduce((s, m) => s + m.xpMax, 0),
      // La siguiente: la primera obligatoria abierta sin terminar (o cualquiera pendiente)
      siguienteMision:
        misiones.find((m) => !m.hecha && !m.bloqueada && !m.opcional) ?? misiones.find((m) => !m.hecha && !m.bloqueada) ?? null,
      juegoPendiente: !zona.juego, // la lección todavía no tiene su juego principal
    }
  })

  // XP calculado con el mejor resultado de cada misión (lo usan los invitados)
  const xpCalculado = Object.entries(resultados).reduce((suma, [id, r]) => {
    const juego = getJuego(id)
    return juego && r.total > 0 ? suma + Math.round((r.score / r.total) * Math.min(juego.xpMax, 100)) : suma
  }, 0)
  const misionesHechas = zonas.reduce((s, z) => s + z.hechas, 0)
  const misionesTotales = zonas.reduce((s, z) => s + z.total, 0)

  const indiceActual = zonas.findIndex((z) => z.estado === 'disponible' || z.estado === 'en_progreso')
  const actual = indiceActual === -1 ? zonas.length - 1 : indiceActual
  const completadas = zonas.filter((z) => z.estado === 'completada').length
  return { zonas, actual, completadas, todoCompleto: completadas === zonas.length, xpCalculado, misionesHechas, misionesTotales, resultados }
}

/** Hook principal del mapa. */
export function useProgresoMisiones() {
  const { user, loading, profile } = useAuth()
  const userId = user?.id ?? null

  const query = useQuery({
    queryKey: [QUERY_PROGRESO, userId ?? 'invitado'],
    queryFn: () => (userId ? leerServidor(userId) : leerLS(LS_INVITADO, {})),
    enabled: !loading,
    staleTime: 0,
  })

  const estado = useMemo(() => calcularZonas(query.data ?? {}), [query.data])
  // Con sesión manda el XP del perfil (el servidor lo valida); como invitado, el calculado
  const xp = userId ? (profile?.xp ?? estado.xpCalculado) : estado.xpCalculado
  return { ...estado, xp, cargando: loading || query.isLoading, error: query.error, recargar: query.refetch, userId }
}

/**
 * Al iniciar sesión, sube a la cuenta lo que se jugó como invitado.
 * Se usa UNA sola vez en la app (AppLayout).
 */
export function useSincronizarInvitado() {
  const { user, refreshProfile } = useAuth()
  const queryClient = useQueryClient()
  const userId = user?.id ?? null
  const sincronizando = useRef(false)
  useEffect(() => {
    if (!userId || sincronizando.current) return
    const pendientes = Object.entries(leerLS(LS_INVITADO, {}))
    if (pendientes.length === 0) return
    sincronizando.current = true
    ;(async () => {
      for (const [gameId, { score, total }] of pendientes) {
        const juego = getJuego(gameId)
        if (!juego) continue
        try {
          await registrarPartida({ gameId, score, total, xpMax: juego.xpMax })
        } catch {
          return // se reintenta en la siguiente visita
        }
      }
      localStorage.removeItem(LS_INVITADO)
      queryClient.invalidateQueries({ queryKey: [QUERY_PROGRESO] })
      refreshProfile()
    })().finally(() => {
      sincronizando.current = false
    })
  }, [userId, queryClient, refreshProfile])
}

/** Lo último que vio la persona en el mapa (para animar desbloqueos al volver). */
export function leerVisto(userId) {
  return leerLS(`dikeo:misiones:visto:${userId ?? 'invitado'}`, null)
}
export function guardarVisto(userId, visto) {
  escribirLS(`dikeo:misiones:visto:${userId ?? 'invitado'}`, visto)
}

import { useQueryClient } from '@tanstack/react-query'
import confetti from 'canvas-confetti'
import { CircleCheck, Map as MapIcon, RotateCcw, Sparkles, Star } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, cx, Mascota } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import { guardarPartidaInvitado, QUERY_PROGRESO } from '@/features/misiones/progreso'
import { UMBRAL_MISION } from '@/features/misiones/zonas'
import { registrarPartida } from '../api'

export default function GameResult({ juego, resultado, onReintentar, mision }) {
  const { user, loading, refreshProfile } = useAuth()
  const queryClient = useQueryClient()
  const [xpGanado, setXpGanado] = useState(null)
  const guardado = useRef(false)
  const { score, total } = resultado
  const porcentaje = total ? Math.round((score / total) * 100) : 0

  // Confeti una sola vez al mostrar el resultado
  useEffect(() => {
    if (porcentaje >= 60) confetti({ particleCount: 140, spread: 90, origin: { y: 0.6 }, colors: ['#354f98', '#ce6d33', '#ffb83d', '#19d3b8', '#ffffff'] })
  }, [porcentaje])

  // Guarda la partida una sola vez (el ref evita duplicados al re-renderizar)
  // Con sesión va a Supabase; sin sesión, a este dispositivo. En ambos casos
  // se refresca el Mapa de Misiones para que desbloquee lo que corresponda.
  useEffect(() => {
    if (loading || guardado.current) return
    guardado.current = true
    const refrescarMapa = () => queryClient.invalidateQueries({ queryKey: [QUERY_PROGRESO] })
    if (!user) {
      guardarPartidaInvitado(juego.id, score, total)
      refrescarMapa()
      return
    }
    registrarPartida({ gameId: juego.id, score, total, xpMax: juego.xpMax })
      .then((r) => {
        setXpGanado(r.xp_ganado)
        refreshProfile()
      })
      .catch(() => setXpGanado(0))
      .finally(refrescarMapa)
  }, [user, loading, juego, score, total, refreshProfile, queryClient])

  const misionLograda = total > 0 && score / total >= UMBRAL_MISION
  const nEstrellas = porcentaje >= 90 ? 3 : porcentaje >= 75 ? 2 : porcentaje >= 60 ? 1 : 0
  // Invitados: el mismo cálculo que hace el servidor (sin el límite diario)
  const xpMostrado = user ? xpGanado : Math.round((score / Math.max(total, 1)) * Math.min(juego.xpMax, 100))

  return (
    <div className="space-y-5 text-center">
      <div className="relative mx-auto w-36">
        <div className="absolute inset-x-4 bottom-0 h-4 rounded-[50%] bg-black/15 blur-sm" />
        <Mascota pose={misionLograda ? 'saluda' : 'curioso'} className="animate-rebote relative w-full" />
      </div>

      <div className="flex justify-center gap-2" aria-label={`${nEstrellas} de 3 estrellas`}>
        {[1, 2, 3].map((k) => (
          <motion.span
            key={k}
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.25 + k * 0.18, type: 'spring', stiffness: 300, damping: 14 }}
          >
            <Star className={cx('size-12 sm:size-14', k <= nEstrellas ? 'fill-sol text-amber-500 drop-shadow' : 'fill-slate-100 text-slate-200')} />
          </motion.span>
        ))}
      </div>

      <div>
        <h2 className="text-4xl font-bold text-navy">
          {porcentaje >= 90 ? '¡Increíble!' : porcentaje >= 75 ? '¡Muy bien!' : misionLograda ? '¡Lo lograste!' : '¡Casi lo logras!'}
        </h2>
        <p className="mt-1 text-lg">
          Acertaste <b className="text-navy">{score}</b> de <b className="text-navy">{total}</b>
          {!misionLograda && ` · necesitas ${Math.round(UMBRAL_MISION * 100)} % para completar la misión`}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {mision && misionLograda && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-4 py-1.5 font-display font-semibold text-emerald-700"><CircleCheck className="size-4" /> ¡Misión completada!</span>
        )}
        {xpMostrado !== null && xpMostrado > 0 && (
          <span className="flex items-center gap-1 rounded-full bg-sol-soft px-4 py-1.5 font-display font-semibold text-amber-700 ring-2 ring-sol/30">
            <Sparkles className="size-4" /> +{xpMostrado} XP
          </span>
        )}
      </div>

      {!user && (
        <p className="text-sm">
          Tu avance quedó guardado en este dispositivo.{' '}
          <Link to="/login" className="font-bold text-dikeo-naranja hover:underline">
            Guárdalo en una cuenta
          </Link>
        </p>
      )}

      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        {misionLograda ? (
          <>
            <Link
              to="/misiones"
              className="btn-juego inline-flex items-center justify-center gap-2 rounded-full bg-dikeo-naranja px-7 py-3.5 font-display text-lg font-semibold text-white [--sombra:#9c4a1c]"
            >
              <MapIcon className="size-5" /> Volver al mapa
            </Link>
            <Button variant="outline" size="lg" onClick={onReintentar}>
              <RotateCcw className="size-5" /> Jugar otra vez
            </Button>
          </>
        ) : (
          <>
            <Button size="lg" onClick={onReintentar}>
              <RotateCcw className="size-5" /> Intentar de nuevo
            </Button>
            <Link
              to="/misiones"
              className="btn-juego inline-flex items-center justify-center gap-2 rounded-full border-2 border-dikeo-azul/15 bg-white px-7 py-3.5 font-display text-lg font-semibold text-dikeo-azul [--sombra:rgb(53_79_152/0.18)]"
            >
              <MapIcon className="size-5" /> Volver al mapa
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

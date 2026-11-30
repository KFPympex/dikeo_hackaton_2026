import confetti from 'canvas-confetti'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import { registrarPartida } from '../api'

export default function GameResult({ juego, resultado, onReintentar }) {
  const { user, refreshProfile } = useAuth()
  const [xpGanado, setXpGanado] = useState(null)
  const guardado = useRef(false)
  const { score, total } = resultado
  const porcentaje = total ? Math.round((score / total) * 100) : 0

  // Confeti una sola vez al mostrar el resultado
  useEffect(() => {
    if (porcentaje >= 60) confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } })
  }, [porcentaje])

  // Guarda la partida una sola vez (el ref evita duplicados al re-renderizar)
  useEffect(() => {
    if (!user || guardado.current) return
    guardado.current = true
    registrarPartida({ gameId: juego.id, score, total, xpMax: juego.xpMax })
      .then((r) => {
        setXpGanado(r.xp_ganado)
        refreshProfile()
      })
      .catch(() => setXpGanado(0))
  }, [user, juego, score, total, refreshProfile])

  return (
    <Card className="space-y-4 text-center">
      <p className="text-5xl">{porcentaje >= 80 ? '🏆' : porcentaje >= 60 ? '🎉' : '💪'}</p>
      <h2 className="text-2xl font-bold text-navy">
        {score} de {total}
      </h2>
      <p className="text-slate-600">
        {porcentaje >= 80 ? '¡Excelente! Conoces muy bien tus derechos.' : porcentaje >= 60 ? '¡Bien hecho!' : 'Cada intento cuenta. ¡Inténtalo otra vez!'}
      </p>
      {user ? (
        xpGanado !== null && <p className="font-semibold text-turquesa-dark">+{xpGanado} XP</p>
      ) : (
        <p className="text-sm text-slate-500">
          <Link to="/login" className="font-semibold text-turquesa-dark hover:underline">
            Inicia sesión
          </Link>{' '}
          para guardar tu XP e insignias.
        </p>
      )}
      <div className="flex justify-center gap-2">
        <Button onClick={onReintentar}>Jugar otra vez</Button>
        <Link to="/juegos">
          <Button variant="outline">Más juegos</Button>
        </Link>
      </div>
    </Card>
  )
}

import { ArrowLeft } from 'lucide-react'
import { Suspense, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Spinner } from '@/components/ui'
import NotFoundPage from '@/pages/NotFoundPage'
import { getJuego } from './catalogo'
import GameResult from './components/GameResult'

/** Contenedor común: carga el juego, y al terminar muestra resultado y guarda XP. */
export default function GamePage() {
  const { gameId } = useParams()
  const juego = getJuego(gameId)
  const [resultado, setResultado] = useState(null)
  const [partida, setPartida] = useState(0) // cambia la key para reiniciar el juego

  if (!juego) return <NotFoundPage />
  const Juego = juego.component

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/juegos" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-600 hover:text-navy">
        <ArrowLeft className="size-4" /> Juegos
      </Link>
      <h1 className="mb-6 text-2xl font-bold text-navy">
        {juego.emoji} {juego.titulo}
      </h1>

      {resultado ? (
        <GameResult
          juego={juego}
          resultado={resultado}
          onReintentar={() => {
            setResultado(null)
            setPartida((p) => p + 1)
          }}
        />
      ) : (
        <Suspense fallback={<Spinner />}>
          <Juego key={partida} onFinish={setResultado} />
        </Suspense>
      )}
    </div>
  )
}

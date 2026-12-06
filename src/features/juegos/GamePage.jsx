import { ArrowLeft, Lock, LogIn, UserRound } from 'lucide-react'
import { Suspense, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { ACCENTS, cx, Mascota, Spinner } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import { useProgresoMisiones } from '@/features/misiones/progreso'
import { esJuegoFinal, ZONAS } from '@/features/misiones/zonas'
import NotFoundPage from '@/pages/NotFoundPage'
import { getJuego } from './catalogo'
import GameResult from './components/GameResult'
import MarcoAmplio from './components/MarcoAmplio'
import { IconoDato } from '@/components/Icono'

/** Pantalla de una misión: carga el juego y al terminar muestra el resultado. */
export default function GamePage() {
  const { gameId } = useParams()
  const [params] = useSearchParams()
  const juego = getJuego(gameId)
  const [resultado, setResultado] = useState(null)
  const [partida, setPartida] = useState(0) // cambia la key para reiniciar el juego
  const progreso = useProgresoMisiones()
  const { user, loading: cargandoSesion } = useAuth()
  const location = useLocation()

  if (!juego) return <NotFoundPage />
  const Juego = juego.component
  // La zona viene en la URL o se deduce de la misión
  const zona = ZONAS.find((z) => z.id === params.get('mision')) ?? ZONAS.find((z) => z.juego === gameId || z.misiones.some((m) => m.id === gameId))
  const a = ACCENTS[zona?.acento ?? 'violeta']
  // Las misiones van en orden: si esta todavía no se abre, se avisa qué falta
  const zonaProgreso = progreso.zonas.find((z) => z.id === zona?.id)
  const mision = zonaProgreso?.misiones.find((m) => m.id === gameId)
  const bloqueada = !progreso.cargando && mision?.bloqueada && !resultado
  const pendiente = zonaProgreso?.siguienteMision
  // Los juegos finales de cada zona son solo para cuentas registradas
  const requiereCuenta = esJuegoFinal(gameId) && !user && !cargandoSesion

  return (
    <div className={cx('mx-auto', juego.ancho === 'amplio' ? 'max-w-5xl' : 'max-w-2xl')}>
      <Link
        to={zona ? `/misiones?zona=${zona.id}` : '/misiones'}
        className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-display font-semibold text-dikeo-azul shadow-soft transition hover:-translate-x-0.5"
      >
        <ArrowLeft className="size-4" /> Volver al mapa
      </Link>

      <header className={cx('relative mb-5 overflow-hidden rounded-[2rem] bg-gradient-to-br p-5 pr-28 text-white shadow-lift', a.tile)}>
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-50" />
        <Mascota pose="curioso" className="absolute -right-1 -bottom-3 w-28" />
        {zona && (
          <p className="relative inline-block rounded-full bg-white/20 px-3 py-0.5 font-display text-sm font-semibold ring-2 ring-white/25">
            Zona {zona.numero} · {zona.nombre}
          </p>
        )}
        <h1 className="relative mt-2 flex items-center gap-2 text-3xl font-bold drop-shadow-sm">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/20 ring-2 ring-white/30"><IconoDato n={juego.icono} className="size-7" /></span> {juego.titulo}
        </h1>
        <p className="relative mt-1 max-w-sm text-white/90">{juego.descripcion}</p>
      </header>

      <div className={cx('tarjeta', juego.ancho === 'amplio' ? 'p-2 sm:p-4' : 'p-4 sm:p-6')}>
        {requiereCuenta ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-dikeo-azul/10 text-dikeo-azul">
              <UserRound className="size-8" />
            </span>
            <h2 className="text-2xl font-bold text-navy">El juego de la lección es para quienes tienen cuenta</h2>
            <p className="max-w-sm">
              Crea tu cuenta (o entra) para jugarlo, guardar tus estrellas y desbloquear la siguiente zona. Las preguntas y la práctica sí
              puedes hacerlas sin cuenta.
            </p>
            <Link
              to="/login"
              state={{ desde: location.pathname + location.search }}
              className="btn-juego inline-flex items-center gap-2 rounded-full bg-dikeo-naranja px-6 py-3 font-display text-lg font-semibold text-white [--sombra:#9c4a1c]"
            >
              <LogIn className="size-5" /> Crear cuenta o entrar
            </Link>
          </div>
        ) : bloqueada ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-slate-100 text-slate-400">
              <Lock className="size-8" />
            </span>
            <h2 className="text-2xl font-bold text-navy">Esta misión todavía está bloqueada</h2>
            <p className="max-w-sm">
              {zonaProgreso?.estado === 'bloqueada'
                ? 'Primero completa la zona anterior en el mapa.'
                : 'Termina primero las preguntas y la práctica de esta lección, en orden.'}
            </p>
            {pendiente && zonaProgreso?.estado !== 'bloqueada' && (
              <Link
                to={`/juegos/${pendiente.id}?mision=${zona.id}`}
                className="btn-juego inline-flex items-center gap-2 rounded-full bg-dikeo-naranja px-6 py-3 font-display text-lg font-semibold text-white [--sombra:#9c4a1c]"
              >
                Ir a: {pendiente.titulo}
              </Link>
            )}
          </div>
        ) : resultado ? (
          <GameResult
            juego={juego}
            resultado={resultado}
            mision={zona?.id ?? null}
            onReintentar={() => {
              setResultado(null)
              setPartida((p) => p + 1)
            }}
          />
        ) : (
          <Suspense fallback={<Spinner label="Preparando la misión…" />}>
            {juego.lienzo ? (
              <MarcoAmplio>
                <Juego key={partida} onFinish={setResultado} {...juego.props} />
              </MarcoAmplio>
            ) : (
              <Juego key={partida} onFinish={setResultado} {...juego.props} />
            )}
          </Suspense>
        )}
      </div>
    </div>
  )
}

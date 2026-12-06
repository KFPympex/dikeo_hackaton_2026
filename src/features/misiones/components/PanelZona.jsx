import { Check, Gamepad2, Hammer, Lock, Medal, Play, RotateCcw, Sparkles, Star, X } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthProvider'
import { cx } from '@/components/ui'
import { ETIQUETA_ESTADO, ICONOS } from '../escena/iconos'
import { IconoDato } from '@/components/Icono'

const TONO_ESTADO = {
  bloqueada: 'bg-slate-200 text-slate-600',
  disponible: 'bg-dikeo-naranja-soft text-dikeo-naranja',
  en_progreso: 'bg-dikeo-azul/10 text-dikeo-azul',
  completada: 'bg-amber-100 text-amber-700',
}

const NIVEL = { Fácil: 1, Media: 2, Difícil: 3 }

/**
 * Panel con la información de la zona elegida (HTML encima del 3D).
 * En celular aparece abajo; en escritorio, a la derecha.
 */
export default function PanelZona({ zona, zonaAnterior, onCerrar }) {
  const Icono = ICONOS[zona.icono]
  const bloqueada = zona.estado === 'bloqueada'
  const siguiente = zona.siguienteMision
  const destino = siguiente ?? zona.misiones[0]

  return (
    <motion.section
      key={zona.id}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      aria-labelledby="panel-zona-titulo"
      className="absolute inset-x-2 bottom-2 z-30 max-h-[60%] overflow-y-auto overscroll-contain rounded-3xl bg-white p-4 shadow-lift ring-1 ring-slate-200/70 backdrop-blur sm:inset-x-3 sm:bottom-3 sm:p-5 md:inset-x-auto md:top-3 md:right-3 md:bottom-3 md:max-h-none md:w-[360px]"
    >
      <button
        type="button"
        onClick={onCerrar}
        className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
        aria-label="Cerrar panel"
      >
        <X className="size-4" />
      </button>

      <div className="flex items-center gap-3 pr-10">
        <div
          className={cx(
            'grid size-12 shrink-0 place-items-center rounded-2xl text-white shadow-soft',
            bloqueada ? 'bg-slate-400' : 'bg-gradient-to-br from-dikeo-azul to-dikeo-azul-dark',
          )}
        >
          {bloqueada ? <Lock className="size-6" /> : <Icono className="size-6" />}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-wide text-dikeo-naranja uppercase">
            Zona {zona.numero} · {zona.lugar}
          </p>
          <h2 id="panel-zona-titulo" className="truncate font-display text-xl font-extrabold text-navy">
            {zona.nombre}
          </h2>
        </div>
      </div>

      <span className={cx('mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold', TONO_ESTADO[zona.estado])}>
        {zona.estado === 'completada' && <Medal className="size-3.5" />}
        {ETIQUETA_ESTADO[zona.estado]}
      </span>

      <p className="mt-2 text-sm leading-relaxed text-slate-600">{zona.descripcion}</p>

      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl bg-slate-50 p-2.5">
          <dt className="text-[11px] font-semibold text-slate-500">Misiones</dt>
          <dd className="font-display text-lg font-extrabold text-navy">
            {zona.hechas}/{zona.total}
          </dd>
        </div>
        <div className="rounded-2xl bg-slate-50 p-2.5">
          <dt className="text-[11px] font-semibold text-slate-500">Dificultad</dt>
          <dd className="flex flex-col items-center">
            <span className="flex gap-0.5 pt-1" aria-hidden>
              {[1, 2, 3].map((n) => (
                <Star key={n} className={cx('size-3.5', n <= NIVEL[zona.dificultad] ? 'fill-dikeo-naranja text-dikeo-naranja' : 'text-slate-300')} />
              ))}
            </span>
            <span className="text-xs font-bold text-navy">{zona.dificultad}</span>
          </dd>
        </div>
        <div className="rounded-2xl bg-sol-soft p-2.5">
          <dt className="text-[11px] font-semibold text-amber-700">Recompensa</dt>
          <dd className="font-display text-lg font-extrabold text-amber-700">{zona.xp} XP</dd>
        </div>
      </dl>

      {/* Botón siempre visible, aunque el panel tenga scroll */}
      <div className="sticky -bottom-4 z-10 -mx-4 mt-3 bg-gradient-to-t from-white via-white to-white/0 px-4 pt-3 pb-4 sm:-bottom-5 sm:-mx-5 sm:px-5 sm:pb-5">
        {bloqueada ? (
          <p className="flex items-center gap-2 rounded-2xl bg-slate-100 p-3 text-sm font-semibold text-slate-600">
            <Lock className="size-4 shrink-0" />
            Completa la zona {zonaAnterior?.numero} ({zonaAnterior?.nombre}) para desbloquearla.
          </p>
        ) : (
          <Link
            to={`/juegos/${destino.id}?mision=${zona.id}`}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-dikeo-naranja px-5 py-3.5 font-display text-lg font-extrabold text-white shadow-lift transition hover:-translate-y-0.5 hover:bg-[#b85d28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dikeo-azul"
          >
            {siguiente ? <Play className="size-5 fill-white" /> : <RotateCcw className="size-5" />}
            {siguiente ? 'Iniciar misión' : 'Repetir misión'}
          </Link>
        )}
      </div>

      {/* Paso a paso: preguntas y práctica en orden; el juego al final */}
      <p className="mt-4 mb-1.5 px-1 font-display text-sm font-semibold text-slate-400">Tu ruta en esta lección</p>
      <ol className="space-y-1.5">
        {zona.misiones
          .filter((m) => !m.principal)
          .map((m, i) => {
            const fila = (
              <>
                <span
                  className={cx(
                    'grid size-7 shrink-0 place-items-center rounded-full font-display text-xs font-bold',
                    m.hecha ? 'bg-emerald-500 text-white' : m.bloqueada ? 'bg-slate-200 text-slate-400' : 'bg-dikeo-naranja text-white',
                  )}
                >
                  {m.hecha ? <Check className="size-4" /> : m.bloqueada ? <Lock className="size-3.5" /> : m.opcional ? <Star className="size-3.5 fill-current" /> : i + 1}
                </span>
                <IconoDato n={m.icono} className={cx('size-4 shrink-0', m.bloqueada ? 'text-slate-300' : 'text-dikeo-azul')} />
                <span
                  className={cx(
                    'min-w-0 flex-1 font-semibold',
                    m.hecha ? 'text-slate-500 line-through decoration-slate-300' : m.bloqueada ? 'text-slate-400' : 'text-navy',
                  )}
                >
                  {m.titulo}
                </span>
                {m.opcional && (
                  <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-violeta-soft px-2 py-0.5 text-[10px] font-bold text-violeta">
                    <Sparkles className="size-3" /> Bonus{m.id === 'modo-mediador' ? ' IA' : ''}
                  </span>
                )}
                <span className="shrink-0 text-xs font-bold text-amber-600">+{m.xpMax}</span>
              </>
            )
            const clases = 'flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm'
            return (
              <li key={m.id}>
                {m.bloqueada ? (
                  <div className={clases}>{fila}</div>
                ) : (
                  <Link to={`/juegos/${m.id}?mision=${zona.id}`} className={cx(clases, 'transition hover:bg-slate-50')}>
                    {fila}
                  </Link>
                )}
              </li>
            )
          })}
      </ol>

      {/* Juego principal de la lección (o su espacio reservado) */}
      <JuegoDeLeccion zona={zona} />

    </motion.section>
  )
}

/** Tarjeta del juego principal de la zona; si aún no existe, muestra el espacio reservado. */
function JuegoDeLeccion({ zona }) {
  const { user } = useAuth()
  const juego = zona.misiones.find((m) => m.principal)
  const bloqueada = juego?.bloqueada ?? zona.estado === 'bloqueada'

  if (!juego) {
    return (
      <div className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-slate-200 text-slate-400">
          <Hammer className="size-6" />
        </span>
        <span>
          <span className="block font-display text-xs font-semibold tracking-wide text-slate-400 uppercase">Juego de la lección</span>
          <span className="block font-display text-base font-semibold text-slate-500">¡Muy pronto! Lo estamos construyendo.</span>
        </span>
      </div>
    )
  }

  const contenido = (
    <>
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/20 text-3xl ring-2 ring-white/30"><IconoDato n={juego.icono} className="size-8" /></span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 font-display text-xs font-semibold tracking-wide text-white/80 uppercase">
          <Gamepad2 className="size-3.5" /> Juego de la lección
        </span>
        <span className="block font-display text-lg leading-tight font-semibold">{juego.titulo}</span>
        <span className="text-xs font-bold text-white/85">
          {!user && !bloqueada
            ? 'Crea tu cuenta para jugarlo'
            : juego.hecha
            ? 'Completado'
            : bloqueada && zona.estado !== 'bloqueada'
              ? 'Se desbloquea al terminar las preguntas y la práctica'
              : `+${juego.xpMax} XP`}
        </span>
      </span>
      {!bloqueada && (
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-dikeo-azul">
          {!user ? <Lock className="size-5" /> : juego.hecha ? <RotateCcw className="size-5" /> : <Play className="size-5 fill-dikeo-azul" />}
        </span>
      )}
    </>
  )
  const clases = cx(
    'mt-4 flex items-center gap-3 rounded-2xl p-3 text-white shadow-soft',
    bloqueada ? 'bg-slate-400' : 'bg-gradient-to-br from-dikeo-azul to-[#4f6fd0] transition hover:-translate-y-0.5',
  )
  if (!bloqueada && !user) {
    return (
      <Link to="/login" state={{ desde: `/juegos/${juego.id}?mision=${zona.id}` }} className={clases}>
        {contenido}
      </Link>
    )
  }
  return bloqueada ? (
    <div className={clases}>{contenido}</div>
  ) : (
    <Link to={`/juegos/${juego.id}?mision=${zona.id}`} className={clases}>
      {contenido}
    </Link>
  )
}

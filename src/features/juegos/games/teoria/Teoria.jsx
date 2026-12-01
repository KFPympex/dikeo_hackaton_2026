import { ArrowLeft, ArrowRight, BookOpen, Check, Lightbulb, Sparkles } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { ACCENTS, cx, Mascota } from '@/components/ui'
import { TEORIA } from './temas'
import { IconoDato } from '@/components/Icono'

const POSES = ['saluda', 'curioso', 'principal']

/** Nube decorativa del fondo. */
function Nube({ className }) {
  return (
    <svg viewBox="0 0 120 60" className={className} fill="#fff" aria-hidden>
      <circle cx="35" cy="38" r="20" />
      <circle cx="60" cy="28" r="26" />
      <circle cx="88" cy="38" r="20" />
      <rect x="30" y="38" width="62" height="20" rx="10" />
    </svg>
  )
}

/**
 * Teoría en tarjetas informativas: lo que hay que saber antes de contestar
 * las preguntas de la lección. Se completa al leer todas las tarjetas.
 */
export default function Teoria({ tema, onFinish }) {
  const datos = TEORIA[tema]
  const tarjetas = datos.tarjetas
  const [i, setI] = useState(0)
  const [vistas, setVistas] = useState(() => new Set([0]))
  const [direccion, setDireccion] = useState(1)
  const a = ACCENTS[datos.color] ?? ACCENTS.celeste
  const tarjeta = tarjetas[i]
  const ultima = i === tarjetas.length - 1

  function ir(n) {
    setDireccion(n > i ? 1 : -1)
    setI(n)
    setVistas((v) => new Set(v).add(n))
  }

  return (
    <div className="relative -m-4 overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-[#7cc7ff] via-[#b5e1ff] to-[#e9f6ff] p-4 pb-5 sm:-m-6 sm:p-6">
      <Nube className="pointer-events-none absolute -top-2 -left-6 w-36 opacity-70" />
      <Nube className="pointer-events-none absolute top-24 -right-8 w-40 opacity-60" />
      <Nube className="pointer-events-none absolute bottom-2 left-1/3 w-32 opacity-50" />

      <div className="relative mb-3 flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 font-display text-sm font-semibold text-dikeo-azul shadow-soft">
          <BookOpen className="size-4" /> Lección: {datos.titulo}
        </p>
        <span className="rounded-full bg-white/80 px-3 py-1 font-display text-sm font-semibold text-dikeo-azul shadow-soft">
          {i + 1}/{tarjetas.length}
        </span>
      </div>

      {/* Tarjeta */}
      <div className="relative min-h-[430px]">
        <AnimatePresence mode="popLayout" custom={direccion}>
          <motion.article
            key={i}
            custom={direccion}
            initial={{ opacity: 0, x: direccion * 60, rotate: direccion * 3 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={{ opacity: 0, x: direccion * -60, rotate: direccion * -3 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70 && !ultima) ir(i + 1)
              else if (info.offset.x > 70 && i > 0) ir(i - 1)
            }}
            className="relative mx-auto mt-5 max-w-md rounded-[2rem] border-[6px] border-[#8fd46c] bg-white px-5 pt-8 pb-5 shadow-lift"
          >
            {/* Listón con el título (como en un libro de cuentos) */}
            <span className="absolute -top-5 left-1/2 -translate-x-1/2 rounded-full border-4 border-white bg-gradient-to-b from-[#7ed957] to-[#4caf50] px-5 py-1.5 font-display text-base font-semibold whitespace-nowrap text-white shadow-soft">
              {tarjeta.etiqueta}
            </span>

            {/* Ilustración */}
            <div className={cx('relative grid h-36 place-items-center overflow-hidden rounded-3xl bg-gradient-to-br', a.tile)}>
              <div className="bg-dots absolute inset-0 opacity-50" />
              <span className="relative grid size-24 place-items-center rounded-full bg-white/85 text-dikeo-azul shadow-lift"><IconoDato n={tarjeta.icono} className="size-14" /></span>
              <Mascota pose={POSES[i % POSES.length]} className="absolute -right-1 -bottom-3 w-20" />
            </div>

            <h2 className="mt-4 text-center text-2xl leading-tight font-bold text-navy">{tarjeta.titulo}</h2>
            <ul className="mt-3 space-y-2">
              {tarjeta.puntos.map((p) => (
                <li key={p} className="flex gap-2 text-[15px] font-semibold text-slate-700">
                  <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-dikeo-naranja text-white">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>

            {tarjeta.ejemplo && (
              <p className="mt-3 rounded-2xl bg-celeste-soft p-3 text-sm text-navy">
                <b className="font-display">Por ejemplo:</b> {tarjeta.ejemplo}
              </p>
            )}
            {tarjeta.dato && (
              <p className="mt-3 flex gap-2 rounded-2xl bg-sol-soft p-3 text-sm text-amber-900">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" />
                <span>
                  <b className="font-display">¿Sabías que...?</b> {tarjeta.dato}
                </span>
              </p>
            )}
          </motion.article>
        </AnimatePresence>
      </div>

      {/* Puntos de avance */}
      <div className="relative mt-4 flex justify-center gap-1.5" aria-hidden>
        {tarjetas.map((_, n) => (
          <span key={n} className={cx('h-2.5 rounded-full transition-all', n === i ? 'w-7 bg-dikeo-naranja' : vistas.has(n) ? 'w-2.5 bg-white' : 'w-2.5 bg-white/50')} />
        ))}
      </div>

      {/* Navegación */}
      <div className="relative mt-4 flex gap-3">
        <button
          type="button"
          onClick={() => ir(i - 1)}
          disabled={i === 0}
          className="btn-juego grid size-14 shrink-0 place-items-center rounded-full bg-white text-dikeo-azul [--sombra:rgb(53_79_152/0.2)] disabled:opacity-40"
          aria-label="Tarjeta anterior"
        >
          <ArrowLeft className="size-6" />
        </button>
        {ultima ? (
          <button
            type="button"
            onClick={() => onFinish({ score: tarjetas.length, total: tarjetas.length })}
            className="btn-juego flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#7ed957] to-[#4caf50] font-display text-lg font-semibold text-white [--sombra:#2e7d32]"
          >
            <Sparkles className="size-5" /> ¡Listo! Ir a las preguntas
          </button>
        ) : (
          <button
            type="button"
            onClick={() => ir(i + 1)}
            className="btn-juego flex flex-1 items-center justify-center gap-2 rounded-full bg-dikeo-naranja font-display text-lg font-semibold text-white [--sombra:#9c4a1c]"
          >
            Entendido <ArrowRight className="size-5" />
          </button>
        )}
      </div>
    </div>
  )
}

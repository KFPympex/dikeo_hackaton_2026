import confetti from 'canvas-confetti'
import { Lightbulb, RotateCcw } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { cx, Mascota } from '@/components/ui'
import { PARES } from './pares'
import { IconoDato } from '@/components/Icono'

const barajar = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Emparejar cartas: une cada situación con la decisión responsable.
 * Al hacer un par, DIKEO explica por qué es una buena decisión.
 * Puntaje: completar todo siempre aprueba; con menos intentos, más estrellas.
 */
export default function Emparejar({ tema, onFinish }) {
  const datos = PARES[tema]
  const [cartas] = useState(() =>
    barajar(
      datos.pares.flatMap((p, par) => [
        { id: `${par}s`, par, tipo: 'situacion', texto: p.situacion, icono: p.icono },
        { id: `${par}d`, par, tipo: 'decision', texto: p.decision, icono: 'CircleCheck' },
      ]),
    ),
  )
  const [volteadas, setVolteadas] = useState([]) // ids boca arriba sin par
  const [hechos, setHechos] = useState([]) // números de par encontrados
  const [intentos, setIntentos] = useState(0)
  const [ultimo, setUltimo] = useState(null)
  const bloqueo = useRef(false)
  const total = datos.pares.length

  useEffect(() => {
    if (hechos.length !== total) return
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ['#354f98', '#ce6d33', '#ffb83d', '#19d3b8'] })
    const t = setTimeout(() => {
      // Con pocos intentos = puntaje completo; con muchos baja, pero completar siempre aprueba (≥60 %)
      const eficiencia = Math.min(1, Math.max(0.6, (total * 1.5) / Math.max(intentos, 1)))
      onFinish({ score: Math.round(total * eficiencia), total })
    }, 1800)
    return () => clearTimeout(t)
  }, [hechos.length, total, intentos, onFinish])

  function tocar(carta) {
    if (bloqueo.current || hechos.includes(carta.par) || volteadas.includes(carta.id)) return
    const nuevas = [...volteadas, carta.id]
    setVolteadas(nuevas)
    if (nuevas.length < 2) return
    setIntentos((i) => i + 1)
    const [a, b] = nuevas.map((id) => cartas.find((c) => c.id === id))
    if (a.par === b.par) {
      setHechos((h) => [...h, a.par])
      setUltimo(datos.pares[a.par])
      setVolteadas([])
    } else {
      bloqueo.current = true
      setTimeout(() => {
        setVolteadas([])
        bloqueo.current = false
      }, 1100)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-semibold text-navy">Une cada situación con la decisión responsable</p>
        <span className="shrink-0 rounded-full bg-dikeo-azul/10 px-3 py-1 font-display font-semibold text-dikeo-azul">
          {hechos.length}/{total}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
        {cartas.map((c) => {
          const visible = volteadas.includes(c.id) || hechos.includes(c.par)
          const lista = hechos.includes(c.par)
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => tocar(c)}
              aria-label={visible ? c.texto : 'Carta boca abajo'}
              className="relative aspect-[3/4] rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-celeste"
            >
              {/* Volteo: la carta se "aplana" y aparece la otra cara (sin 3D, funciona en todos los celulares) */}
              <motion.span
                key={visible ? 'frente' : 'reverso'}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className={cx(
                  'absolute inset-0 rounded-2xl shadow-soft ring-4',
                  !visible && 'grid place-items-center bg-gradient-to-br from-dikeo-azul to-[#4f6fd0] ring-white',
                  visible && 'flex flex-col items-center justify-center gap-1 p-1.5 text-center sm:p-2.5',
                  visible && (lista ? 'bg-emerald-50 ring-emerald-400' : c.tipo === 'situacion' ? 'bg-celeste-soft ring-celeste' : 'bg-dikeo-naranja-soft ring-dikeo-naranja'),
                )}
              >
                {visible ? (
                  <>
                    <IconoDato n={c.icono} className={cx('size-6 sm:size-8', c.tipo === 'situacion' ? 'text-dikeo-azul' : 'text-dikeo-naranja')} />
                    <span className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                      {c.tipo === 'situacion' ? 'Situación' : 'Decisión'}
                    </span>
                    <span className="text-[11px] leading-tight font-bold text-navy sm:text-sm">{c.texto}</span>
                  </>
                ) : (
                  <Mascota pose="curioso" className="w-3/5 opacity-90" />
                )}
              </motion.span>
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between text-sm font-bold text-slate-500">
        <span className="flex items-center gap-1">
          <RotateCcw className="size-4" /> Intentos: {intentos}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {ultimo ? (
          <motion.div
            key={ultimo.situacion}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-3xl bg-emerald-50 p-4 pr-24 text-emerald-900"
          >
            <Mascota pose="saluda" className="absolute -right-1 -bottom-2 w-24" />
            <p className="flex items-center gap-1.5 font-display font-semibold">
              <Lightbulb className="size-4 text-amber-500" /> ¡Buena decisión!
            </p>
            <p className="mt-1 text-sm">{ultimo.porque}</p>
          </motion.div>
        ) : (
          <motion.p key="pista" className="relative overflow-hidden rounded-3xl bg-sol-soft p-4 pr-24 text-sm text-amber-900">
            <Mascota pose="curioso" className="absolute -right-1 -bottom-2 w-24" />
            Voltea dos cartas. Si la <b>situación</b> y la <b>decisión</b> van juntas, ¡se quedan boca arriba!
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

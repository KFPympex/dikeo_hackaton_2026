import { CircleCheck, CircleX } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Button, cx, Mascota } from '@/components/ui'
import { BANCOS } from './bancos'

const LETRAS = ['A', 'B', 'C', 'D']
const COLOR_LETRA = ['bg-dikeo-naranja', 'bg-dikeo-azul', 'bg-turquesa', 'bg-violeta']

/**
 * Quiz de opción múltiple que usan las misiones del mapa.
 * Recibe `banco` (clave de BANCOS) y llama onFinish({ score, total }).
 */
export default function Quiz({ banco, onFinish }) {
  const preguntas = BANCOS[banco] ?? []
  const [idx, setIdx] = useState(0)
  const [elegida, setElegida] = useState(null)
  const [aciertos, setAciertos] = useState(0)

  const actual = preguntas[idx]
  if (!actual) return <p className="text-slate-600">No hay preguntas para esta misión.</p>
  const respondida = elegida !== null
  const acerto = elegida === actual.correcta

  function elegir(i) {
    if (respondida) return
    setElegida(i)
    if (i === actual.correcta) setAciertos((a) => a + 1)
  }

  function siguiente() {
    if (idx + 1 >= preguntas.length) {
      onFinish({ score: aciertos, total: preguntas.length })
      return
    }
    setIdx(idx + 1)
    setElegida(null)
  }

  return (
    <div className="space-y-5">
      {/* Avance */}
      <div className="flex items-center gap-3">
        <div className="relative h-4 flex-1 rounded-full bg-slate-100 ring-2 ring-slate-100">
          <motion.div
            className="relative h-full rounded-full bg-gradient-to-r from-sol to-dikeo-naranja"
            animate={{ width: `${Math.max(((idx + (respondida ? 1 : 0)) / preguntas.length) * 100, 6)}%` }}
          >
            {/* DIKEO avanza con la barra */}
            <Mascota pose="principal" className="absolute -top-4 -right-4 size-10 drop-shadow" />
          </motion.div>
        </div>
        <span className="rounded-full bg-dikeo-azul/10 px-3 py-1 font-display font-semibold text-dikeo-azul">
          {idx + 1}/{preguntas.length}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
          className="space-y-4"
        >
          <h2 className="text-2xl leading-snug font-bold text-navy sm:text-3xl">{actual.pregunta}</h2>
          <div className="grid gap-2.5">
            {actual.opciones.map((op, i) => {
              const esCorrecta = i === actual.correcta
              return (
                <button
                  key={op}
                  onClick={() => elegir(i)}
                  disabled={respondida}
                  className={cx(
                    'flex min-h-16 items-center gap-3 rounded-3xl border-2 px-4 py-3 text-left text-lg font-bold text-navy',
                    !respondida && 'btn-juego border-dikeo-azul/10 bg-white [--sombra:rgb(53_79_152/0.15)] hover:border-dikeo-azul/40',
                    respondida && esCorrecta && 'border-emerald-400 bg-emerald-50 text-emerald-900 shadow-[0_5px_0_#a7e3c4]',
                    respondida && !esCorrecta && i === elegida && 'animate-[sacudida_0.4s] border-rose-300 bg-rose-50 text-rose-900',
                    respondida && !esCorrecta && i !== elegida && 'border-slate-100 bg-white opacity-50',
                  )}
                >
                  <span
                    className={cx(
                      'grid size-10 shrink-0 place-items-center rounded-2xl font-display text-lg font-bold text-white',
                      respondida && esCorrecta ? 'bg-emerald-500' : respondida ? 'bg-slate-300' : COLOR_LETRA[i],
                    )}
                  >
                    {LETRAS[i]}
                  </span>
                  {op}
                </button>
              )
            })}
          </div>

          {respondida && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cx('flex gap-3 rounded-3xl p-4 text-base', acerto ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900')}
              role="status"
            >
              {acerto ? <CircleCheck className="mt-0.5 size-5 shrink-0" /> : <CircleX className="mt-0.5 size-5 shrink-0" />}
              <p>
                <b>{acerto ? '¡Correcto! ' : '¡Casi! '}</b>
                {actual.explicacion}
              </p>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      {respondida && (
        <Button size="lg" className="w-full" onClick={siguiente}>
          {idx + 1 >= preguntas.length ? 'Ver resultado' : 'Siguiente pregunta'}
        </Button>
      )}
    </div>
  )
}

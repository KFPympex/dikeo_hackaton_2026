import { AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react'
import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { Button, Card } from '@/components/ui'
import { TARJETAS } from './tarjetas'

const UMBRAL = 110 // px para contar como deslizamiento

/**
 * "Correcto o Incorrecto" (antes "Derecho o Chueco"; se conserva el id para el progreso).
 * Desliza a la derecha = "Correcto" (se respeta). A la izquierda = "Incorrecto" (se viola).
 * También funciona con botones para accesibilidad.
 */
export default function DerechoOChueco({ onFinish }) {
  const [indice, setIndice] = useState(0)
  const [aciertos, setAciertos] = useState(0)
  const [feedback, setFeedback] = useState(null) // { correcta, tarjeta }

  const tarjeta = TARJETAS[indice]

  function responder(eleccion) {
    if (feedback) return
    const correcta = eleccion === tarjeta.respuesta
    if (correcta) setAciertos((a) => a + 1)
    setFeedback({ correcta, tarjeta })
  }

  function siguiente() {
    setFeedback(null)
    if (indice + 1 >= TARJETAS.length) {
      onFinish({ score: aciertos, total: TARJETAS.length })
    } else {
      setIndice((i) => i + 1)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-sm text-slate-500">
        <span>
          Tarjeta {indice + 1} de {TARJETAS.length}
        </span>
        <span>Aciertos: {aciertos}</span>
      </div>

      <div className="relative h-72">
        <AnimatePresence mode="popLayout">
          {!feedback && <Tarjeta key={tarjeta.id} tarjeta={tarjeta} onSwipe={responder} />}
        </AnimatePresence>

        {feedback && (
          <Card className={`absolute inset-0 flex flex-col justify-center gap-3 text-center ${feedback.correcta ? 'border-turquesa' : 'border-alerta'}`}>
            <span className={`mx-auto grid size-14 place-items-center rounded-full text-white ${feedback.correcta ? 'bg-emerald-500' : 'bg-rose-500'}`}>
              {feedback.correcta ? <Check className="size-8" strokeWidth={3} /> : <X className="size-8" strokeWidth={3} />}
            </span>
            <p className="font-bold text-navy">
              {feedback.correcta ? '¡Bien!' : 'No exactamente'} · Es{' '}
              {feedback.tarjeta.respuesta === 'derecho' ? 'CORRECTO' : 'INCORRECTO'}
            </p>
            <p className="text-sm text-slate-600">{feedback.tarjeta.explicacion}</p>
            <Button className="mx-auto" onClick={siguiente}>
              {indice + 1 >= TARJETAS.length ? 'Ver resultado' : 'Siguiente'}
            </Button>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="danger" onClick={() => responder('chueco')} disabled={!!feedback}>
          <X className="size-5" /> Incorrecto
        </Button>
        <Button onClick={() => responder('derecho')} disabled={!!feedback}>
          <Check className="size-5" /> Correcto
        </Button>
      </div>
    </div>
  )
}

function Tarjeta({ tarjeta, onSwipe }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-15, 15])
  const verde = useTransform(x, [0, UMBRAL], [0, 1])
  const rojo = useTransform(x, [-UMBRAL, 0], [1, 0])

  return (
    <motion.div
      className="absolute inset-0 flex cursor-grab touch-none items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg active:cursor-grabbing"
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(_, info) => {
        if (info.offset.x > UMBRAL) onSwipe('derecho')
        else if (info.offset.x < -UMBRAL) onSwipe('chueco')
      }}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
    >
      <motion.span style={{ opacity: verde }} className="absolute top-5 left-5 rounded-lg border-2 border-turquesa px-2 py-1 font-bold text-turquesa-dark">
        DERECHO
      </motion.span>
      <motion.span style={{ opacity: rojo }} className="absolute top-5 right-5 rounded-lg border-2 border-alerta px-2 py-1 font-bold text-alerta">
        CHUECO
      </motion.span>
      <p className="text-lg font-medium text-navy">{tarjeta.situacion}</p>
    </motion.div>
  )
}

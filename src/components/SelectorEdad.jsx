import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { cx, Mascota } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'

export const EDADES = Array.from({ length: 12 }, (_, i) => i + 6) // 6 a 17

/** Botones grandes para elegir la edad (6 a 17). */
export function BotonesEdad({ valor, onElegir }) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6" role="radiogroup" aria-label="Edad">
      {EDADES.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={valor === n}
          onClick={() => onElegir(n)}
          className={cx(
            'btn-juego grid h-14 place-items-center rounded-2xl font-display text-2xl font-semibold',
            valor === n ? 'bg-dikeo-naranja text-white [--sombra:#9c4a1c]' : 'bg-white text-dikeo-azul ring-2 ring-dikeo-azul/15 [--sombra:rgb(53_79_152/0.15)]',
          )}
        >
          {n}
        </button>
      ))}
    </div>
  )
}

/**
 * Ventana que pregunta la edad la primera vez (con o sin cuenta).
 * La IA usa la edad para adaptar las preguntas y responder dudas.
 */
export function PreguntaEdad() {
  const { edad, setEdad, loading } = useAuth()
  const [elegida, setElegida] = useState(null)
  const abierto = !loading && edad == null

  return (
    <AnimatePresence>
      {abierto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[2000] grid place-items-center bg-navy/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-edad"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            className="tarjeta relative w-full max-w-md overflow-hidden p-6 pt-32"
          >
            <Mascota pose="saluda" className="absolute top-2 left-1/2 w-28 -translate-x-1/2" />
            <h2 id="titulo-edad" className="text-center text-3xl font-bold text-navy">
              ¿Cuántos años tienes?
            </h2>
            <p className="mt-1 mb-4 text-center">Así DIKEO te explica todo con las palabras perfectas para ti.</p>
            <BotonesEdad valor={elegida} onElegir={setElegida} />
            <button
              type="button"
              disabled={!elegida}
              onClick={() => setEdad(elegida)}
              className="btn-juego mt-5 w-full rounded-full bg-dikeo-naranja py-4 font-display text-xl font-semibold text-white [--sombra:#9c4a1c] disabled:opacity-40"
            >
              {elegida ? `¡Tengo ${elegida} años!` : 'Elige tu edad'}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

import { useEffect, useRef } from 'react'
import { Juego } from './motor'

/**
 * Juego de la Zona 4 · ¡RETO CÍVICO RELÁMPAGO!
 * Port a la web del juego original en pygame (mismo estilo caricatura,
 * 10 retos, datos cívicos y música). Contrato del catálogo: { onFinish } y al
 * terminar: onFinish({ score: retos superados, total: retos jugados }).
 */
export default function RetoCivico({ onFinish }) {
  const contenedor = useRef(null)
  const lienzo = useRef(null)
  const alTerminar = useRef(onFinish)

  useEffect(() => {
    alTerminar.current = onFinish
  }, [onFinish])

  useEffect(() => {
    const canvas = lienzo.current
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = 960 * dpr
    canvas.height = 540 * dpr
    const juego = new Juego(canvas, { dpr, onFinish: (r) => alTerminar.current?.(r) })
    return () => juego.destruir()
  }, [])

  return (
    <div className="space-y-2">
      <div
        ref={contenedor}
        className="relative mx-auto w-full overflow-hidden rounded-2xl border-4 border-[#191623] bg-[#191623] shadow-lift [&:fullscreen]:flex [&:fullscreen]:items-center [&:fullscreen]:justify-center [&:fullscreen]:rounded-none [&:fullscreen]:border-0"
      >
        <canvas
          ref={lienzo}
          tabIndex={0}
          aria-label="Reto Cívico Relámpago: toca o usa el teclado para superar retos rápidos de actos cívicos."
          className="block aspect-video max-h-dvh w-full touch-none outline-none select-none"
          
        />
      </div>
    </div>
  )
}

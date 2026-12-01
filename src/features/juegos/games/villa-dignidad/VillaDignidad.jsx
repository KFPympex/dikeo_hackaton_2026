import { Maximize2, Minimize2, Smartphone } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Juego } from './motor'

/**
 * Juego de la Zona 2 · VILLA DIGNIDAD: Defensores del Barrio
 * Port a la web del juego original en pygame (mismo pixel art, textos,
 * minijuegos y música). Contrato del catálogo: recibe { onFinish } y, al
 * terminar, llama onFinish({ score: personas ayudadas, total: 6 }).
 */
export default function VillaDignidad({ onFinish }) {
  const contenedor = useRef(null)
  const lienzo = useRef(null)
  const alTerminar = useRef(onFinish)
  const [completa, setCompleta] = useState(false)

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

  useEffect(() => {
    const alCambiar = () => setCompleta(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', alCambiar)
    return () => document.removeEventListener('fullscreenchange', alCambiar)
  }, [])

  async function pantallaCompleta() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else {
        await contenedor.current.requestFullscreen()
        await screen.orientation?.lock?.('landscape').catch(() => {})
      }
    } catch {
      /* el navegador no lo permite: se sigue jugando normal */
    }
  }

  return (
    <div className="space-y-2">
      <div
        ref={contenedor}
        className="relative mx-auto w-full overflow-hidden rounded-2xl border-4 border-[#191623] bg-[#191623] shadow-lift [&:fullscreen]:flex [&:fullscreen]:items-center [&:fullscreen]:justify-center [&:fullscreen]:rounded-none [&:fullscreen]:border-0"
      >
        <canvas
          ref={lienzo}
          tabIndex={0}
          aria-label="Villa Dignidad: juego de derechos humanos. Muévete con flechas o WASD y habla con espacio."
          className="block aspect-video max-h-dvh w-full touch-none outline-none select-none"
          style={{ imageRendering: 'pixelated' }}
        />
        {typeof document !== 'undefined' && document.fullscreenEnabled && (
          <button
            type="button"
            onClick={pantallaCompleta}
            className="absolute right-2 bottom-2 grid size-9 place-items-center rounded-lg bg-black/45 text-white backdrop-blur-sm hover:bg-black/60"
            aria-label={completa ? 'Salir de pantalla completa' : 'Pantalla completa'}
            title={completa ? 'Salir de pantalla completa' : 'Pantalla completa'}
          >
            {completa ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </button>
        )}
      </div>
      <p className="flex items-center justify-center gap-1.5 text-center text-xs font-bold text-slate-500 sm:hidden">
        <Smartphone className="size-4 rotate-90" /> Gira tu celular o usa pantalla completa para jugar mejor
      </p>
    </div>
  )
}

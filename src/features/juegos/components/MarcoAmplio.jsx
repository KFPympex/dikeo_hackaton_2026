import { Maximize2, Smartphone, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cx } from '@/components/ui'

/**
 * Marco para los juegos de lienzo 16:9 (Villa Dignidad, Reto Cívico, Sala de
 * justicia). En celular vertical esos juegos se ven muy chiquitos, así que hay
 * un botón "Jugar en grande": el juego ocupa toda la pantalla (funciona también
 * en iPhone, que no tiene pantalla completa real) y, si el navegador lo
 * permite, entra en pantalla completa y se pone horizontal.
 */
export default function MarcoAmplio({ children }) {
  const marco = useRef(null)
  const [grande, setGrande] = useState(false)
  const [vertical, setVertical] = useState(() => window.matchMedia('(orientation: portrait)').matches)

  useEffect(() => {
    const mq = window.matchMedia('(orientation: portrait)')
    const alCambiar = () => setVertical(mq.matches)
    mq.addEventListener('change', alCambiar)
    return () => mq.removeEventListener('change', alCambiar)
  }, [])

  // En modo grande: sin scroll de fondo, Escape para salir y avisar a los juegos que midan de nuevo
  useEffect(() => {
    if (!grande) return
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const tecla = (e) => e.key === 'Escape' && salir()
    window.addEventListener('keydown', tecla)
    window.dispatchEvent(new Event('resize'))
    return () => {
      document.body.style.overflow = antes
      window.removeEventListener('keydown', tecla)
      setTimeout(() => window.dispatchEvent(new Event('resize')), 50)
    }
  }, [grande])

  // Si el usuario sale de la pantalla completa real (gesto o tecla), también sale del modo grande
  useEffect(() => {
    const alCambiar = () => !document.fullscreenElement && setGrande(false)
    document.addEventListener('fullscreenchange', alCambiar)
    return () => document.removeEventListener('fullscreenchange', alCambiar)
  }, [])

  async function entrar() {
    setGrande(true)
    try {
      if (document.fullscreenEnabled && !document.fullscreenElement) {
        await marco.current.requestFullscreen()
        await screen.orientation?.lock?.('landscape').catch(() => {})
      }
    } catch {
      /* el navegador no lo permite: queda el modo grande sin pantalla completa */
    }
  }

  function salir() {
    setGrande(false)
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  }

  return (
    <div
      ref={marco}
      data-grande={grande ? 'true' : 'false'}
      className={cx(grande ? 'fixed inset-0 z-[3000] flex items-center justify-center bg-[#12101a] p-2' : 'space-y-2')}
    >
      <div className={cx('relative mx-auto w-full', grande && 'max-w-[calc((100dvh-1rem)*16/9)]')}>
        {children}
        {grande && vertical && (
          <p className="pointer-events-none absolute inset-x-0 -top-10 flex items-center justify-center gap-1.5 text-sm font-bold text-white/85">
            <Smartphone className="size-4 rotate-90" /> Gira tu celular para verlo más grande
          </p>
        )}
      </div>

      {grande ? (
        <button
          type="button"
          onClick={salir}
          className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25"
          aria-label="Salir del modo grande"
        >
          <X className="size-6" />
        </button>
      ) : (
        <button
          type="button"
          onClick={entrar}
          className="btn-juego mx-auto flex items-center gap-2 rounded-full bg-dikeo-azul px-5 py-2.5 font-display font-semibold text-white [--sombra:#22356e]"
        >
          <Maximize2 className="size-4" /> Jugar en grande
          <span className="text-xs font-bold text-white/75 sm:hidden">(gira tu celular)</span>
        </button>
      )}
    </div>
  )
}

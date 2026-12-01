import { useEffect } from 'react'

/** Llama a `alCerrar` cuando se presiona Escape (ventanas y paneles del admin). */
export function useEscape(alCerrar) {
  useEffect(() => {
    const tecla = (e) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [alCerrar])
}

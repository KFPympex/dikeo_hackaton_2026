import { useEffect, useRef, useState } from 'react'
import { Game } from './core/Game.js'
import './styles/sala.css'

/**
 * Juego de la Zona 3 · SALA DE JUSTICIA (JudgeGame)
 * Escucha a las dos partes, consulta la libreta de leyes y dicta sentencia
 * en 5 casos ficticios. Motor original (PixiJS + Matter.js) sin cambios de
 * estilo; aquí solo se monta dentro de DIKEO.
 * Contrato del catálogo: onFinish({ score: casos acertados, total: 5 }).
 */
export default function SalaDeJusticia({ onFinish }) {
  const viewport = useRef(null)
  const overlay = useRef(null)
  const alTerminar = useRef(onFinish)
  const [error, setError] = useState(false)

  useEffect(() => {
    alTerminar.current = onFinish
  }, [onFinish])

  useEffect(() => {
    const game = new Game(viewport.current, overlay.current, { onFinish: (r) => alTerminar.current?.(r) })
    let vivo = true
    game.start().catch((e) => {
      console.error('No se pudo iniciar Sala de justicia.', e)
      if (vivo) setError(true)
    })
    return () => {
      vivo = false
      game.destroy()
    }
  }, [])

  return (
    <div className="sala-justicia" lang="es">
      <div className="frame">
        <div ref={viewport} className="viewport">
          <div ref={overlay} className="overlay">
            <p className="loading" role="status">
              Preparando el tribunal…
            </p>
          </div>
        </div>
      </div>
      {error && (
        <p role="alert" className="loading">
          No se pudo iniciar el juego. Comprueba que tu navegador tenga WebGL y recarga la página.
        </p>
      )}
    </div>
  )
}

/**
 * Estado compartido del modo exploración (fuera de React para no
 * re-renderizar 60 veces por segundo).
 *   - entrada: lo que pide el jugador (teclado WASD/flechas o joystick táctil)
 * Sin three.js a propósito: la página lo importa y three se carga aparte.
 */
export const entrada = {
  teclas: new Set(),
  joyX: 0, // -1 izquierda · 1 derecha
  joyY: 0, // -1 atrás · 1 adelante
  saltar: false,
}

const MAPA_TECLAS = {
  KeyW: 'adelante',
  ArrowUp: 'adelante',
  KeyS: 'atras',
  ArrowDown: 'atras',
  KeyA: 'izquierda',
  ArrowLeft: 'izquierda',
  KeyD: 'derecha',
  ArrowRight: 'derecha',
  ShiftLeft: 'correr',
  ShiftRight: 'correr',
}

/** Vector de movimiento pedido: { x: derecha, y: adelante, correr }. */
export function leerEntrada() {
  const t = entrada.teclas
  let x = (t.has('derecha') ? 1 : 0) - (t.has('izquierda') ? 1 : 0) + entrada.joyX
  let y = (t.has('adelante') ? 1 : 0) - (t.has('atras') ? 1 : 0) + entrada.joyY
  const largo = Math.hypot(x, y)
  if (largo > 1) {
    x /= largo
    y /= largo
  }
  const joystickFuerte = Math.hypot(entrada.joyX, entrada.joyY) > 0.92
  return { x, y, correr: t.has('correr') || joystickFuerte }
}

const escribiendo = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable

/**
 * Escucha el teclado. `alMover` se llama la primera vez que se pulsa una
 * tecla de movimiento (para entrar en modo exploración).
 */
export function escucharTeclado(alMover) {
  const abajo = (e) => {
    if (escribiendo(e)) return
    const accion = MAPA_TECLAS[e.code]
    if (e.code === 'Space') {
      entrada.saltar = true
      e.preventDefault()
      return
    }
    if (!accion) return
    if (accion !== 'correr') {
      e.preventDefault() // que las flechas no muevan la página
      alMover?.()
    }
    entrada.teclas.add(accion)
  }
  const arriba = (e) => {
    const accion = MAPA_TECLAS[e.code]
    if (accion) entrada.teclas.delete(accion)
  }
  const soltarTodo = () => entrada.teclas.clear()
  window.addEventListener('keydown', abajo)
  window.addEventListener('keyup', arriba)
  window.addEventListener('blur', soltarTodo)
  return () => {
    window.removeEventListener('keydown', abajo)
    window.removeEventListener('keyup', arriba)
    window.removeEventListener('blur', soltarTodo)
    soltarTodo()
  }
}

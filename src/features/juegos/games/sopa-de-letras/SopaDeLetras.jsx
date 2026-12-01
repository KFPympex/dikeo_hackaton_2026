import confetti from 'canvas-confetti'
import { Check, Flag, Lightbulb } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useRef, useState } from 'react'
import { Button, cx, Mascota } from '@/components/ui'
import { TEMAS } from './temas'

const N = 12
const LETRAS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'
// → ↓ ↘ ↗ (sin palabras al revés: más amigable para peques)
const DIRECCIONES = [
  [0, 1],
  [1, 0],
  [1, 1],
  [-1, 1],
]
const COLORES = ['#ffb83d', '#19d3b8', '#ff8fb1', '#7c9bff', '#b98cff', '#7ed957', '#ff9a5c', '#5ec8ff']

/** Coloca las palabras al azar y rellena con letras. */
function crearSopa(palabras) {
  for (let intento = 0; intento < 40; intento++) {
    const rejilla = Array.from({ length: N }, () => Array(N).fill(''))
    const ubicadas = []
    let ok = true
    for (const p of [...palabras].sort((a, b) => b.palabra.length - a.palabra.length)) {
      let puesta = false
      for (let k = 0; k < 300 && !puesta; k++) {
        const [dr, dc] = DIRECCIONES[Math.floor(Math.random() * DIRECCIONES.length)]
        const largo = p.palabra.length
        const r0 = Math.floor(Math.random() * N)
        const c0 = Math.floor(Math.random() * N)
        const r1 = r0 + dr * (largo - 1)
        const c1 = c0 + dc * (largo - 1)
        if (r1 < 0 || r1 >= N || c1 < 0 || c1 >= N) continue
        const celdas = Array.from({ length: largo }, (_, i) => [r0 + dr * i, c0 + dc * i])
        if (celdas.some(([r, c], i) => rejilla[r][c] && rejilla[r][c] !== p.palabra[i])) continue
        celdas.forEach(([r, c], i) => (rejilla[r][c] = p.palabra[i]))
        ubicadas.push({ ...p, celdas })
        puesta = true
      }
      if (!puesta) {
        ok = false
        break
      }
    }
    if (!ok) continue
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!rejilla[r][c]) rejilla[r][c] = LETRAS[Math.floor(Math.random() * LETRAS.length)]
    return { rejilla, ubicadas }
  }
  throw new Error('No se pudo armar la sopa de letras')
}

/** Celdas en línea recta de a → b (o null si no es recta). */
function linea([r0, c0], [r1, c1]) {
  const dr = Math.sign(r1 - r0)
  const dc = Math.sign(c1 - c0)
  const largo = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0)) + 1
  if (r0 !== r1 && c0 !== c1 && Math.abs(r1 - r0) !== Math.abs(c1 - c0)) return null
  return Array.from({ length: largo }, (_, i) => [r0 + dr * i, c0 + dc * i])
}

const clave = ([r, c]) => `${r},${c}`

/**
 * Sopa de letras didáctica: al encontrar cada palabra aparece su significado.
 * Se juega arrastrando el dedo / mouse, o tocando la primera y la última letra.
 */
export default function SopaDeLetras({ tema, onFinish }) {
  const datos = TEMAS[tema]
  const [{ rejilla, ubicadas }] = useState(() => crearSopa(datos.palabras))
  const [encontradas, setEncontradas] = useState([]) // palabras (string) en orden
  const [inicio, setInicio] = useState(null)
  const [fin, setFin] = useState(null)
  const [error, setError] = useState(false)
  const arrastrando = useRef(false)
  const terminado = useRef(false)
  // Copias en ref: los eventos del dedo pueden llegar antes de que React vuelva a dibujar
  const encontradasRef = useRef([])
  const inicioRef = useRef(null)
  const finRef = useRef(null)
  const ponerInicio = (c) => {
    inicioRef.current = c
    setInicio(c)
  }
  const ponerFin = (c) => {
    finRef.current = c
    setFin(c)
  }

  const colorDe = useMemo(() => Object.fromEntries(ubicadas.map((p, i) => [p.palabra, COLORES[i % COLORES.length]])), [ubicadas])
  const celdasEncontradas = useMemo(() => {
    const m = new Map()
    for (const p of ubicadas) if (encontradas.includes(p.palabra)) p.celdas.forEach((c) => m.set(clave(c), colorDe[p.palabra]))
    return m
  }, [encontradas, ubicadas, colorDe])
  const seleccion = useMemo(() => new Set((inicio && fin ? (linea(inicio, fin) ?? [inicio]) : inicio ? [inicio] : []).map(clave)), [inicio, fin])
  const ultima = ubicadas.find((p) => p.palabra === encontradas.at(-1))

  function terminar(lista) {
    if (terminado.current) return
    terminado.current = true
    onFinish({ score: lista.length, total: ubicadas.length })
  }

  function revisar(a, b) {
    const celdas = linea(a, b)
    if (!celdas || celdas.length < 2) return false
    const texto = celdas.map(([r, c]) => rejilla[r][c]).join('')
    const alReves = [...texto].reverse().join('')
    const ya = encontradasRef.current
    const p = ubicadas.find((u) => !ya.includes(u.palabra) && (u.palabra === texto || u.palabra === alReves))
    if (!p) {
      setError(true)
      setTimeout(() => setError(false), 400)
      return false
    }
    const nuevas = [...ya, p.palabra]
    encontradasRef.current = nuevas
    setEncontradas(nuevas)
    if (nuevas.length === ubicadas.length) {
      confetti({ particleCount: 140, spread: 90, origin: { y: 0.6 }, colors: Object.values(colorDe) })
      setTimeout(() => terminar(nuevas), 2200)
    }
    return true
  }

  const celdaDe = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-celda]')
    return el ? el.dataset.celda.split(',').map(Number) : null
  }

  function alBajar(e) {
    const c = celdaDe(e)
    if (!c) return
    e.preventDefault()
    const previo = inicioRef.current
    // Modo "toca y toca": ya había una primera letra elegida
    if (previo && !arrastrando.current && clave(previo) !== clave(c)) {
      revisar(previo, c)
      ponerInicio(null)
      ponerFin(null)
      return
    }
    arrastrando.current = true
    ponerInicio(c)
    ponerFin(c)
  }
  function alMover(e) {
    if (!arrastrando.current) return
    const c = celdaDe(e)
    if (c) ponerFin(c)
  }
  function alSubir(e) {
    if (!arrastrando.current) return
    arrastrando.current = false
    const a = inicioRef.current
    const c = celdaDe(e) ?? finRef.current
    if (!a || !c || clave(c) === clave(a)) return // fue un toque: espera la última letra
    revisar(a, c)
    ponerInicio(null)
    ponerFin(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-semibold text-navy">
          Encuentra las {ubicadas.length} palabras de <span className="text-dikeo-naranja">{datos.titulo}</span>
        </p>
        <span className="shrink-0 rounded-full bg-dikeo-azul/10 px-3 py-1 font-display font-semibold text-dikeo-azul">
          {encontradas.length}/{ubicadas.length}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[auto_1fr]">
        {/* Cuadrícula */}
        <motion.div
          animate={error ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.35 }}
          className="mx-auto grid w-full max-w-[460px] touch-none gap-0.5 rounded-3xl bg-dikeo-azul p-2 shadow-lift select-none sm:gap-1 sm:p-3"
          style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}
          onPointerDown={alBajar}
          onPointerMove={alMover}
          onPointerUp={alSubir}
          onPointerLeave={(e) => arrastrando.current && alSubir(e)}
          role="grid"
          aria-label="Sopa de letras: arrastra sobre las letras o toca la primera y la última letra de cada palabra"
        >
          {rejilla.map((fila, r) =>
            fila.map((letra, c) => {
              const k = `${r},${c}`
              const color = celdasEncontradas.get(k)
              const marcada = seleccion.has(k)
              return (
                <span
                  key={k}
                  data-celda={k}
                  role="gridcell"
                  className={cx(
                    'grid aspect-square place-items-center rounded-md font-display text-sm font-semibold transition-colors sm:rounded-lg sm:text-lg',
                    marcada ? 'scale-105 bg-dikeo-naranja text-white' : color ? 'text-navy' : 'bg-white text-navy',
                  )}
                  style={!marcada && color ? { backgroundColor: color } : undefined}
                >
                  {letra}
                </span>
              )
            }),
          )}
        </motion.div>

        {/* Lista y significado */}
        <div className="space-y-3">
          <ul className="grid grid-cols-2 gap-2">
            {ubicadas.map((p) => {
              const hecha = encontradas.includes(p.palabra)
              return (
                <li
                  key={p.palabra}
                  className={cx(
                    'flex items-center gap-2 rounded-2xl px-3 py-2 font-display font-semibold',
                    hecha ? 'text-navy line-through decoration-2' : 'bg-slate-100 text-slate-600',
                  )}
                  style={hecha ? { backgroundColor: colorDe[p.palabra] } : undefined}
                >
                  {hecha ? <Check className="size-4 shrink-0" strokeWidth={3} /> : <span className="size-4 shrink-0 rounded-full border-2 border-slate-300" />}
                  {p.texto}
                </li>
              )
            })}
          </ul>

          <AnimatePresence mode="wait">
            {ultima ? (
              <motion.div
                key={ultima.palabra}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="relative overflow-hidden rounded-3xl p-4 pr-24"
                style={{ backgroundColor: `${colorDe[ultima.palabra]}33` }}
              >
                <Mascota pose="saluda" className="absolute -right-1 -bottom-2 w-24" />
                <p className="flex items-center gap-1.5 font-display text-sm font-semibold text-navy">
                  <Lightbulb className="size-4 text-amber-500" /> ¡Encontraste «{ultima.texto}»!
                </p>
                <p className="mt-1 text-navy">{ultima.significado}</p>
              </motion.div>
            ) : (
              <motion.p key="pista" className="relative overflow-hidden rounded-3xl bg-sol-soft p-4 pr-24 text-sm text-amber-900">
                <Mascota pose="curioso" className="absolute -right-1 -bottom-2 w-24" />
                Arrastra el dedo sobre las letras, o toca la <b>primera</b> y la <b>última</b> letra de una palabra. Pueden ir en
                horizontal, vertical o en diagonal.
              </motion.p>
            )}
          </AnimatePresence>

          {encontradas.length < ubicadas.length && (
            <Button variant="outline" className="w-full" onClick={() => terminar(encontradas)}>
              <Flag className="size-4" /> Terminar ({encontradas.length} de {ubicadas.length})
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

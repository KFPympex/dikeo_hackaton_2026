import confetti from 'canvas-confetti'
import { Check, Eye, Flag } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Button, cx, Mascota } from '@/components/ui'
import { armarCrucigrama, PALABRAS } from './palabras'

const normal = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()

/**
 * Crucigrama: escribe una letra por casilla. Toca una pista para ir a su
 * palabra. "Comprobar" marca en verde lo correcto.
 */
export default function Crucigrama({ tema, onFinish }) {
  const cruci = useMemo(() => armarCrucigrama(PALABRAS[tema]), [tema])
  const [letras, setLetras] = useState({}) // "f,c" -> letra
  const [activa, setActiva] = useState(cruci.palabras[0])
  const [comprobado, setComprobado] = useState(false)
  const [reveladas, setReveladas] = useState(0)
  const refs = useRef({})
  const terminado = useRef(false)

  const k = (f, c) => `${f},${c}`
  const celdasDe = (p) => Array.from({ length: p.palabra.length }, (_, i) => (p.dir === 'h' ? [p.fila, p.col + i] : [p.fila + i, p.col]))
  const correcta = (p) => celdasDe(p).every(([f, c], i) => normal(letras[k(f, c)]) === p.palabra[i])
  const resueltas = cruci.palabras.filter(correcta).length

  function terminar(n) {
    if (terminado.current) return
    terminado.current = true
    onFinish({ score: Math.max(0, n - Math.floor(reveladas / 2)), total: cruci.palabras.length })
  }

  function escribir(f, c, valor) {
    const letra = normal(valor).replace(/[^A-ZÑ]/g, '').slice(-1)
    const nuevas = { ...letras, [k(f, c)]: letra }
    setLetras(nuevas)
    setComprobado(false)
    if (letra) {
      // Avanza a la siguiente casilla de la palabra activa
      const celdas = celdasDe(activa)
      const i = celdas.findIndex(([ff, cc]) => ff === f && cc === c)
      const sig = celdas[i + 1]
      if (sig) refs.current[k(...sig)]?.focus()
    }
    if (cruci.palabras.every((p) => celdasDe(p).every(([ff, cc], i) => normal(nuevas[k(ff, cc)]) === p.palabra[i]))) {
      confetti({ particleCount: 140, spread: 90, origin: { y: 0.6 }, colors: ['#354f98', '#ce6d33', '#ffb83d', '#19d3b8'] })
      setTimeout(() => terminar(cruci.palabras.length), 1600)
    }
  }

  function enfocar(p) {
    setActiva(p)
    const primera = celdasDe(p).find(([f, c]) => !letras[k(f, c)]) ?? celdasDe(p)[0]
    refs.current[k(...primera)]?.focus()
  }

  function revelar() {
    const vacia = celdasDe(activa).find(([f, c], i) => normal(letras[k(f, c)]) !== activa.palabra[i])
    if (!vacia) return
    const i = celdasDe(activa).findIndex(([f, c]) => f === vacia[0] && c === vacia[1])
    setReveladas((r) => r + 1)
    escribir(vacia[0], vacia[1], activa.palabra[i])
  }

  const enActiva = new Set(celdasDe(activa).map(([f, c]) => k(f, c)))
  const numeroEn = Object.fromEntries(cruci.palabras.map((p) => [k(p.fila, p.col), p.numero]))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-semibold text-navy">Crucigrama de acciones cívicas</p>
        <span className="rounded-full bg-dikeo-azul/10 px-3 py-1 font-display font-semibold text-dikeo-azul">
          {resueltas}/{cruci.palabras.length}
        </span>
      </div>

      {/* Pista activa */}
      <div className="relative overflow-hidden rounded-3xl bg-violeta-soft p-3 pr-20 text-navy">
        <Mascota pose="curioso" className="absolute -right-1 -bottom-2 w-20" />
        <p className="font-display text-sm font-semibold text-violeta">
          {activa.numero}. {activa.dir === 'h' ? 'Horizontal →' : 'Vertical ↓'} · {activa.palabra.length} letras
        </p>
        <p className="font-semibold">{activa.pista}</p>
      </div>

      {/* Cuadrícula */}
      <div className="sin-scrollbar overflow-x-auto">
        <div
          className="mx-auto grid w-full max-w-fit gap-0.5 rounded-3xl bg-dikeo-azul p-1.5 shadow-lift sm:gap-1 sm:p-2"
          style={{ gridTemplateColumns: `repeat(${cruci.columnas}, minmax(1.1rem, 2.25rem))` }}
        >
          {Array.from({ length: cruci.filas }, (_, f) =>
            Array.from({ length: cruci.columnas }, (_, c) => {
              const clave = k(f, c)
              const solucion = cruci.rejilla[f][c]
              if (!solucion) return <span key={clave} className="aspect-square" />
              const valor = letras[clave] ?? ''
              const bien = comprobado && normal(valor) === solucion
              const mal = comprobado && valor && normal(valor) !== solucion
              return (
                <span key={clave} className="relative aspect-square">
                  {numeroEn[clave] && <span className="pointer-events-none absolute top-0 left-0.5 z-10 text-[8px] leading-none font-bold text-slate-500 sm:text-[9px]">{numeroEn[clave]}</span>}
                  <input
                    ref={(el) => (refs.current[clave] = el)}
                    value={valor}
                    onChange={(e) => escribir(f, c, e.target.value)}
                    onFocus={() => {
                      if (!enActiva.has(clave)) {
                        const p = cruci.palabras.find((pp) => celdasDe(pp).some(([ff, cc]) => ff === f && cc === c))
                        if (p) setActiva(p)
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace' && !valor) {
                        const celdas = celdasDe(activa)
                        const i = celdas.findIndex(([ff, cc]) => ff === f && cc === c)
                        if (i > 0) refs.current[k(...celdas[i - 1])]?.focus()
                      }
                    }}
                    maxLength={2}
                    autoCapitalize="characters"
                    autoComplete="off"
                    aria-label={`Fila ${f + 1}, columna ${c + 1}`}
                    className={cx(
                      'size-full rounded-[5px] p-0 text-center font-display text-xs font-semibold uppercase caret-dikeo-naranja outline-none min-[400px]:text-sm sm:rounded-lg sm:text-lg',
                      bien ? 'bg-emerald-200 text-emerald-900' : mal ? 'bg-rose-200 text-rose-900' : enActiva.has(clave) ? 'bg-sol-soft text-navy ring-2 ring-sol' : 'bg-white text-navy',
                    )}
                  />
                </span>
              )
            }),
          )}
        </div>
      </div>

      {/* Pistas */}
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          ['h', 'Horizontales →'],
          ['v', 'Verticales ↓'],
        ].map(([dir, titulo]) => (
          <div key={dir} className="rounded-3xl bg-slate-50 p-3">
            <p className="mb-1 font-display font-semibold text-navy">{titulo}</p>
            <ul className="space-y-1">
              {cruci.palabras
                .filter((p) => p.dir === dir)
                .map((p) => (
                  <li key={p.palabra}>
                    <button
                      type="button"
                      onClick={() => enfocar(p)}
                      className={cx(
                        'flex w-full gap-1.5 rounded-xl px-2 py-1 text-left text-sm',
                        activa === p ? 'bg-violeta-soft font-bold text-violeta' : 'text-slate-600 hover:bg-white',
                        correcta(p) && 'text-emerald-700 line-through',
                      )}
                    >
                      <b>{p.numero}.</b> {p.pista}
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Button variant="secondary" onClick={() => setComprobado(true)}>
          <Check className="size-4" /> Comprobar
        </Button>
        <Button variant="outline" onClick={revelar}>
          <Eye className="size-4" /> Una letra
        </Button>
        <Button variant="outline" onClick={() => terminar(resueltas)}>
          <Flag className="size-4" /> Terminar
        </Button>
      </div>
    </div>
  )
}

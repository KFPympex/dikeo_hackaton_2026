import { motion } from 'motion/react'
import { Check, RotateCcw, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Icono } from './Iconos'

export const barajar = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const TIPOS = {}

/** Contenedor común de los mini puzzles. */
export function Puzzle({ config, onDone }) {
  const Cmp = TIPOS[config.tipo]
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      className="absolute inset-0 z-[150] flex items-center justify-center bg-black/60 p-4"
    >
      <div className="w-full max-w-lg rounded-3xl border-4 border-[#3b3360] bg-[#1b1636] p-4 text-white shadow-2xl">
        <p className="mb-3 flex items-center justify-center gap-2 text-sm font-bold text-amber-200">
          <Icono n={config.icono} className="size-5" /> {config.pista}
        </p>
        <Cmp config={config} onDone={onDone} />
      </div>
    </motion.div>
  )
}

/* ---------- 1. Ordenar pasos ---------- */
function Orden({ config, onDone }) {
  const [items] = useState(() => barajar(config.pasos.map((p, i) => ({ ...p, i }))))
  const [paso, setPaso] = useState(0)
  const [mal, setMal] = useState(null)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  function tocar(p) {
    if (paso >= config.pasos.length) return
    if (p.i === paso) {
      const n = paso + 1
      setPaso(n)
      if (n === config.pasos.length) setTimeout(() => doneRef.current(), 600)
    } else {
      setMal(p.i)
      setPaso(0)
      setTimeout(() => setMal(null), 450)
    }
  }

  return (
    <div className="flex flex-wrap justify-center gap-3">
      {items.map((p) => {
        const hecho = p.i < paso
        return (
          <motion.button
            key={p.i}
            type="button"
            animate={mal === p.i ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
            onClick={() => tocar(p)}
            className={`relative flex w-32 cursor-pointer flex-col items-center gap-1.5 rounded-2xl border-4 px-2 py-3 transition ${
              hecho ? 'border-emerald-400 bg-emerald-900/60' : mal === p.i ? 'border-red-400 bg-red-900/50' : 'border-white/30 bg-[#2c2552] hover:border-amber-300'
            }`}
          >
            <Icono n={p.icono} className="size-8" />
            <span className="text-[11px] font-bold">{p.texto}</span>
            {hecho && (
              <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-emerald-400 text-xs font-black text-[#120f26]">
                {p.i + 1}
              </span>
            )}
          </motion.button>
        )
      })}
    </div>
  )
}

/* ---------- 2. Interruptores ---------- */
function Interruptores({ config, onDone }) {
  const [vals, setVals] = useState(() => config.items.map((it) => !it.objetivo))
  const hecho = vals.every((v, i) => v === config.items[i].objetivo)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    if (!hecho) return
    const t = setTimeout(() => doneRef.current(), 700)
    return () => clearTimeout(t)
  }, [hecho])

  return (
    <div className="space-y-2">
      {config.items.map((it, i) => {
        const ok = vals[i] === it.objetivo
        return (
          <button
            key={it.texto}
            type="button"
            onClick={() => !hecho && setVals((v) => v.map((x, j) => (j === i ? !x : x)))}
            className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border-4 px-4 py-2 transition ${
              ok ? 'border-emerald-400 bg-emerald-900/40' : 'border-white/25 bg-[#2c2552]'
            }`}
          >
            <span className="flex items-center gap-3 text-sm font-bold">
              <Icono n={it.icono} className="size-6" />
              {it.texto}
            </span>
            <span className={`flex h-7 w-14 items-center rounded-full p-1 transition ${vals[i] ? 'justify-end bg-amber-400' : 'justify-start bg-slate-600'}`}>
              <span className="size-5 rounded-full bg-white shadow" />
            </span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------- 3. Clasificar (dato/mito, ayuda/empeora) ---------- */
function Clasificar({ config, onDone }) {
  const [i, setI] = useState(0)
  const [mal, setMal] = useState(0)
  const [fin, setFin] = useState(false)
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  const item = config.items[i]

  function resp(v) {
    if (fin) return
    if (v === item.esSi) {
      if (i + 1 >= config.items.length) {
        setFin(true)
        setTimeout(() => doneRef.current(), 700)
      } else setI(i + 1)
    } else setMal((m) => m + 1)
  }

  if (fin) {
    return (
      <div className="flex justify-center py-6 text-emerald-400">
        <Check className="size-14" strokeWidth={3} />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-center text-xs text-white/60">
        {i + 1} / {config.items.length}
      </p>
      <motion.div
        key={`${i}-${mal}`}
        animate={mal ? { x: [-8, 8, -5, 5, 0] } : {}}
        className="rounded-2xl border-4 border-white/30 bg-[#2c2552] p-4 text-center text-sm font-bold"
      >
        {item.texto}
      </motion.div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => resp(true)} className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3 font-black text-[#120f26] transition hover:scale-105">
          <Check className="size-5" strokeWidth={3} /> {config.etiquetas.si}
        </button>
        <button type="button" onClick={() => resp(false)} className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-red-400 py-3 font-black text-[#120f26] transition hover:scale-105">
          <X className="size-5" strokeWidth={3} /> {config.etiquetas.no}
        </button>
      </div>
    </div>
  )
}

/* ---------- 4. Atrapar (borrar antes de que se propague) ---------- */
function Atrapar({ config, onDone }) {
  const [ronda, setRonda] = useState(0)
  const [cur, setCur] = useState(null)
  const [hits, setHits] = useState(0)
  const [fin, setFin] = useState(false)
  const hitsRef = useRef(0)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    hitsRef.current = 0
    setHits(0)
    setFin(false)
    let n = 0
    const tick = () => {
      if (n >= config.total) {
        clearInterval(id)
        setCur(null)
        setFin(true)
        if (hitsRef.current >= config.meta) setTimeout(() => doneRef.current(), 700)
        return
      }
      setCur({ id: n, x: 8 + Math.random() * 78, y: 8 + Math.random() * 62 })
      n++
    }
    const id = setInterval(tick, 1050)
    tick()
    return () => clearInterval(id)
  }, [ronda, config.total, config.meta])

  const exito = fin && hits >= config.meta

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-bold text-white/70">
        <span className="flex items-center gap-1.5">
          <Icono n={config.icono} className="size-4" /> {hits} / {config.meta}
        </span>
        <span>{config.total} mensajes</span>
      </div>
      <div className="relative h-52 overflow-hidden rounded-2xl border-4 border-white/20 bg-black/30">
        {cur && (
          <motion.button
            key={cur.id}
            type="button"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            style={{ left: `${cur.x}%`, top: `${cur.y}%` }}
            onClick={() => {
              hitsRef.current += 1
              setHits(hitsRef.current)
              setCur(null)
            }}
            className="absolute flex size-14 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#1b1636] shadow-lg"
          >
            <Icono n={config.icono} className="size-7" />
          </motion.button>
        )}
        {fin && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            {exito ? (
              <Check className="size-16 text-emerald-400" strokeWidth={3} />
            ) : (
              <button type="button" onClick={() => setRonda((r) => r + 1)} className="cursor-pointer rounded-2xl bg-amber-400 p-3 text-[#120f26]">
                <RotateCcw className="size-7" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------- 5. Armar una frase ---------- */
function Frase({ config, onDone }) {
  const [paso, setPaso] = useState(0)
  const [partes, setPartes] = useState([])
  const [mal, setMal] = useState(null)
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  const opciones = useMemo(() => config.slots.map((s) => barajar(s.opciones.map((t, i) => ({ t, i })))), [config])

  function elegir(o) {
    if (paso >= config.slots.length) return
    if (o.i === config.slots[paso].correcta) {
      setPartes((p) => [...p, o.t])
      setPaso((p) => p + 1)
      if (paso + 1 >= config.slots.length) setTimeout(() => doneRef.current(), 900)
    } else {
      setMal(o.t)
      setTimeout(() => setMal(null), 450)
    }
  }

  return (
    <div className="space-y-4">
      <div className="min-h-14 rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-sm font-bold text-[#120f26]">
        {partes.length ? partes.join(' ') : '…'}
      </div>
      {paso < config.slots.length && (
        <div className="flex flex-wrap justify-center gap-2">
          {opciones[paso].map((o) => (
            <motion.button
              key={o.t}
              type="button"
              animate={mal === o.t ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
              onClick={() => elegir(o)}
              className={`cursor-pointer rounded-2xl border-4 px-3 py-2 text-xs font-bold transition ${
                mal === o.t ? 'border-red-400 bg-red-900/50' : 'border-white/30 bg-[#2c2552] hover:border-amber-300'
              }`}
            >
              {o.t}
            </motion.button>
          ))}
        </div>
      )}
    </div>
  )
}

Object.assign(TIPOS, { orden: Orden, interruptores: Interruptores, clasificar: Clasificar, atrapar: Atrapar, frase: Frase })

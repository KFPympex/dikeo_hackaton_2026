import { AnimatePresence, motion } from 'motion/react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Brain, Lightbulb, MessageSquare, RotateCcw, ShieldCheck, Sparkles, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import spriteFail from './assets/sprite-fail.png'
import spriteIdle from './assets/sprite-idle.png'
import spriteWalk from './assets/sprite-walk.png'
import { Fondo } from './FondosEscena'
import { GraficoDecision } from './GraficoDecision'
import { Cadena, Icono } from './Iconos'
import { ESCENAS, LIMITES, NPC_POS, POS_FIJAS, SLOTS, START } from './niveles'
import { Puzzle, barajar } from './Puzzles'

// Carga dinámica de retratos de diálogo, NPCs e ilustraciones de decisión
const DIALOGO_IMGS = import.meta.glob('./assets/dialogos/*.jpg', { eager: true, import: 'default' })
const NPC_IMGS = import.meta.glob('./assets/npc/*.png', { eager: true, import: 'default' })
const DECISION_IMGS = import.meta.glob('./assets/decisiones/*.jpg', { eager: true, import: 'default' })

const getImg = (mapa, nombre, ext) => mapa[`./assets/${nombre}.${ext}`] ?? null

const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.6)

/**
 * Juego de la Zona 1 · TOMA DE DECISIONES RESPONSABLES ("Camino Consciente")
 * Contrato del catálogo: recibe { onFinish } y llama onFinish({ score, total })
 * con las escenas resueltas a la primera (score) de las 8 escenas (total).
 *
 * CAMINO CONSCIENTE — RPG Interactivo
 * - Muévete libremente por el escenario con las flechas del teclado (o WASD / cruceta táctil).
 * - Acércate al personaje de la escena y presiona E / Espacio (o haz clic) para hablar y ver su retrato con globo de diálogo.
 * - Presiona P (o el botón Pensar) para ver las consecuencias de cada camino antes de decidir.
 * - Acércate a una de las opciones del mapa y presiona E / Espacio (o haz clic) para tomar esa decisión.
 * - Si eliges la decisión consciente, completas el mini puzzle y ves la ilustración del resultado.
 */
export default function TomaDeDecisiones({ onFinish }) {
  const [inicio, setInicio] = useState(false)
  const [idx, setIdx] = useState(0)
  const [maxDesbloqueado, setMaxDesbloqueado] = useState(0)
  const [luz, setLuz] = useState(0)
  const [aciertos, setAciertos] = useState(0)
  const [fallo, setFallo] = useState(false)

  // Fases: explorando | dialogo | puzzle | resultado
  const [fase, setFase] = useState('dialogo')
  const [dIdx, setDIdx] = useState(0)
  const [pensando, setPensando] = useState(false)
  const [orden, setOrden] = useState([])
  const [elegida, setElegida] = useState(null)
  const [fin, setFin] = useState(false)

  // Posición y movimiento RPG del jugador
  const [pos, setPos] = useState(START)
  const [dir, setDir] = useState('right') // 'left' | 'right'
  const [caminando, setCaminando] = useState(false)
  const keysRef = useRef(new Set())

  const escena = ESCENAS[idx]
  const mapaFijo = POS_FIJAS[escena.id] ?? null
  const slots = SLOTS[escena.opciones.length]

  useEffect(() => {
    setOrden(mapaFijo ? escena.opciones : barajar(escena.opciones))
    setFase('dialogo')
    setDIdx(0)
    setPensando(false)
    setElegida(null)
    setFallo(false)
    setPos(START)
    setDir('right')
    setCaminando(false)
  }, [idx, escena, mapaFijo])

  // Objeto o NPC más cercano dentro del rango de interacción
  const cercano = useMemo(() => {
    if (fase !== 'explorando') return null
    let mejor = null
    let minD = 15

    const dNpc = dist(pos, NPC_POS)
    if (dNpc < minD) {
      minD = dNpc
      mejor = { tipo: 'npc' }
    }

    orden.forEach((op, i) => {
      const s = mapaFijo ? mapaFijo[op.id] : slots[i]
      if (!s) return
      const d = dist(pos, s)
      if (d < minD) {
        minD = d
        mejor = { tipo: 'opcion', op, slot: s }
      }
    })
    return mejor
  }, [fase, pos, orden, slots, mapaFijo])

  const tomarDecision = useCallback((op) => {
    setPensando(false)
    setElegida(op)
    if (op.buena) {
      setFase('puzzle')
    } else {
      setFallo(true)
      setFase('resultado')
    }
  }, [])

  const interactuar = useCallback(() => {
    if (!cercano) return
    if (cercano.tipo === 'npc') {
      setDIdx(0)
      setFase('dialogo')
    } else if (cercano.tipo === 'opcion') {
      tomarDecision(cercano.op)
    }
  }, [cercano, tomarDecision])

  const avanzarDialogo = useCallback(() => {
    if (dIdx + 1 < escena.dialogo.length) {
      setDIdx((d) => d + 1)
    } else {
      setFase('explorando')
    }
  }, [dIdx, escena.dialogo.length])

  // Bucle de movimiento con flechas / WASD
  useEffect(() => {
    if (!inicio || fin) return

    const onKeyDown = (e) => {
      const k = e.key
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) {
        e.preventDefault()
      }

      if (fase === 'dialogo' && (k === 'Enter' || k === ' ' || k.toLowerCase() === 'e')) {
        e.preventDefault()
        avanzarDialogo()
        return
      }

      if (fase === 'resultado' && (k === 'Enter' || k === ' ' || k.toLowerCase() === 'e')) {
        e.preventDefault()
        if (elegida?.buena) seguir()
        else rebobinar()
        return
      }

      if (fase === 'explorando') {
        if (k.toLowerCase() === 'p') {
          setPensando((p) => !p)
          return
        }
        if (k === 'Enter' || k === ' ' || k.toLowerCase() === 'e') {
          e.preventDefault()
          interactuar()
          return
        }
      }

      keysRef.current.add(k.toLowerCase())
    }

    const onKeyUp = (e) => {
      keysRef.current.delete(e.key.toLowerCase())
    }

    const onBlur = () => keysRef.current.clear()

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)

    let rafId
    let last = performance.now()

    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      if (fase === 'explorando') {
        const keys = keysRef.current
        let dx = 0
        let dy = 0
        if (keys.has('arrowleft') || keys.has('a')) dx -= 1
        if (keys.has('arrowright') || keys.has('d')) dx += 1
        if (keys.has('arrowup') || keys.has('w')) dy += 1
        if (keys.has('arrowdown') || keys.has('s')) dy -= 1

        if (dx !== 0 || dy !== 0) {
          const mag = Math.hypot(dx, dy)
          const speedX = 34 * dt
          const speedY = 24 * dt
          if (dx < 0) setDir('left')
          else if (dx > 0) setDir('right')
          setCaminando(true)
          setPos((prev) => ({
            x: Math.max(LIMITES.xMin, Math.min(LIMITES.xMax, prev.x + (dx / mag) * speedX)),
            y: Math.max(LIMITES.yMin, Math.min(LIMITES.yMax, prev.y + (dy / mag) * speedY)),
          }))
        } else {
          setCaminando(false)
        }
      } else {
        setCaminando(false)
      }

      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [inicio, fin, fase, elegida, idx, avanzarDialogo, interactuar])

  // Helpers para cruceta táctil / mouse
  const setPadKey = (key, down) => {
    if (down) keysRef.current.add(key)
    else keysRef.current.delete(key)
  }

  function puzzleListo() {
    setLuz((l) => l + 1)
    if (!fallo) setAciertos((a) => a + 1)
    setFase('resultado')
  }

  function rebobinar() {
    setFase('explorando')
    setElegida(null)
    setPos(START)
    setPensando(false)
  }

  function seguir() {
    if (idx + 1 < ESCENAS.length) {
      setMaxDesbloqueado((m) => Math.max(m, idx + 1))
      setIdx((i) => i + 1)
    } else {
      setFin(true)
    }
  }

  const bueno = fase === 'resultado' && elegida?.buena
  const malo = fase === 'resultado' && elegida && !elegida.buena
  const nivelLuz = luz / ESCENAS.length

  const sprite = malo ? spriteFail : caminando || bueno ? spriteWalk : spriteIdle
  const flipSprite = dir === 'right' && !malo

  // ---------- Pantalla de inicio ----------
  if (!inicio) {
    return (
      <div className="relative h-[500px] w-full overflow-hidden rounded-3xl border-4 border-[#120f26] shadow-2xl select-none">
        <Fondo escena="patio" luz={0} />
        <img
          src={spriteIdle}
          alt="Personaje"
          className="absolute bottom-[16%] left-[22%] h-36 w-auto -scale-x-100 drop-shadow-xl"
        />
        <div className="absolute inset-x-0 top-6 text-center">
          <h2 className="text-3xl font-black tracking-widest text-white drop-shadow-[0_4px_0_#120f26] sm:text-4xl">CAMINO CONSCIENTE</h2>
          <p className="mt-1 font-display text-lg font-semibold text-amber-100 drop-shadow-[0_2px_0_#120f26]">Toma de decisiones responsables</p>
          <p className="mt-2 inline-block rounded-full bg-[#120f26]/80 px-4 py-1 text-xs font-bold tracking-wider text-amber-200 uppercase">
            RPG Interactivo · Muévete con las flechas y decide con conciencia
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex h-24 items-center justify-center border-t-4 border-[#3b3360] bg-[#272041]/95">
          <button
            type="button"
            onClick={() => setInicio(true)}
            className="flex cursor-pointer items-center gap-3 rounded-2xl bg-amber-400 px-8 py-2.5 text-2xl font-black tracking-wider text-[#120f26] shadow-lg transition hover:scale-105"
          >
            COMENZAR AVENTURA
          </button>
        </div>
      </div>
    )
  }

  // ---------- Pantalla final ----------
  if (fin) {
    return (
      <div className="relative h-[500px] w-full overflow-hidden rounded-3xl border-4 border-[#120f26] shadow-2xl select-none">
        <Fondo escena="asamblea" luz={1} />
        <motion.img
          src={spriteWalk}
          alt="Personaje"
          initial={{ left: '10%' }}
          animate={{ left: '48%' }}
          transition={{ duration: 2 }}
          className="absolute bottom-[16%] h-36 w-auto -scale-x-100 drop-shadow-xl"
        />
        <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.2 }} className="absolute top-[10%] left-1/2 -translate-x-1/2 text-amber-300 drop-shadow-[0_0_30px_#ffb347]">
          <Icono n="Sun" className="size-24" strokeWidth={1.6} />
        </motion.div>
        <div className="absolute inset-x-0 bottom-0 flex h-24 items-center justify-center gap-6 border-t-4 border-[#3b3360] bg-[#272041]/95">
          <span className="flex gap-1.5 text-white">
            {ESCENAS.map((e, i) => (
              <Icono key={e.id} n={i < aciertos ? 'Sun' : 'Moon'} className={`size-7 ${i < aciertos ? 'text-amber-300' : 'text-white/30'}`} />
            ))}
          </span>
          <button
            type="button"
            onClick={() => onFinish({ score: aciertos, total: ESCENAS.length })}
            className="flex cursor-pointer items-center gap-2 rounded-2xl bg-amber-400 px-6 py-2.5 font-black text-[#120f26] transition hover:scale-105"
          >
            Ver resultado <ArrowRight className="size-5" />
          </button>
        </div>
      </div>
    )
  }

  const linea = escena.dialogo[dIdx]
  const npcSprite = getImg(NPC_IMGS, `npc/${escena.id}`, 'png')
  const retratoDialogo =
    linea?.q === 'npc'
      ? getImg(DIALOGO_IMGS, `dialogos/${escena.id}`, 'jpg')
      : getImg(DIALOGO_IMGS, 'dialogos/protagonista', 'jpg')

  const imgDecision = elegida ? getImg(DECISION_IMGS, `decisiones/${escena.id}-${elegida.id}`, 'jpg') : null

  return (
    <div className="space-y-2.5">
      {/* Barra superior progresiva: niveles en azul (desbloqueados) y gris (pendientes) */}
      <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#1b1636] px-4 py-2.5 text-xs font-bold text-white shadow">
        {ESCENAS.map((e, i) => {
          const desbloqueado = i <= maxDesbloqueado
          const actual = i === idx
          return (
            <button
              key={e.id}
              type="button"
              disabled={!desbloqueado}
              onClick={() => desbloqueado && setIdx(i)}
              className={`flex size-8 items-center justify-center rounded-full transition ${
                actual
                  ? 'cursor-pointer bg-sky-400 text-[#0b1f3a] ring-2 ring-white shadow-[0_0_10px_rgba(56,189,248,0.8)]'
                  : desbloqueado
                    ? 'cursor-pointer bg-sky-600 text-white hover:bg-sky-500'
                    : 'cursor-not-allowed bg-slate-700 text-slate-400'
              }`}
              title={`Nivel ${i + 1}`}
            >
              {i + 1}
            </button>
          )
        })}
      </div>

      {/* ESCENARIO RPG */}
      <div
        className="relative h-[500px] w-full overflow-hidden rounded-3xl border-4 border-[#120f26] shadow-2xl select-none"
        style={{ animation: malo ? 'shake 0.4s' : undefined }}
      >
        <style>{`@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}`}</style>

        <AnimatePresence mode="wait">
          <motion.div key={escena.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="absolute inset-0">
            <Fondo escena={escena.id} luz={nivelLuz} />
          </motion.div>
        </AnimatePresence>

        {/* CAMINOS Y CASILLAS PARA PLANTILLAS 3-8 (patrón de senderos con piedras doradas) */}
        {!mapaFijo && (
          <>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-10 h-full w-full">
              <g fill="none" stroke="#b9935a" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
                <path d={`M ${START.x} ${100 - START.y} L ${NPC_POS.x} ${100 - NPC_POS.y}`} vectorEffect="non-scaling-stroke" />
                {slots.map((s, i) => (
                  <path
                    key={i}
                    d={`M ${NPC_POS.x} ${100 - NPC_POS.y} Q ${(NPC_POS.x + s.x) / 2 - 4} ${100 - s.y} ${s.x} ${100 - s.y}`}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </g>
              <g fill="none" stroke="#f0d9a7" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
                <path d={`M ${START.x} ${100 - START.y} L ${NPC_POS.x} ${100 - NPC_POS.y}`} vectorEffect="non-scaling-stroke" />
                {slots.map((s, i) => (
                  <path
                    key={i}
                    d={`M ${NPC_POS.x} ${100 - NPC_POS.y} Q ${(NPC_POS.x + s.x) / 2 - 4} ${100 - s.y} ${s.x} ${100 - s.y}`}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </g>

              {/* Piedras doradas a lo largo de los caminos (como en tus mapas 1 y 2) */}
              <ellipse cx="21" cy={100 - START.y} rx="2.6" ry="2.2" fill="#facc15" stroke="#a16207" strokeWidth="0.45" />
              {slots.map((s, i) =>
                [0.32, 0.58, 0.8].map((t, k) => {
                  const cx = (1 - t) * (1 - t) * NPC_POS.x + 2 * (1 - t) * t * ((NPC_POS.x + s.x) / 2 - 4) + t * t * s.x
                  const cy = (1 - t) * (1 - t) * (100 - NPC_POS.y) + 2 * (1 - t) * t * (100 - s.y) + t * t * (100 - s.y)
                  return <ellipse key={`${i}-${k}`} cx={cx} cy={cy} rx="2.2" ry="1.8" fill="#facc15" stroke="#a16207" strokeWidth="0.4" />
                }),
              )}
            </svg>

            {/* Casilla de inicio verde con letrero de madera */}
            <div style={{ left: `${START.x}%`, bottom: `${START.y}%` }} className="pointer-events-none absolute z-10 -translate-x-1/2 translate-y-1/2 text-center">
              <div className="mb-1 inline-block rounded border-2 border-[#451a03] bg-[#d9a76a] px-2 py-0.5 text-[10px] font-black text-[#2b1204] shadow">
                Inicio
              </div>
              <div className="h-7 w-14 rounded-full border-4 border-emerald-700 bg-emerald-400 shadow-md ring-2 ring-white/70" />
            </div>

            {/* Casilla dorada del cruce */}
            <div style={{ left: `${NPC_POS.x}%`, bottom: `${NPC_POS.y}%` }} className="pointer-events-none absolute z-10 -translate-x-1/2 translate-y-1/2">
              <div className="h-8 w-16 rounded-full border-4 border-amber-700 bg-amber-300 shadow-md ring-2 ring-white/80" />
            </div>
          </>
        )}

        {/* NPC del mapa */}
        <button
          type="button"
          onClick={() => {
            if (fase === 'explorando') {
              setDIdx(0)
              setFase('dialogo')
            }
          }}
          style={{ left: `${NPC_POS.x}%`, bottom: `${NPC_POS.y}%`, zIndex: Math.round(90 - NPC_POS.y) }}
          className="absolute -translate-x-1/2 cursor-pointer text-center focus:outline-none"
        >
          {cercano?.tipo === 'npc' && (
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="mb-1 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-black text-[#120f26] shadow"
            >
              <MessageSquare className="size-3" /> [E] Hablar
            </motion.div>
          )}
          {npcSprite && (
            <img src={npcSprite} alt="Personaje de la escena" className="h-24 w-auto object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]" />
          )}
        </button>

        {/* CASILLAS DE CAMINOS */}
        {orden.map((op, i) => {
          const s = mapaFijo ? mapaFijo[op.id] : slots[i]
          if (!s) return null
          const estaCerca = cercano?.tipo === 'opcion' && cercano.op.id === op.id
          return (
            <div
              key={op.id}
              style={{ left: `${s.x}%`, bottom: `${s.y}%`, zIndex: Math.round(85 - s.y) }}
              className="absolute -translate-x-1/2 translate-y-1/2 text-center"
            >
              <AnimatePresence>
                {pensando && fase === 'explorando' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.6, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    className="absolute -top-16 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-2xl bg-white/95 px-3 py-1.5 text-[#1b1636] shadow-lg"
                  >
                    <Cadena items={op.pensar} flechas className="size-5" />
                  </motion.div>
                )}
              </AnimatePresence>

              {mapaFijo ? (
                /* En mapas 1 y 2: zona clicable limpia sin brillo ni mancha encima del disco */
                <button
                  type="button"
                  disabled={fase !== 'explorando'}
                  onClick={() => tomarDecision(op)}
                  className="relative flex h-14 w-24 cursor-pointer items-center justify-center rounded-full focus:outline-none"
                >
                  {estaCerca && (
                    <motion.span
                      animate={{ y: [0, -4, 0] }}
                      transition={{ repeat: Infinity, duration: 0.9 }}
                      className="absolute -top-8 rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-black text-white shadow"
                    >
                      [E] Elegir
                    </motion.span>
                  )}
                </button>
              ) : (
                <>
                  {/* Flecha naranja animada */}
                  {fase === 'explorando' && (
                    <motion.div
                      animate={{ y: [0, -6, 0] }}
                      transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.15 }}
                      className="pointer-events-none absolute -top-13 left-1/2 z-20 -translate-x-1/2"
                    >
                      {estaCerca ? (
                        <span className="inline-block whitespace-nowrap rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-black text-white shadow ring-2 ring-white">
                          [E] Elegir
                        </span>
                      ) : (
                        <svg width="24" height="24" viewBox="0 0 26 26" className="drop-shadow-[0_3px_2px_rgba(0,0,0,0.45)]">
                          <polygon
                            points="13,24 2,11 9,11 9,2 17,2 17,11 24,11"
                            fill="#f97316"
                            stroke="#ffffff"
                            strokeWidth="2"
                          />
                        </svg>
                      )}
                    </motion.div>
                  )}

                  {/* Gráfico representativo + disco dorado biselado + letrero RPG */}
                  <motion.button
                    type="button"
                    disabled={fase !== 'explorando'}
                    onClick={() => tomarDecision(op)}
                    whileHover={fase === 'explorando' ? { scale: 1.08, y: -3 } : {}}
                    whileTap={{ scale: 0.95 }}
                    className="group relative flex cursor-pointer flex-col items-center focus:outline-none"
                  >
                    <div className="relative z-10 -mb-5">
                      <GraficoDecision id={op.id} />
                    </div>
                    <svg width="96" height="44" viewBox="0 0 96 44" className="drop-shadow-lg">
                      <ellipse cx="48" cy="26" rx="44" ry="15" fill={estaCerca ? '#c2410c' : '#a16207'} stroke="#451a03" strokeWidth="2.5" />
                      <ellipse cx="48" cy="20" rx="42" ry="14" fill={estaCerca ? '#fb923c' : '#facc15'} stroke={estaCerca ? '#ffffff' : '#ca8a04'} strokeWidth="2.5" />
                      <ellipse cx="48" cy="20" rx="32" ry="10" fill="none" stroke={estaCerca ? '#fed7aa' : '#eab308'} strokeWidth="2" />
                    </svg>
                    <span className="-mt-0.5 whitespace-nowrap rounded-lg border border-amber-300/40 bg-[#1b1636]/95 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-100 shadow">
                      {op.titulo}
                    </span>
                  </motion.button>
                </>
              )}
            </div>
          )
        })}

        {/* PERSONAJE JUGABLE */}
        <div
          style={{
            left: `${pos.x}%`,
            bottom: `${pos.y}%`,
            zIndex: Math.round(92 - pos.y),
          }}
          className="pointer-events-none absolute -translate-x-1/2"
        >
          <div className="absolute -bottom-1 left-1/2 h-3 w-12 -translate-x-1/2 rounded-full bg-black/45 blur-[2px]" />
          <motion.img
            src={sprite}
            alt="Protagonista"
            animate={caminando ? { y: [0, -7, 0] } : { y: 0 }}
            transition={caminando ? { repeat: Infinity, duration: 0.28 } : {}}
            className={`relative h-24 w-auto object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.65)] ${
              flipSprite ? '-scale-x-100' : ''
            }`}
          />
        </div>

        {/* TARJETA DIDÁCTICA INFERIOR IZQUIERDA (vista previa al pararte en un camino) */}
        <AnimatePresence>
          {fase === 'explorando' && cercano?.tipo === 'opcion' && (
            <motion.div
              key={cercano.op.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="absolute bottom-3 left-3 z-40 max-w-sm rounded-2xl border-2 border-amber-300/60 bg-[#1b1636]/95 p-3 text-white shadow-xl backdrop-blur-xs"
            >
              <div className="space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-black text-amber-300">
                  <BookOpen className="size-3.5" /> Camino: {cercano.op.titulo}
                </p>
                <p className="text-xs leading-snug text-white/90">{cercano.op.resumen}</p>
                <button
                  type="button"
                  onClick={() => tomarDecision(cercano.op)}
                  className="mt-1 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-black text-[#120f26] hover:bg-amber-300"
                >
                  Confirmar decisión [E]
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cruceta táctil / mouse en esquina inferior derecha durante exploración */}
        {fase === 'explorando' && (
          <div className="absolute right-3 bottom-3 z-40 flex items-end gap-2">
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-black/45 p-1.5 backdrop-blur-xs">
              <div />
              <button
                type="button"
                onMouseDown={() => setPadKey('arrowup', true)}
                onMouseUp={() => setPadKey('arrowup', false)}
                onMouseLeave={() => setPadKey('arrowup', false)}
                onTouchStart={(e) => { e.preventDefault(); setPadKey('arrowup', true) }}
                onTouchEnd={() => setPadKey('arrowup', false)}
                className="flex size-8 items-center justify-center rounded-lg bg-white/15 text-white active:bg-amber-400 active:text-[#120f26]"
              >
                <ArrowUp className="size-4" />
              </button>
              <div />
              <button
                type="button"
                onMouseDown={() => setPadKey('arrowleft', true)}
                onMouseUp={() => setPadKey('arrowleft', false)}
                onMouseLeave={() => setPadKey('arrowleft', false)}
                onTouchStart={(e) => { e.preventDefault(); setPadKey('arrowleft', true) }}
                onTouchEnd={() => setPadKey('arrowleft', false)}
                className="flex size-8 items-center justify-center rounded-lg bg-white/15 text-white active:bg-amber-400 active:text-[#120f26]"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                onMouseDown={() => setPadKey('arrowdown', true)}
                onMouseUp={() => setPadKey('arrowdown', false)}
                onMouseLeave={() => setPadKey('arrowdown', false)}
                onTouchStart={(e) => { e.preventDefault(); setPadKey('arrowdown', true) }}
                onTouchEnd={() => setPadKey('arrowdown', false)}
                className="flex size-8 items-center justify-center rounded-lg bg-white/15 text-white active:bg-amber-400 active:text-[#120f26]"
              >
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                onMouseDown={() => setPadKey('arrowright', true)}
                onMouseUp={() => setPadKey('arrowright', false)}
                onMouseLeave={() => setPadKey('arrowright', false)}
                onTouchStart={(e) => { e.preventDefault(); setPadKey('arrowright', true) }}
                onTouchEnd={() => setPadKey('arrowright', false)}
                className="flex size-8 items-center justify-center rounded-lg bg-white/15 text-white active:bg-amber-400 active:text-[#120f26]"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        )}

        {/* OVERLAY DE DIÁLOGO CON TUS RETRATOS Y EL TEXTO DENTRO DEL GLOBO */}
        <AnimatePresence>
          {fase === 'dialogo' && linea && (
            <motion.div
              key={`${escena.id}-${dIdx}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[150] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
            >
              <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border-4 border-[#3b3360] bg-white shadow-2xl">
                {retratoDialogo && (
                  <img
                    src={retratoDialogo}
                    alt="Diálogo"
                    className="h-auto w-full object-contain"
                  />
                )}

                {/* Texto posicionado exactamente dentro del globo de diálogo de tu imagen */}
                <div
                  style={{ left: '53%', top: '7%', width: '40%', height: '39%' }}
                  className="absolute flex items-center justify-center p-3 text-center"
                >
                  <p className="text-[10px] leading-tight font-bold text-[#1b1636] sm:text-sm sm:leading-snug">
                    {linea.t}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={avanzarDialogo}
                  className="absolute right-4 bottom-4 flex cursor-pointer items-center gap-1.5 rounded-2xl bg-[#1b1636] px-4 py-2 text-xs font-black text-amber-300 shadow-lg transition hover:scale-105"
                >
                  {dIdx + 1 < escena.dialogo.length ? 'Siguiente' : 'Explorar'} <ArrowRight className="size-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MINI PUZZLE (cuando elige la decisión consciente) */}
        {fase === 'puzzle' && <Puzzle key={escena.id} config={escena.puzzle} onDone={puzzleListo} />}

        {/* RESULTADO DE LA DECISIÓN CON ILUSTRACIÓN GENERADA */}
        <AnimatePresence>
          {fase === 'resultado' && elegida && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[150] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
            >
              <div
                className={`w-full max-w-lg overflow-hidden rounded-3xl border-4 bg-[#1b1636] text-white shadow-2xl ${
                  bueno ? 'border-amber-300' : 'border-red-400'
                }`}
              >
                {/* Imagen generada de la decisión (o escena visual si no hay imagen para esa variante) */}
                <div className="relative h-60 w-full overflow-hidden bg-[#120f26]">
                  {imgDecision ? (
                    <img
                      src={imgDecision}
                      alt={elegida.lectura}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="relative flex h-full w-full items-center justify-center">
                      <Fondo escena={escena.id} luz={bueno ? 1 : 0} />
                      <div className="relative z-10 flex items-center gap-6">
                        <img
                          src={bueno ? spriteWalk : spriteFail}
                          alt="Reacción"
                          className="h-36 w-auto drop-shadow-xl"
                        />
                        <div className={`flex size-20 items-center justify-center rounded-3xl border-4 shadow-xl ${bueno ? 'border-amber-300 bg-amber-400 text-[#120f26]' : 'border-red-400 bg-red-500 text-white'}`}>
                          <Icono n={elegida.icono} className="size-10" />
                        </div>
                      </div>
                    </div>
                  )}

                  <span
                    className={`absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black shadow ${
                      bueno ? 'bg-amber-400 text-[#120f26]' : 'bg-red-500 text-white'
                    }`}
                  >
                    <Sparkles className="size-3.5" />
                    {bueno ? 'Decisión consciente' : 'Consecuencia'}
                  </span>
                </div>

                {/* Reflexión didáctica + tip práctico + botón siguiente o reintentar */}
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold tracking-wide text-amber-300 uppercase">
                        {escena.derecho}
                      </p>
                      <p className="text-sm font-semibold leading-snug text-white">{elegida.lectura}</p>
                    </div>
                    {bueno ? (
                      <button
                        type="button"
                        onClick={seguir}
                        className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-amber-400 text-[#120f26] transition hover:scale-110"
                        title="Siguiente escena"
                      >
                        <ArrowRight className="size-6" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={rebobinar}
                        className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-red-500 text-white transition hover:scale-110"
                        title="Intentar otra decisión"
                      >
                        <RotateCcw className="size-5" />
                      </button>
                    )}
                  </div>

                  {bueno && escena.tip && (
                    <div className="flex items-start gap-2 rounded-xl border border-emerald-400/35 bg-emerald-950/60 px-3 py-2 text-xs text-emerald-100">
                      <Lightbulb className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                      <span>
                        <strong>Para tu vida diaria:</strong> {escena.tip}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

import confetti from 'canvas-confetti'
import { Backpack, ChevronLeft, ChevronRight, GraduationCap, Heart, Lightbulb, Play, School } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { IconoDato } from '@/components/Icono'
import { cx, Mascota } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import { BARRERAS, DERECHOS, META_RONDA, RONDAS, SABIAS_QUE, UTILES } from './datos'

const TOTAL = META_RONDA * RONDAS.length
const VIDAS = 3
const VEL_DIKEO = 1.15 // anchos del campo por segundo (botones / teclado)
const VEL_ARRASTRE = 2.2 // al seguir el dedo
const azarDe = (lista) => lista[Math.floor(Math.random() * lista.length)]
/** Lo necesario para dibujar un cuadro (React no lee la simulación directamente). */
const foto = (s) => ({ x: s.x, dir: s.dir, golpe: s.golpe, atrapo: s.atrapo, t: s.t, items: s.items.map((it) => ({ ...it })) })

/**
 * Juego de la Zona 5 · MOCHILA DEL SABER.
 * DIKEO va a la escuela: atrapa útiles (y birretes dorados con derechos) y
 * esquiva las barreras que alejan a niñas y niños de la escuela.
 * Tres rondas (primaria, secundaria, bachillerato). Se juega arrastrando el
 * dedo, con los botones o con flechas / A-D.
 * Contrato del catálogo: onFinish({ score: puntos (máx. 45), total: 45 }).
 */
export default function MochilaDelSaber({ onFinish }) {
  const { edad } = useAuth()
  const ajusteEdad = !edad ? 1 : edad <= 9 ? 0.8 : edad >= 14 ? 1.12 : 1
  const campo = useRef(null)
  const terminado = useRef(false)
  const sim = useRef(null)
  const [fase, setFase] = useState('intro') // intro · jugando · entreRondas · fin
  const [ronda, setRonda] = useState(0)
  const [puntos, setPuntos] = useState(0)
  const [vidas, setVidas] = useState(VIDAS)
  const [aviso, setAviso] = useState(null) // { texto, tipo }
  const [vista, setVista] = useState(null) // copia de la simulación para dibujar cada cuadro

  const avisar = useCallback((texto, tipo) => {
    setAviso({ texto, tipo, id: Math.random() })
  }, [])
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), aviso.tipo === 'barrera' ? 2600 : 2200)
    return () => clearTimeout(t)
  }, [aviso])

  const terminar = useCallback(
    (total) => {
      if (terminado.current) return
      terminado.current = true
      setFase('fin')
      if (total >= TOTAL * 0.6) confetti({ particleCount: 140, spread: 90, origin: { y: 0.6 }, colors: ['#354f98', '#ce6d33', '#ffb83d', '#19d3b8'] })
      setTimeout(() => onFinish({ score: Math.min(total, TOTAL), total: TOTAL }), 1400)
    },
    [onFinish],
  )

  function empezarRonda(n) {
    sim.current = {
      x: sim.current?.x ?? 0.5,
      dir: 0,
      objetivo: null,
      items: [],
      t: 0,
      siguiente: 0.4,
      id: 0,
      puntos: sim.current?.puntos ?? 0,
      vidas: sim.current?.vidas ?? VIDAS,
      golpe: 0,
      atrapo: 0,
    }
    setVista(foto(sim.current))
    setRonda(n)
    setFase('jugando')
  }

  // ---------------- Ciclo del juego ----------------
  useEffect(() => {
    if (fase !== 'jugando') return
    const r = RONDAS[ronda]
    let anterior = performance.now()
    let id
    const paso = (ahora) => {
      const s = sim.current
      const dt = Math.min((ahora - anterior) / 1000, 0.05)
      anterior = ahora
      if (!document.hidden) {
        s.t += dt
        // Mover a DIKEO
        if (s.objetivo != null) {
          const falta = s.objetivo - s.x
          s.x += Math.sign(falta) * Math.min(Math.abs(falta), VEL_ARRASTRE * dt)
          s.dir = Math.abs(falta) > 0.01 ? Math.sign(falta) : 0
        } else {
          s.x += s.dir * VEL_DIKEO * dt
        }
        s.x = Math.min(0.92, Math.max(0.08, s.x))
        // Nuevos objetos
        s.siguiente -= dt
        if (s.siguiente <= 0 && s.t < r.segundos - 1.2) {
          s.siguiente = r.cada * (0.8 + Math.random() * 0.4)
          const azar = Math.random()
          const tipo = azar < r.barreras ? 'barrera' : azar < r.barreras + 0.09 ? 'derecho' : 'util'
          const dato = tipo === 'barrera' ? azarDe(BARRERAS) : tipo === 'util' ? azarDe(UTILES) : { icono: 'GraduationCap', nombre: 'Derecho' }
          s.items.push({ id: s.id++, x: 0.1 + Math.random() * 0.8, y: -0.08, tipo, dato, giro: (Math.random() - 0.5) * 40, vel: r.velocidad * ajusteEdad * (0.9 + Math.random() * 0.25) })
        }
        // Caída y choques con DIKEO
        for (const it of s.items) {
          it.y += it.vel * dt
          if (!it.fuera && it.y > 0.74 && it.y < 0.9 && Math.abs(it.x - s.x) < 0.11) {
            it.fuera = true
            if (it.tipo === 'barrera') {
              s.vidas -= 1
              s.golpe = 0.5
              setVidas(s.vidas)
              avisar(it.dato.consejo, 'barrera')
              if (navigator.vibrate) navigator.vibrate(120)
            } else {
              s.puntos += it.tipo === 'derecho' ? 2 : 1
              s.atrapo = 0.25
              setPuntos(s.puntos)
              if (it.tipo === 'derecho') avisar(azarDe(DERECHOS), 'derecho')
            }
          }
        }
        s.items = s.items.filter((it) => !it.fuera && it.y < 1.08)
        s.golpe = Math.max(0, s.golpe - dt)
        s.atrapo = Math.max(0, s.atrapo - dt)

        if (s.vidas <= 0) return terminar(s.puntos)
        if (s.t >= r.segundos) {
          if (ronda < RONDAS.length - 1) {
            setFase('entreRondas')
            return
          }
          return terminar(s.puntos)
        }
        setVista(foto(s))
      }
      id = requestAnimationFrame(paso)
    }
    id = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(id)
  }, [fase, ronda, ajusteEdad, avisar, terminar])

  // Teclado: flechas o A / D
  useEffect(() => {
    if (fase !== 'jugando') return
    const teclas = new Set()
    const actualizar = () => {
      if (!sim.current) return
      sim.current.objetivo = null
      sim.current.dir = (teclas.has('der') ? 1 : 0) - (teclas.has('izq') ? 1 : 0)
    }
    const lado = (e) => (['ArrowLeft', 'KeyA'].includes(e.code) ? 'izq' : ['ArrowRight', 'KeyD'].includes(e.code) ? 'der' : null)
    const abajo = (e) => {
      const l = lado(e)
      if (!l) return
      e.preventDefault()
      teclas.add(l)
      actualizar()
    }
    const arriba = (e) => {
      const l = lado(e)
      if (!l) return
      teclas.delete(l)
      actualizar()
    }
    window.addEventListener('keydown', abajo)
    window.addEventListener('keyup', arriba)
    return () => {
      window.removeEventListener('keydown', abajo)
      window.removeEventListener('keyup', arriba)
    }
  }, [fase])

  // Arrastrar el dedo (o el mouse) sobre el campo
  function seguirPuntero(e) {
    if (fase !== 'jugando' || !sim.current) return
    const r = campo.current.getBoundingClientRect()
    sim.current.objetivo = Math.min(0.92, Math.max(0.08, (e.clientX - r.left) / r.width))
  }
  const soltar = () => {
    if (sim.current) {
      sim.current.objetivo = null
      sim.current.dir = 0
    }
  }
  const empujar = (dir) => () => {
    if (!sim.current) return
    sim.current.objetivo = null
    sim.current.dir = dir
  }

  const s = vista
  const r = RONDAS[ronda]
  const restante = s && fase === 'jugando' ? Math.max(0, r.segundos - s.t) : r.segundos

  return (
    <div className="mx-auto max-w-xl space-y-3 select-none">
      {/* Marcador */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-sol-soft px-3 py-1 font-display text-sm font-semibold text-amber-700 ring-2 ring-sol/30">
          Ronda {ronda + 1}/{RONDAS.length} · {r.nombre}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-dikeo-azul/10 px-3 py-1 font-display font-semibold text-dikeo-azul" aria-live="polite">
          <Backpack className="size-4" /> {Math.min(puntos, TOTAL)}/{TOTAL}
        </span>
        <span className="ml-auto flex gap-0.5" aria-label={`${vidas} corazones`}>
          {Array.from({ length: VIDAS }, (_, i) => (
            <Heart key={i} className={cx('size-6', i < vidas ? 'fill-coral text-coral' : 'text-slate-300')} />
          ))}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100" aria-hidden>
        <div className="h-full rounded-full bg-gradient-to-r from-turquesa to-dikeo-azul" style={{ width: `${(restante / r.segundos) * 100}%` }} />
      </div>

      {/* Campo de juego */}
      <div
        ref={campo}
        onPointerDown={(e) => {
          // Solo se sigue el dedo mientras se juega (y nunca encima de un botón)
          if (fase !== 'jugando' || e.target.closest('button')) return
          e.currentTarget.setPointerCapture?.(e.pointerId)
          seguirPuntero(e)
        }}
        onPointerMove={(e) => e.buttons && seguirPuntero(e)}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        className="relative mx-auto aspect-[3/4] w-full max-w-[calc(66dvh*0.75)] touch-none overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-[#9fd6ff] via-[#cdeaff] to-[#f2fbff] shadow-lift ring-4 ring-white sm:aspect-[4/3] sm:max-w-[calc(66dvh*1.333)]"
        aria-label="Campo del juego Mochila del Saber"
        role="application"
      >
        <Escenario />

        {/* Objetos que caen */}
        {s?.items.map((it) => (
          <Objeto key={it.id} item={it} />
        ))}

        {/* DIKEO */}
        <div
          className="absolute bottom-[6%] w-[22%] max-w-32 -translate-x-1/2"
          style={{ left: `${(s?.x ?? 0.5) * 100}%` }}
        >
          <div
            className={cx('origin-bottom transition-transform duration-150', s?.golpe > 0 && 'animate-[temblor_0.25s_linear_2]')}
            style={{ transform: `rotate(${(s?.dir ?? 0) * 7}deg) scale(${s?.atrapo > 0 ? 1.08 : 1})` }}
          >
            <Mascota pose={s?.golpe > 0 ? 'curioso' : 'principal'} className={cx('w-full drop-shadow-lg', s?.golpe > 0 && 'opacity-80')} />
          </div>
          <span className="absolute inset-x-[15%] -bottom-1 h-2 rounded-full bg-navy/15 blur-[2px]" />
        </div>

        {/* Aviso (consejo o derecho) */}
        {aviso && fase === 'jugando' && (
          <p
            key={aviso.id}
            role="status"
            className={cx(
              'absolute inset-x-3 top-3 flex items-start gap-2 rounded-2xl px-3 py-2 text-sm font-bold shadow-soft sm:text-base',
              aviso.tipo === 'barrera' ? 'bg-coral-soft text-coral ring-2 ring-coral/30' : 'bg-sol-soft text-amber-800 ring-2 ring-sol/40',
            )}
          >
            {aviso.tipo === 'barrera' ? <Lightbulb className="mt-0.5 size-4 shrink-0" /> : <GraduationCap className="mt-0.5 size-4 shrink-0" />}
            {aviso.texto}
          </p>
        )}

        {/* Pantallas de inicio, entre rondas y final */}
        {fase === 'intro' && (
          <Tarjeta>
            <School className="mx-auto size-10 text-dikeo-azul" />
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">Mochila del Saber</h2>
            <p className="text-sm text-slate-600 sm:text-base">Ayuda a DIKEO a llegar a la escuela con la mochila llena.</p>
            <ul className="space-y-1.5 text-left text-sm font-semibold text-navy">
              <li className="flex items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-dikeo-azul ring-2 ring-celeste"><IconoDato n="BookOpen" className="size-4" /></span>
                Atrapa útiles: +1
              </li>
              <li className="flex items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-amber-400 text-white"><GraduationCap className="size-4" /></span>
                Birrete dorado: +2 y aprendes un derecho
              </li>
              <li className="flex items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-coral text-white"><IconoDato n="Ban" className="size-4" /></span>
                Esquiva las barreras o pierdes un corazón
              </li>
            </ul>
            <p className="text-xs text-slate-500">Arrastra el dedo, usa los botones o las flechas.</p>
            <BotonJugar onClick={() => empezarRonda(0)}>¡A la escuela!</BotonJugar>
          </Tarjeta>
        )}
        {fase === 'entreRondas' && (
          <Tarjeta>
            <p className="font-display text-sm font-semibold tracking-wide text-turquesa-dark uppercase">¡{r.nombre} terminada!</p>
            <h2 className="text-2xl font-bold text-navy">Llevas {Math.min(puntos, TOTAL)} de {TOTAL}</h2>
            <p className="rounded-2xl bg-sol-soft p-3 text-left text-sm text-amber-900">
              <b className="font-display">¿Sabías que...?</b> {SABIAS_QUE[ronda]}
            </p>
            <BotonJugar onClick={() => empezarRonda(ronda + 1)}>Seguir a {RONDAS[ronda + 1].nombre}</BotonJugar>
          </Tarjeta>
        )}
        {fase === 'fin' && (
          <Tarjeta>
            <Mascota pose={vidas > 0 ? 'saluda' : 'curioso'} className="mx-auto w-24" />
            <h2 className="text-2xl font-bold text-navy">{vidas > 0 ? '¡Llegaste a la escuela!' : 'Se acabaron los corazones'}</h2>
            <p className="text-slate-600">
              Juntaste {Math.min(puntos, TOTAL)} de {TOTAL} puntos.
            </p>
          </Tarjeta>
        )}
      </div>

      {/* Botones para celular */}
      <div className="flex items-center justify-between gap-3">
        <BotonLado etiqueta="Mover a la izquierda" onDown={empujar(-1)} onUp={soltar}>
          <ChevronLeft className="size-8" />
        </BotonLado>
        <p className="text-center text-xs font-bold text-slate-500">Arrastra sobre el campo o mantén presionado un botón</p>
        <BotonLado etiqueta="Mover a la derecha" onDown={empujar(1)} onUp={soltar}>
          <ChevronRight className="size-8" />
        </BotonLado>
      </div>
    </div>
  )
}

/** Fondo: nubes, la escuela al fondo y el camino. */
function Escenario() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {[
        ['left-[8%] top-[10%] w-[22%]', 0.9],
        ['right-[6%] top-[22%] w-[26%]', 0.75],
        ['left-[40%] top-[4%] w-[16%]', 0.6],
      ].map(([pos, op]) => (
        <span key={pos} className={cx('absolute aspect-[2/1] rounded-full bg-white', pos)} style={{ opacity: op }} />
      ))}
      {/* Escuela */}
      <div className="absolute top-[14%] left-1/2 w-[34%] -translate-x-1/2 opacity-90">
        <div className="mx-auto h-[1.2rem] w-[85%] bg-[#ce6d33] sm:h-6" style={{ clipPath: 'polygon(50% 0, 100% 100%, 0 100%)' }} />
        <div className="relative mx-auto grid aspect-[3/1.3] w-[78%] grid-cols-3 gap-[8%] rounded-b-md bg-[#f6d6a8] p-[6%]">
          <span className="rounded-sm bg-[#9fd6ff]" />
          <span className="rounded-t-md bg-[#354f98]" />
          <span className="rounded-sm bg-[#9fd6ff]" />
        </div>
      </div>
      {/* Pasto y camino */}
      <div className="absolute inset-x-0 bottom-0 h-[24%] bg-gradient-to-b from-[#b7e08e] to-[#98d070]" />
      <div className="absolute bottom-0 left-1/2 h-[24%] w-[46%] -translate-x-1/2 bg-[#f3c9a6]" style={{ clipPath: 'polygon(38% 0, 62% 0, 100% 100%, 0 100%)' }} />
    </div>
  )
}

/** Un objeto que cae: útil, birrete dorado o barrera. */
function Objeto({ item }) {
  const { tipo, dato } = item
  return (
    <div
      className="absolute flex w-[13%] max-w-16 min-w-10 -translate-x-1/2 -translate-y-1/2 flex-col items-center"
      style={{ left: `${item.x * 100}%`, top: `${item.y * 100}%` }}
    >
      <span
        className={cx(
          'grid aspect-square w-full place-items-center rounded-full shadow-soft',
          tipo === 'util' && 'bg-white text-dikeo-azul ring-4 ring-celeste/60',
          tipo === 'derecho' && 'bg-gradient-to-br from-amber-300 to-amber-500 text-white ring-4 ring-white',
          tipo === 'barrera' && 'bg-coral text-white ring-4 ring-white',
        )}
        style={{ transform: `rotate(${item.giro}deg)` }}
      >
        <IconoDato n={dato.icono} className="size-[55%]" />
      </span>
      {tipo === 'barrera' && (
        <span className="mt-0.5 rounded-md bg-white/95 px-1 text-center text-[10px] leading-tight font-extrabold whitespace-nowrap text-coral shadow-sm sm:text-xs">
          {dato.nombre}
        </span>
      )}
    </div>
  )
}

function Tarjeta({ children }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-white/45 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-sm space-y-3 rounded-[1.75rem] bg-white/95 p-5 text-center shadow-lift">{children}</div>
    </div>
  )
}

function BotonJugar({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn-juego inline-flex w-full items-center justify-center gap-2 rounded-full bg-dikeo-naranja px-6 py-3 font-display text-lg font-semibold text-white [--sombra:#9c4a1c]"
    >
      <Play className="size-5 fill-white" /> {children}
    </button>
  )
}

function BotonLado({ etiqueta, onDown, onUp, children }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      onPointerDown={(e) => {
        e.preventDefault()
        onDown()
      }}
      onPointerUp={onUp}
      onPointerLeave={onUp}
      onPointerCancel={onUp}
      onContextMenu={(e) => e.preventDefault()}
      className="btn-juego grid size-16 shrink-0 touch-none place-items-center rounded-full bg-dikeo-azul text-white [--sombra:#22356e] sm:size-14"
    >
      {children}
    </button>
  )
}

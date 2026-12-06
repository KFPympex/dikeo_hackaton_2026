import { Lock, Medal } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { cx, Mascota } from '@/components/ui'
import { ETIQUETA_ESTADO, ICONOS } from '../escena/iconos'
import { CAMINO, COLORES } from '../zonas'

/*
 * Datos del mundo que también usa el 3D (copiados aquí para no cargar three.js
 * en la vista 2D, que existe justamente para equipos sin WebGL).
 */
const RIO = { z: 0.6, ancho: 3.2 }
const AVENIDAS = [
  { eje: 'x', valor: -5.5 },
  { eje: 'z', valor: -17.5 },
]
const PARQUES = [
  { x: -21, z: -3, r: 4.2 },
  { x: 15, z: 16, r: 4 },
  { x: 21, z: -14, r: 3.6 },
]
// Rectángulo del mundo que se dibuja (x, z)
const X0 = -27
const X1 = 22
const Z0 = -21
const Z1 = 17

// Números repetibles: la decoración siempre sale igual
function azarCon(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Distancia de un punto al camino (como línea quebrada). */
function distanciaAlCamino(x, z) {
  let min = Infinity
  for (let i = 0; i < CAMINO.length - 1; i++) {
    const [ax, az] = CAMINO[i]
    const [bx, bz] = CAMINO[i + 1]
    const dx = bx - ax
    const dz = bz - az
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
    min = Math.min(min, Math.hypot(x - (ax + t * dx), z - (az + t * dz)))
  }
  return min
}

/** Proyección del mundo al dibujo. En vertical se gira para que las zonas vayan de arriba abajo. */
function crearProyeccion(vertical) {
  return vertical
    ? { ancho: Z1 - Z0, alto: X1 - X0, p: (x, z) => [Z1 - z, x - X0] }
    : { ancho: X1 - X0, alto: Z1 - Z0, p: (x, z) => [x - X0, z - Z0] }
}

/** Curva suave (Catmull-Rom → Bézier) por una lista de puntos ya proyectados. */
function curvaSuave(pts) {
  if (pts.length < 2) return ''
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`
  }
  return d
}

/** Contorno irregular de la isla (como un mapa de cuento). */
function contornoIsla(ancho, alto) {
  const cx = ancho / 2
  const cy = alto / 2
  const pts = []
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2
    const ruido = 1 + Math.sin(a * 3 + 0.6) * 0.035 + Math.sin(a * 7 + 1.3) * 0.025 + Math.sin(a * 11) * 0.012
    pts.push([cx + Math.cos(a) * (ancho / 2 - 0.9) * ruido, cy + Math.sin(a) * (alto / 2 - 0.9) * ruido])
  }
  // Curva cerrada: cada tramo usa sus vecinos (dando la vuelta al final)
  const n = pts.length
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % n]
    const p3 = pts[(i + 2) % n]
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`
  }
  return `${d} Z`
}

/** Árboles, casitas y flores alrededor del camino (siempre las mismas). */
const DECORACION = (() => {
  const azar = azarCon(42)
  const arboles = []
  const casas = []
  const libre = (x, z, margen) =>
    distanciaAlCamino(x, z) > 2.6 + margen &&
    Math.abs(z - RIO.z) > RIO.ancho / 2 + 1 + margen &&
    !AVENIDAS.some((a) => Math.abs((a.eje === 'x' ? x : z) - a.valor) < 1.8 + margen) &&
    ((x - (X0 + X1) / 2) / ((X1 - X0) / 2 - 2.5)) ** 2 + ((z - (Z0 + Z1) / 2) / ((Z1 - Z0) / 2 - 2.5)) ** 2 < 1
  for (let i = 0; i < 260 && (arboles.length < 70 || casas.length < 24); i++) {
    const x = X0 + azar() * (X1 - X0)
    const z = Z0 + azar() * (Z1 - Z0)
    if (azar() < 0.32 && casas.length < 24) {
      if (libre(x, z, 0.8) && !casas.some((c) => Math.hypot(c.x - x, c.z - z) < 3.2))
        casas.push({ x, z, color: ['#fbe3c9', '#e6ecf7', '#ffd9cf', '#d7e9ff', '#f6d6a8'][Math.floor(azar() * 5)], techo: azar() < 0.5 ? '#354f98' : '#e8875a' })
    } else if (arboles.length < 70 && libre(x, z, 0) && !casas.some((c) => Math.hypot(c.x - x, c.z - z) < 1.8)) {
      arboles.push({ x, z, r: 0.75 + azar() * 0.45, color: ['#5fb85a', '#4aa04f', '#7cc96a', '#3f9150'][Math.floor(azar() * 4)] })
    }
  }
  const flores = PARQUES.flatMap((p) =>
    Array.from({ length: 10 }, () => {
      const a = azar() * Math.PI * 2
      const r = Math.sqrt(azar()) * (p.r - 0.6)
      return { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r, color: ['#ff6b8a', '#ffd23f', '#ffffff', '#c07bff'][Math.floor(azar() * 4)] }
    }),
  )
  return { arboles, casas, flores }
})()

/** Punto (x, z) a lo largo del tramo i del camino, con la misma curva suave que se dibuja. */
function puntoDeTramo(i) {
  const p0 = CAMINO[i - 1] ?? CAMINO[i]
  const p1 = CAMINO[i]
  const p2 = CAMINO[i + 1]
  const p3 = CAMINO[i + 2] ?? p2
  const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
  const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
  return (t) => {
    const u = 1 - t
    return [0, 1].map((k) => u * u * u * p1[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * p2[k])
  }
}

/** Índice del punto del camino más cercano a (x, z). */
const indiceEnCamino = (x, z) => CAMINO.reduce((mejor, p, i) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(CAMINO[mejor][0] - x, CAMINO[mejor][1] - z) ? i : mejor), 0)

/**
 * Mapa 2D ilustrado: misma información y mismas acciones que el 3D, para
 * equipos sin WebGL o para quien prefiera una vista más sencilla.
 */
export default function Mapa2D({ zonas, actual, seleccion, onSeleccionar }) {
  const caja = useRef(null)
  const [vertical, setVertical] = useState(false)

  // Gira el mapa cuando el espacio es más alto que ancho (celular vertical)
  useEffect(() => {
    const el = caja.current
    const medir = () => setVertical(el.clientWidth / Math.max(el.clientHeight, 1) < 0.9)
    medir()
    const obs = new ResizeObserver(medir)
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const { ancho, alto, p } = useMemo(() => crearProyeccion(vertical), [vertical])
  const isla = useMemo(() => contornoIsla(ancho, alto), [ancho, alto])
  const camino = useMemo(() => curvaSuave(CAMINO.map(([x, z]) => p(x, z))), [p])
  const zonaActual = zonas[actual]
  const hasta = zonaActual ? indiceEnCamino(zonaActual.puerta[0], zonaActual.puerta[1]) : 0
  const recorrido = useMemo(() => curvaSuave(CAMINO.slice(0, hasta + 1).map(([x, z]) => p(x, z))), [p, hasta])
  // Puente: donde la curva del camino cruza el río (se busca sobre la curva, no la recta)
  const puente = useMemo(() => {
    const i = CAMINO.findIndex((pt, k) => k > 0 && (CAMINO[k - 1][1] - RIO.z) * (pt[1] - RIO.z) <= 0)
    if (i < 0) return null
    const tramo = puntoDeTramo(i - 1)
    let mejor = 0
    for (let k = 1; k <= 60; k++) if (Math.abs(tramo(k / 60)[1] - RIO.z) < Math.abs(tramo(mejor / 60)[1] - RIO.z)) mejor = k
    const t = mejor / 60
    const [wx, wz] = tramo(t)
    const [ax, az] = tramo(Math.max(0, t - 0.02))
    const [bx, bz] = tramo(Math.min(1, t + 0.02))
    const [px, py] = p(wx, wz)
    const [ox, oy] = p(ax, az)
    const [qx, qy] = p(bx, bz)
    return { x: px, y: py, giro: (Math.atan2(qy - oy, qx - ox) * 180) / Math.PI }
  }, [p])
  // DIKEO un poco antes de la puerta, sobre el camino (así no lo tapa la insignia de la zona)
  const posDikeo = useMemo(() => {
    if (!zonaActual || hasta === 0) return zonaActual?.puerta ?? CAMINO[0]
    const [px, pz] = CAMINO[hasta]
    const [ax, az] = CAMINO[hasta - 1]
    const largo = Math.hypot(ax - px, az - pz) || 1
    const d = Math.min(3.2, largo * 0.6)
    return [px + ((ax - px) / largo) * d, pz + ((az - pz) / largo) * d]
  }, [zonaActual, hasta])

  // Río y avenidas como franjas del mundo, proyectadas
  const franja = (eje, valor, grosor) => {
    if (eje === 'z') {
      const [ax, ay] = p(X0 - 2, valor - grosor / 2)
      const [bx, by] = p(X1 + 2, valor + grosor / 2)
      return { x: Math.min(ax, bx), y: Math.min(ay, by), width: Math.abs(bx - ax), height: Math.abs(by - ay) }
    }
    const [ax, ay] = p(valor - grosor / 2, Z0 - 2)
    const [bx, by] = p(valor + grosor / 2, Z1 + 2)
    return { x: Math.min(ax, bx), y: Math.min(ay, by), width: Math.abs(bx - ax), height: Math.abs(by - ay) }
  }
  const rio = franja('z', RIO.z, RIO.ancho)
  const pct = (x, z) => {
    const [px, py] = p(x, z)
    return { left: `${(px / ancho) * 100}%`, top: `${(py / alto) * 100}%` }
  }

  return (
    <div className="absolute inset-0 overflow-clip bg-gradient-to-b from-[#8fd3f4] to-[#b9e6fb]">
      {/* Mar con olitas y nubes */}
      <svg className="absolute inset-0 size-full opacity-60" aria-hidden>
        <defs>
          <pattern id="mapa2d-olas" width="46" height="22" patternUnits="userSpaceOnUse">
            <path d="M2 14 q5 -6 10 0 t10 0" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mapa2d-olas)" />
      </svg>
      <span className="nube-2d absolute top-[16%] left-[4%] h-8 w-24 rounded-full bg-white/80" aria-hidden />
      <span className="nube-2d absolute right-[6%] bottom-[30%] h-7 w-20 rounded-full bg-white/70 [animation-delay:-6s]" aria-hidden />

      {/* Deja libres el encabezado de arriba y los controles de abajo */}
      <div ref={caja} className="absolute inset-x-3 top-[5.25rem] bottom-[8.75rem] grid place-items-center [container-type:size] sm:inset-x-6">
        <div className="relative" style={{ width: `min(100cqw, calc(100cqh * ${ancho / alto}))`, aspectRatio: `${ancho} / ${alto}` }}>
          <svg viewBox={`0 0 ${ancho} ${alto}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
            <defs>
              <clipPath id="mapa2d-isla">
                <path d={isla} />
              </clipPath>
              <radialGradient id="mapa2d-pasto" cx="50%" cy="45%" r="65%">
                <stop offset="0%" stopColor="#c9eca5" />
                <stop offset="100%" stopColor="#a8db82" />
              </radialGradient>
              <pattern id="mapa2d-agua" width="3" height="1.4" patternUnits="userSpaceOnUse">
                <path d="M0 0.9 q0.75 -0.6 1.5 0 t1.5 0" fill="none" stroke="#ffffff" strokeWidth="0.12" opacity="0.75" />
              </pattern>
            </defs>

            {/* Isla: espuma, arena y pasto */}
            <path d={isla} fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.6" />
            <path d={isla} fill="#f3dfb3" stroke="#e7c98d" strokeWidth="0.25" />
            <g clipPath="url(#mapa2d-isla)">
              <path d={isla} fill="url(#mapa2d-pasto)" transform={`translate(${ancho * 0.015} ${alto * 0.015}) scale(0.97)`} />

              {/* Parques */}
              {PARQUES.map((pq) => {
                const [x, y] = p(pq.x, pq.z)
                return <circle key={`${pq.x}${pq.z}`} cx={x} cy={y} r={pq.r} fill="#9fd77f" stroke="#8cc96b" strokeWidth="0.15" />
              })}
              {DECORACION.flores.map((f, i) => {
                const [x, y] = p(f.x, f.z)
                return <circle key={i} cx={x} cy={y} r="0.22" fill={f.color} />
              })}

              {/* Avenidas */}
              {AVENIDAS.map((a) => {
                const f = franja(a.eje, a.valor, 2.2)
                const horizontal = f.width > f.height
                return (
                  <g key={`${a.eje}${a.valor}`}>
                    <rect {...f} fill="#a8b2c4" />
                    <line
                      x1={horizontal ? f.x : f.x + f.width / 2}
                      y1={horizontal ? f.y + f.height / 2 : f.y}
                      x2={horizontal ? f.x + f.width : f.x + f.width / 2}
                      y2={horizontal ? f.y + f.height / 2 : f.y + f.height}
                      stroke="#ffffff"
                      strokeWidth="0.16"
                      strokeDasharray="0.9 0.9"
                    />
                  </g>
                )
              })}

              {/* Río con olas */}
              <rect {...rio} fill="#5db8ea" />
              <rect {...rio} fill="url(#mapa2d-agua)" />
            </g>

            {/* Casitas y árboles */}
            {DECORACION.casas.map((c, i) => {
              const [x, y] = p(c.x, c.z)
              return (
                <g key={`c${i}`} transform={`translate(${x} ${y})`}>
                  <ellipse cx="0.15" cy="0.95" rx="1.15" ry="0.35" fill="#1d2b5e" opacity="0.12" />
                  <rect x="-0.9" y="-0.4" width="1.8" height="1.3" rx="0.12" fill={c.color} stroke="#1d2b5e" strokeOpacity="0.12" strokeWidth="0.08" />
                  <path d="M-1.15 -0.35 L0 -1.25 L1.15 -0.35 Z" fill={c.techo} />
                  <rect x="-0.22" y="0.3" width="0.44" height="0.6" rx="0.08" fill="#354f98" opacity="0.8" />
                </g>
              )
            })}
            {DECORACION.arboles.map((a, i) => {
              const [x, y] = p(a.x, a.z)
              return (
                <g key={`a${i}`}>
                  <ellipse cx={x + 0.2} cy={y + a.r * 0.75} rx={a.r * 0.9} ry={a.r * 0.32} fill="#1d2b5e" opacity="0.12" />
                  <circle cx={x} cy={y} r={a.r} fill={a.color} />
                  <circle cx={x - a.r * 0.3} cy={y - a.r * 0.3} r={a.r * 0.35} fill="#ffffff" opacity="0.18" />
                </g>
              )
            })}

            {/* Camino: borde, parte que falta y parte recorrida */}
            <path d={camino} fill="none" stroke="#fbf3e6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d={camino} fill="none" stroke="#ebc2a5" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
            {hasta > 0 && (
              <>
                <path d={recorrido} fill="none" stroke={COLORES.naranja} strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
                <path d={recorrido} className="camino-2d-avanza" fill="none" stroke="#fff4c2" strokeWidth="0.28" strokeLinecap="round" strokeDasharray="0.6 1.4" />
              </>
            )}

            {/* Puente del camino sobre el río */}
            {puente && (
              <g transform={`translate(${puente.x} ${puente.y}) rotate(${puente.giro})`}>
                <rect x={-RIO.ancho / 2 - 0.9} y="-1.45" width={RIO.ancho + 1.8} height="2.9" rx="0.3" fill="#f4ede1" stroke="#354f98" strokeWidth="0.22" />
                {[-1.25, 1.25].map((y) => (
                  <line key={y} x1={-RIO.ancho / 2 - 0.6} x2={RIO.ancho / 2 + 0.6} y1={y} y2={y} stroke="#354f98" strokeWidth="0.3" strokeLinecap="round" />
                ))}
              </g>
            )}

            {/* Rosa de los vientos */}
            <g transform={`translate(${ancho - 3.2} ${alto - 3.4})`} opacity="0.85">
              <circle r="1.9" fill="#ffffff" opacity="0.85" />
              <path d="M0 -1.6 L0.45 0 L0 1.6 L-0.45 0 Z" fill="#354f98" />
              <path d="M-1.6 0 L0 0.45 L1.6 0 L0 -0.45 Z" fill="#ce6d33" opacity="0.8" />
            </g>
          </svg>

          {/* DIKEO junto a la zona donde vas */}
          {zonaActual && (
            <div className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-[85%] transition-all duration-1000" style={pct(posDikeo[0], posDikeo[1])}>
              <Mascota pose="saluda" className="dikeo-2d w-[clamp(2.75rem,9cqmin,4.5rem)] drop-shadow-lg" />
            </div>
          )}

          {/* Zonas */}
          <ol className="absolute inset-0" aria-label="Zonas del mapa de misiones">
            {zonas.map((z, i) => {
              const Icono = ICONOS[z.icono]
              const esActual = i === actual && z.estado !== 'completada'
              const avance = z.total ? z.hechas / z.total : 0
              return (
                <li key={z.id} className="absolute z-20 -translate-x-1/2 -translate-y-1/2" style={pct(z.pos[0], z.pos[1])}>
                  <button
                    type="button"
                    onClick={() => onSeleccionar(z.id)}
                    aria-pressed={seleccion === z.id}
                    aria-label={`Zona ${z.numero}: ${z.nombre}, ${ETIQUETA_ESTADO[z.estado]}`}
                    className="group flex flex-col items-center gap-1 focus-visible:outline-none"
                  >
                    <span className={cx('relative grid place-items-center', esActual && 'pin-flota', seleccion === z.id && 'scale-110')}>
                      {esActual && <span className="absolute inset-[-10px] animate-ping rounded-full bg-dikeo-naranja/30" />}
                      {/* Anillo de avance */}
                      <svg viewBox="0 0 40 40" className="absolute size-[clamp(3.6rem,13cqmin,5rem)] -rotate-90" aria-hidden>
                        <circle cx="20" cy="20" r="18" fill="none" stroke="#ffffff" strokeWidth="3.5" />
                        {z.estado !== 'bloqueada' && (
                          <circle cx="20" cy="20" r="18" fill="none" stroke={z.estado === 'completada' ? '#f6b026' : COLORES.naranja} strokeWidth="3.5" strokeLinecap="round" pathLength="100" strokeDasharray={`${(z.estado === 'completada' ? 1 : avance) * 100} 100`} />
                        )}
                      </svg>
                      <span
                        className={cx(
                          'relative grid size-[clamp(2.8rem,10cqmin,3.9rem)] place-items-center rounded-full text-white shadow-lift transition group-hover:scale-105 group-focus-visible:ring-4 group-focus-visible:ring-celeste',
                          z.estado === 'bloqueada' && 'bg-slate-400',
                          (z.estado === 'disponible' || z.estado === 'en_progreso') && 'bg-gradient-to-br from-[#4f6fd0] to-dikeo-azul',
                          z.estado === 'completada' && 'bg-gradient-to-br from-amber-300 to-amber-500',
                        )}
                      >
                        {z.estado === 'bloqueada' ? <Lock className="size-[45%]" /> : z.estado === 'completada' ? <Medal className="size-[50%]" /> : <Icono className="size-[48%]" />}
                      </span>
                      <span className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-white text-xs font-extrabold text-dikeo-azul shadow">{z.numero}</span>
                    </span>
                    <span className={cx('mt-1 max-w-32 rounded-xl bg-white/95 px-2 py-1 text-center shadow-soft ring-2', seleccion === z.id ? 'ring-dikeo-naranja' : 'ring-white')}>
                      <span className="block text-[11px] leading-tight font-bold text-navy sm:text-xs">{z.nombre}</span>
                      <span className={cx('block text-[10px] font-semibold', z.estado === 'completada' ? 'text-amber-600' : z.estado === 'bloqueada' ? 'text-slate-400' : 'text-dikeo-naranja')}>
                        {ETIQUETA_ESTADO[z.estado]}
                        {z.estado === 'en_progreso' && ` · ${z.hechas}/${z.total}`}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </div>
  )
}

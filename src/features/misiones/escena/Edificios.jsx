import { Html, RoundedBox, useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Lock, Medal } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { AdditiveBlending, Color, DoubleSide, ExtrudeGeometry, Shape, Vector3 } from 'three'
import { COLORES } from '../zonas'
import { useCapaHtml } from './capa'
import { ETIQUETA_ESTADO, ICONOS } from './iconos'
import { ROT_ZONAS } from './mundo'

// ----------------------------------------------------------------------
// Utilidades
// ----------------------------------------------------------------------

const auxColor = new Color()
/** En zonas bloqueadas todo se ve gris (misma luminosidad, sin saturación). */
function crearTono(bloqueada) {
  if (!bloqueada) return (hex) => hex
  return (hex) => {
    auxColor.set(hex)
    const hsl = {}
    auxColor.getHSL(hsl)
    auxColor.setHSL(hsl.h, 0.05, 0.55 + hsl.l * 0.32)
    return `#${auxColor.getHexString()}`
  }
}

function Mat({ color, ...props }) {
  return <meshStandardMaterial color={color} roughness={0.75} {...props} />
}

/** Prisma triangular (frontones y techos de dos aguas). Frente hacia +z. */
function Prisma({ ancho, alto, fondo, color, ...props }) {
  const geo = useMemo(() => {
    const s = new Shape()
    s.moveTo(-ancho / 2, 0)
    s.lineTo(ancho / 2, 0)
    s.lineTo(0, alto)
    s.closePath()
    const g = new ExtrudeGeometry(s, { depth: fondo, bevelEnabled: false })
    g.translate(0, 0, -fondo / 2)
    return g
  }, [ancho, alto, fondo])
  return (
    <mesh geometry={geo} castShadow {...props}>
      <Mat color={color} flatShading />
    </mesh>
  )
}

function Corazon({ color, ...props }) {
  const geo = useMemo(() => {
    const s = new Shape()
    s.moveTo(0, -0.5)
    s.bezierCurveTo(-0.15, -0.35, -0.6, -0.05, -0.6, 0.2)
    s.bezierCurveTo(-0.6, 0.48, -0.35, 0.6, -0.18, 0.6)
    s.bezierCurveTo(-0.05, 0.6, 0, 0.5, 0, 0.42)
    s.bezierCurveTo(0, 0.5, 0.05, 0.6, 0.18, 0.6)
    s.bezierCurveTo(0.35, 0.6, 0.6, 0.48, 0.6, 0.2)
    s.bezierCurveTo(0.6, -0.05, 0.15, -0.35, 0, -0.5)
    const g = new ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 10 })
    g.center()
    return g
  }, [])
  return (
    <mesh geometry={geo} castShadow {...props}>
      <Mat color={color} roughness={0.4} />
    </mesh>
  )
}

/** Fila de ventanas sobre una fachada (z = frente). */
function Ventanas({ columnas, filas, ancho, y0, dy, z, color = '#bcd7ff', w = 0.42, h = 0.5 }) {
  const items = []
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < columnas; c++) {
      const x = columnas === 1 ? 0 : -ancho / 2 + (ancho / (columnas - 1)) * c
      items.push([x, y0 + f * dy])
    }
  }
  return items.map(([x, y]) => (
    <mesh key={`${x},${y}`} position={[x, y, z]}>
      <boxGeometry args={[w, h, 0.06]} />
      <Mat color={color} roughness={0.2} />
    </mesh>
  ))
}

// ----------------------------------------------------------------------
// 1 · Palacio de Justicia
// ----------------------------------------------------------------------
function PalacioJusticia({ t }) {
  return (
    <group>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 0.4, 5]} />
        <Mat color={t('#e7e1d4')} />
      </mesh>
      <mesh position={[0, 0.5, 0.2]} receiveShadow>
        <boxGeometry args={[5.6, 0.2, 4.6]} />
        <Mat color={t('#f1ece2')} />
      </mesh>
      <mesh position={[0, 1.95, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 2.7, 3]} />
        <Mat color={t('#fbf8f2')} />
      </mesh>
      {[-2.1, -1.26, -0.42, 0.42, 1.26, 2.1].map((x) => (
        <mesh key={x} position={[x, 1.95, 1.75]} castShadow>
          <cylinderGeometry args={[0.2, 0.22, 2.7, 10]} />
          <Mat color={t('#ffffff')} />
        </mesh>
      ))}
      <mesh position={[0, 3.45, 0.15]} castShadow>
        <boxGeometry args={[5.3, 0.35, 4.3]} />
        <Mat color={t(COLORES.azul)} />
      </mesh>
      <Prisma ancho={5.5} alto={1.2} fondo={4.3} color={t(COLORES.azul)} position={[0, 3.62, 0.15]} />
      {/* Emblema dorado de la balanza en el frontón */}
      <mesh position={[0, 4.05, 2.32]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.36, 0.36, 0.08, 20]} />
        <Mat color={t('#f5c542')} metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.3, 1.02]}>
        <boxGeometry args={[1, 1.6, 0.08]} />
        <Mat color={t(COLORES.naranja)} />
      </mesh>
    </group>
  )
}

// ----------------------------------------------------------------------
// 2 · Centro de Orientación (Denuncias)
// ----------------------------------------------------------------------
function CentroOrientacion({ t }) {
  return (
    <group>
      <RoundedBox args={[4.6, 3.4, 3.6]} radius={0.35} smoothness={3} position={[0, 1.7, 0]} castShadow receiveShadow>
        <Mat color={t(COLORES.azul)} />
      </RoundedBox>
      <mesh position={[0, 2.35, 1.79]}>
        <boxGeometry args={[4.62, 0.3, 0.06]} />
        <Mat color={t('#ffffff')} />
      </mesh>
      <Ventanas columnas={4} filas={1} ancho={3.3} y0={2.95} dy={0} z={1.83} color={t('#d4e4ff')} />
      <Ventanas columnas={2} filas={1} ancho={3.1} y0={1.25} dy={0} z={1.83} color={t('#d4e4ff')} w={0.8} h={0.9} />
      <mesh position={[0, 0.85, 1.83]}>
        <boxGeometry args={[1.1, 1.7, 0.08]} />
        <Mat color={t(COLORES.naranja)} />
      </mesh>
      {/* Toldo */}
      <mesh position={[0, 1.85, 2.15]} rotation-x={0.35} castShadow>
        <boxGeometry args={[1.8, 0.08, 0.8]} />
        <Mat color={t(COLORES.naranja)} />
      </mesh>
      {/* Gran globo de diálogo con "!" en la azotea */}
      <group position={[0, 4.75, 0.2]}>
        <mesh scale={[1.35, 1, 0.55]} castShadow>
          <sphereGeometry args={[1, 24, 16]} />
          <Mat color={t('#ffffff')} roughness={0.5} />
        </mesh>
        <mesh position={[-0.55, -0.9, 0]} rotation-z={0.5}>
          <coneGeometry args={[0.32, 0.6, 12]} />
          <Mat color={t('#ffffff')} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.15, 0.56]}>
          <boxGeometry args={[0.24, 0.8, 0.1]} />
          <Mat color={t(COLORES.naranja)} />
        </mesh>
        <mesh position={[0, -0.48, 0.56]}>
          <sphereGeometry args={[0.15, 12, 8]} />
          <Mat color={t(COLORES.naranja)} />
        </mesh>
      </group>
      <mesh position={[0, 3.5, 0.2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.6, 8]} />
        <Mat color={t('#dfe3ea')} />
      </mesh>
    </group>
  )
}

// ----------------------------------------------------------------------
// 3 · Centro Comunitario (Prevención)
// ----------------------------------------------------------------------
function CentroComunitario({ t }) {
  return (
    <group>
      <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 2.6, 3.6]} />
        <Mat color={t('#fde6cc')} />
      </mesh>
      <Prisma ancho={5.3} alto={1.7} fondo={4} color={t(COLORES.naranja)} position={[0, 2.6, 0]} />
      <mesh position={[0, 0.85, 1.82]}>
        <boxGeometry args={[1.1, 1.7, 0.08]} />
        <Mat color={t(COLORES.azul)} />
      </mesh>
      <Ventanas columnas={2} filas={1} ancho={3} y0={1.45} dy={0} z={1.82} color={t('#cfe3ff')} w={0.8} h={0.8} />
      {/* Ventana redonda del frontón */}
      <mesh position={[0, 3.25, 2.02]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.32, 0.32, 0.08, 18]} />
        <Mat color={t('#cfe3ff')} />
      </mesh>
      <Corazon color={t('#ef5a4c')} position={[0, 5, 0]} scale={1.15} />
      {/* Cerca del jardín */}
      {[-2.6, -2, 2, 2.6].map((x) => (
        <mesh key={x} position={[x, 0.3, 2.6]} castShadow>
          <boxGeometry args={[0.12, 0.6, 0.12]} />
          <Mat color={t('#ffffff')} />
        </mesh>
      ))}
      {[-2.3, 2.3].map((x) => (
        <mesh key={x} position={[x, 0.45, 2.6]}>
          <boxGeometry args={[0.75, 0.1, 0.08]} />
          <Mat color={t('#ffffff')} />
        </mesh>
      ))}
      {[-1.7, 1.7].map((x) => (
        <mesh key={x} position={[x, 0.35, 2.35]} castShadow>
          <icosahedronGeometry args={[0.38, 0]} />
          <Mat color={t('#6cc070')} flatShading />
        </mesh>
      ))}
    </group>
  )
}

// ----------------------------------------------------------------------
// 4 · Plaza de Convivencia (Red para la Paz)
// ----------------------------------------------------------------------
function PlazaConvivencia({ t }) {
  return (
    <group>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <cylinderGeometry args={[3.7, 3.8, 0.24, 40]} />
        <Mat color={t('#f2e6d6')} />
      </mesh>
      <mesh position={[0, 0.25, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <ringGeometry args={[2.3, 3, 40]} />
        <Mat color={t('#c9d4f0')} />
      </mesh>
      {/* Kiosco */}
      <mesh position={[0, 0.4, 0]} receiveShadow>
        <cylinderGeometry args={[1.55, 1.6, 0.3, 6]} />
        <Mat color={t('#ffffff')} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 1.3, 1.45, Math.sin(a) * 1.3]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 1.8, 8]} />
            <Mat color={t('#ffffff')} />
          </mesh>
        )
      })}
      <mesh position={[0, 2.85, 0]} castShadow>
        <coneGeometry args={[2, 1.3, 6]} />
        <Mat color={t(COLORES.naranja)} flatShading />
      </mesh>
      <mesh position={[0, 3.6, 0]}>
        <sphereGeometry args={[0.2, 12, 8]} />
        <Mat color={t(COLORES.azul)} />
      </mesh>
      {/* Paloma de la paz sobre el kiosco */}
      <group position={[0, 3.95, 0]} rotation-y={0.6}>
        <mesh scale={[0.5, 0.3, 0.3]}>
          <sphereGeometry args={[0.6, 12, 8]} />
          <Mat color={t('#ffffff')} />
        </mesh>
        <mesh position={[0.32, 0.08, 0]}>
          <sphereGeometry args={[0.13, 10, 8]} />
          <Mat color={t('#ffffff')} />
        </mesh>
        {[-1, 1].map((l) => (
          <mesh key={l} position={[-0.05, 0.12, l * 0.28]} rotation-x={l * -0.6} scale={[0.35, 0.05, 0.3]}>
            <sphereGeometry args={[0.8, 8, 6]} />
            <Mat color={t('#ffffff')} />
          </mesh>
        ))}
      </group>
      {/* Bancas */}
      {[0.8, 2.4, 3.95, 5.5].map((a) => (
        <group key={a} position={[Math.cos(a) * 2.75, 0.24, Math.sin(a) * 2.75]} rotation-y={-a + Math.PI / 2}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <boxGeometry args={[1.1, 0.1, 0.38]} />
            <Mat color={t(COLORES.azul)} />
          </mesh>
          <mesh position={[0, 0.45, -0.17]}>
            <boxGeometry args={[1.1, 0.3, 0.06]} />
            <Mat color={t(COLORES.azul)} />
          </mesh>
        </group>
      ))}
      {/* Fuente */}
      <group position={[2.6, 0.24, 2.6]}>
        <mesh>
          <cylinderGeometry args={[0.75, 0.8, 0.35, 18]} />
          <Mat color={t('#e4e8ef')} />
        </mesh>
        <mesh position={[0, 0.18, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.65, 18]} />
          <Mat color={t('#7fd0f5')} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.08, 0.12, 0.6, 8]} />
          <Mat color={t('#e4e8ef')} />
        </mesh>
        <mesh position={[0, 0.8, 0]}>
          <sphereGeometry args={[0.18, 12, 8]} />
          <Mat color={t('#a9e2fa')} transparent opacity={0.8} />
        </mesh>
      </group>
    </group>
  )
}

// ----------------------------------------------------------------------
// 5 · Escuela y Biblioteca (Educación)
// ----------------------------------------------------------------------
function EscuelaBiblioteca({ t }) {
  return (
    <group>
      <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 2.5, 3.2]} />
        <Mat color={t('#ffeccc')} />
      </mesh>
      <mesh position={[0, 2.6, 0]} castShadow>
        <boxGeometry args={[6.7, 0.25, 3.5]} />
        <Mat color={t(COLORES.azul)} />
      </mesh>
      <Ventanas columnas={4} filas={2} ancho={5.2} y0={0.9} dy={1} z={1.62} color={t('#cfe3ff')} w={0.6} h={0.55} />
      {/* Torre del reloj */}
      <mesh position={[0, 2.6, 0.6]} castShadow>
        <boxGeometry args={[1.7, 5.2, 1.7]} />
        <Mat color={t(COLORES.azul)} />
      </mesh>
      <Prisma ancho={2.1} alto={1.1} fondo={2.1} color={t(COLORES.naranja)} position={[0, 5.2, 0.6]} />
      <mesh position={[0, 4.25, 1.47]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.55, 0.55, 0.08, 24]} />
        <Mat color={t('#ffffff')} />
      </mesh>
      <mesh position={[0, 4.4, 1.53]}>
        <boxGeometry args={[0.07, 0.38, 0.03]} />
        <Mat color={t('#1d2a44')} />
      </mesh>
      <mesh position={[0.12, 4.25, 1.53]} rotation-z={-1.2}>
        <boxGeometry args={[0.06, 0.3, 0.03]} />
        <Mat color={t('#1d2a44')} />
      </mesh>
      <mesh position={[0, 0.8, 1.47]}>
        <boxGeometry args={[1, 1.6, 0.08]} />
        <Mat color={t(COLORES.naranja)} />
      </mesh>
      {/* Pila de libros gigantes (biblioteca) */}
      <group position={[2.6, 0, 2.4]} rotation-y={-0.4}>
        {[
          ['#ef5a4c', 0.25, 1.4, 0],
          [COLORES.azul, 0.6, 1.3, 0.2],
          ['#f5c542', 0.95, 1.2, -0.15],
          ['#19b89b', 1.27, 1.1, 0.1],
        ].map(([c, y, w, r]) => (
          <mesh key={c} position={[0, y, 0]} rotation-y={r} castShadow>
            <boxGeometry args={[w, 0.32, 0.85]} />
            <Mat color={t(c)} />
          </mesh>
        ))}
      </group>
      {/* Asta con bandera */}
      <mesh position={[-2.9, 1.6, 2.3]}>
        <cylinderGeometry args={[0.05, 0.05, 3.2, 6]} />
        <Mat color={t('#dfe3ea')} />
      </mesh>
      <mesh position={[-2.45, 2.85, 2.3]}>
        <boxGeometry args={[0.9, 0.55, 0.04]} />
        <Mat color={t(COLORES.naranja)} side={DoubleSide} />
      </mesh>
    </group>
  )
}

const MODELOS = {
  justicia: PalacioJusticia,
  denuncias: CentroOrientacion,
  prevencion: CentroComunitario,
  paz: PlazaConvivencia,
  educacion: EscuelaBiblioteca,
}

// ----------------------------------------------------------------------
// Zona: edificio + anillo de estado + haz de luz + pin
// ----------------------------------------------------------------------

const escalaObjetivo = new Vector3()

export function Zona3D({ zona, indice, seleccionada, esActual, onSeleccionar }) {
  const Modelo = MODELOS[zona.id]
  const bloqueada = zona.estado === 'bloqueada'
  const tono = useMemo(() => crearTono(bloqueada), [bloqueada])
  const [hover, setHover] = useState(false)
  useCursor(hover)
  const cuerpo = useRef()

  useFrame((_, dt) => {
    const s = seleccionada ? 1.06 : hover ? 1.03 : 1
    cuerpo.current.scale.lerp(escalaObjetivo.set(s, s, s), 1 - Math.exp(-dt * 10))
  })

  const seleccionar = (e) => {
    e.stopPropagation()
    if (e.delta > 8) return // fue un arrastre de cámara, no un toque
    onSeleccionar(zona.id)
  }

  return (
    <group position={[zona.pos[0], 0, zona.pos[1]]}>
      <group rotation-y={ROT_ZONAS[indice]}>
        <group
          ref={cuerpo}
          onClick={seleccionar}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHover(true)
          }}
          onPointerOut={() => setHover(false)}
        >
          <Modelo t={tono} />
        </group>
      </group>
      <AnilloEstado estado={zona.estado} />
      {esActual && !bloqueada && zona.estado !== 'completada' && <HazDeLuz />}
      <Pin zona={zona} seleccionada={seleccionada} onClick={() => onSeleccionar(zona.id)} />
    </group>
  )
}

const COLOR_ANILLO = {
  disponible: COLORES.naranja,
  en_progreso: COLORES.azul,
  completada: '#f5b301',
}

function AnilloEstado({ estado }) {
  const ref = useRef()
  const color = COLOR_ANILLO[estado]
  useFrame(({ clock }) => {
    if (!ref.current) return
    if (estado === 'disponible' || estado === 'en_progreso') {
      const k = (Math.sin(clock.elapsedTime * 3) + 1) / 2
      ref.current.material.opacity = 0.35 + k * 0.45
      ref.current.scale.setScalar(1 + k * 0.06)
    }
  })
  if (!color) return null
  return (
    <mesh ref={ref} position={[0, 0.07, 0]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[4, 4.45, 48]} />
      <meshBasicMaterial color={color} transparent opacity={0.8} depthWrite={false} />
    </mesh>
  )
}

/** Columna de luz suave sobre la misión que toca jugar (se desvanece si la cámara se acerca). */
function HazDeLuz() {
  const ref = useRef()
  const mundo = useMemo(() => new Vector3(), [])
  useFrame(({ clock, camera }) => {
    ref.current.getWorldPosition(mundo)
    const dist = Math.hypot(camera.position.x - mundo.x, camera.position.z - mundo.z)
    const lejos = Math.min(Math.max((dist - 8) / 14, 0), 1)
    ref.current.material.opacity = (0.1 + ((Math.sin(clock.elapsedTime * 2) + 1) / 2) * 0.1) * lejos
    ref.current.visible = lejos > 0.02
  })
  return (
    <mesh ref={ref} position={[0, 6, 0]}>
      <cylinderGeometry args={[2.6, 3.8, 12, 24, 1, true]} />
      <meshBasicMaterial color="#ffb37a" transparent opacity={0.15} depthWrite={false} blending={AdditiveBlending} />
    </mesh>
  )
}

const PIN_ESTILO = {
  bloqueada: 'bg-slate-400 ring-slate-200',
  disponible: 'bg-dikeo-azul ring-dikeo-naranja',
  en_progreso: 'bg-dikeo-azul ring-dikeo-naranja',
  completada: 'bg-gradient-to-br from-amber-300 to-amber-500 ring-white',
}

/** Pin flotante (HTML sobre el 3D: nítido y accesible). */
function Pin({ zona, seleccionada, onClick }) {
  const Icono = ICONOS[zona.icono]
  const { estado } = zona
  const progreso = zona.total ? zona.hechas / zona.total : 0
  const capa = useCapaHtml()
  return (
    <Html portal={capa} position={[0, zona.altura, 0]} center zIndexRange={[20, 0]}>
      <button
        type="button"
        onClick={onClick}
        aria-label={`Zona ${zona.numero}: ${zona.nombre} (${ETIQUETA_ESTADO[estado]})`}
        className={`pin-zona group relative flex flex-col items-center ${estado === 'disponible' || estado === 'en_progreso' ? 'pin-flota' : ''}`}
      >
        <span
          className={`relative grid size-12 place-items-center rounded-full text-white shadow-lift ring-4 transition group-hover:scale-110 ${PIN_ESTILO[estado]} ${seleccionada ? 'scale-115' : ''}`}
        >
          {estado === 'en_progreso' && (
            <span
              className="absolute -inset-[7px] rounded-full"
              style={{
                background: `conic-gradient(${COLORES.naranja} ${progreso * 360}deg, rgb(255 255 255 / 0.7) 0deg)`,
                mask: 'radial-gradient(circle, transparent 58%, #000 60%)',
                WebkitMask: 'radial-gradient(circle, transparent 58%, #000 60%)',
              }}
            />
          )}
          {estado === 'bloqueada' ? (
            <Lock className="size-5" />
          ) : estado === 'completada' ? (
            <Medal className="size-6 text-white drop-shadow" />
          ) : (
            <Icono className="size-5" />
          )}
          <span className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-white text-xs font-extrabold text-dikeo-azul shadow">
            {zona.numero}
          </span>
        </span>
        <span className="-mt-0.5 size-0 border-x-[7px] border-t-[9px] border-x-transparent border-t-white" />
        {(estado === 'disponible' || estado === 'en_progreso') && (
          <span className="mt-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-dikeo-azul shadow">
            {estado === 'en_progreso' ? `${zona.hechas}/${zona.total} misiones` : '¡Disponible!'}
          </span>
        )}
      </button>
    </Html>
  )
}


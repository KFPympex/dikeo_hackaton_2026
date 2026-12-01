import { OrbitControls, PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Vector3 } from 'three'
import { CapaHtml } from './capa'
import Ciudad, { Camino } from './Ciudad'
import Dikeo3D from './Dikeo3D'
import { Zona3D } from './Edificios'
import { LARGO_CAMINO, U_INICIO, U_ZONAS } from './mundo'

// DIKEO espera un poco después de la puerta para no tapar el edificio
const U_DIKEO = U_ZONAS.map((u) => Math.min(u + 2.4 / LARGO_CAMINO, 1))

const CIELO = '#bfe6ff'

/** Calidad según el dispositivo: menos píxeles y sin sombras en equipos modestos. */
function detectarCalidad() {
  const nucleos = navigator.hardwareConcurrency ?? 4
  const memoria = navigator.deviceMemory ?? 4
  const modesto = nucleos <= 4 || memoria <= 3
  const ratio = window.devicePixelRatio || 1
  return {
    dprMax: Math.min(ratio, modesto ? 1.25 : 1.75),
    sombras: !modesto,
    mapaSombra: 1024,
  }
}

/**
 * Pausa la animación cuando nadie interactúa o la pestaña está oculta
 * (ahorra batería). En modo 'demand' solo se dibuja cuando algo cambia.
 */
function useCicloRender() {
  const [activo, setActivo] = useState(true)
  const [visible, setVisible] = useState(() => !document.hidden)
  const ocupado = useRef(false)
  const timer = useRef()

  const despertar = useCallback(() => {
    setActivo(true)
    clearTimeout(timer.current)
    const revisar = () => {
      if (ocupado.current) timer.current = setTimeout(revisar, 2000)
      else setActivo(false)
    }
    timer.current = setTimeout(revisar, 15000)
  }, [])

  useEffect(() => {
    despertar()
    const alCambiar = () => {
      setVisible(!document.hidden)
      if (!document.hidden) despertar()
    }
    document.addEventListener('visibilitychange', alCambiar)
    return () => {
      document.removeEventListener('visibilitychange', alCambiar)
      clearTimeout(timer.current)
    }
  }, [despertar])

  const marcarOcupado = useCallback(
    (valor) => {
      ocupado.current = valor
      if (valor) despertar()
    },
    [despertar],
  )

  return { frameloop: visible && activo ? 'always' : 'demand', despertar, marcarOcupado }
}

/**
 * Escena 3D del Mapa de Misiones. Se carga en un chunk aparte (three.js
 * pesa), solo cuando alguien abre el mapa.
 */
const Escena = forwardRef(function Escena(
  { zonas, actual, seleccion, onSeleccionar, dikeo, onDikeoLlega, onTocarDikeo, mensaje, celebrar, onError },
  ref,
) {
  const calidad = useMemo(() => detectarCalidad(), [])
  const [dpr, setDpr] = useState(calidad.dprMax)
  const rig = useRef()
  const capaHtml = useRef(null)
  // Al desmontar, three.js libera el contexto a propósito: eso no es un error
  const montado = useRef(true)
  useEffect(() => {
    montado.current = true
    return () => {
      montado.current = false
    }
  }, [])
  const { frameloop, despertar, marcarOcupado } = useCicloRender()

  useImperativeHandle(ref, () => ({
    zoom: (f) => {
      despertar()
      rig.current?.zoom(f)
    },
    rotar: (a) => {
      despertar()
      rig.current?.rotar(a)
    },
    centrar: () => {
      despertar()
      rig.current?.centrar()
    },
  }))

  // Cualquier cambio de estado vuelve a animar la escena
  useEffect(() => {
    despertar()
  }, [seleccion, actual, mensaje, celebrar, despertar])

  const uHasta = U_ZONAS[actual]
  const uDesde = actual === 0 ? U_INICIO : U_ZONAS[actual - 1]

  return (
    <div ref={capaHtml} className="absolute inset-0 touch-none overflow-clip" onPointerDown={despertar} onWheel={despertar}>
      <CapaHtml.Provider value={capaHtml}>
      <Canvas
        frameloop={frameloop}
        dpr={dpr}
        shadows={calidad.sombras}
        flat
        camera={{ fov: 40, position: [36, 34, 36], near: 1, far: 260 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault()
            if (montado.current) onError?.(new Error('Se perdió el contexto WebGL'))
          })
        }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(calidad.dprMax)} flipflops={3} onFallback={() => setDpr(1)} />
        <color attach="background" args={[CIELO]} />
        <fog attach="fog" args={[CIELO, 85, 170]} />

        <hemisphereLight args={['#ffffff', '#9cc987', 1.5]} />
        <directionalLight
          position={[18, 30, 14]}
          intensity={2.1}
          castShadow={calidad.sombras}
          shadow-mapSize={[calidad.mapaSombra, calidad.mapaSombra]}
          shadow-camera-left={-34}
          shadow-camera-right={34}
          shadow-camera-top={34}
          shadow-camera-bottom={-34}
          shadow-camera-far={90}
          shadow-bias={-0.0006}
        />

        <Ciudad sombras={calidad.sombras} />
        <Camino uDesde={uDesde} uHasta={uHasta} />
        {zonas.map((z, i) => (
          <Zona3D key={z.id} zona={z} indice={i} esActual={i === actual} seleccionada={seleccion === z.id} onSeleccionar={onSeleccionar} />
        ))}
        <Dikeo3D
          uInicial={U_DIKEO[dikeo.desde] ?? U_INICIO}
          uObjetivo={U_DIKEO[dikeo.hacia] ?? U_INICIO}
          mensaje={seleccion ? null : mensaje}
          celebrar={celebrar}
          onCaminando={marcarOcupado}
          onLlegada={onDikeoLlega}
          onTocar={onTocarDikeo}
        />
        <CamaraRig ref={rig} zonas={zonas} seleccion={seleccion} onMoviendo={marcarOcupado} />
      </Canvas>
      </CapaHtml.Provider>
    </div>
  )
})

export default Escena

// ----------------------------------------------------------------------
// Cámara: vista isométrica, vuelos suaves y controles táctiles
// ----------------------------------------------------------------------

const ARRIBA = new Vector3(0, 1, 0)
const DIST_MIN = 12
const DIST_MAX = 125

const CamaraRig = forwardRef(function CamaraRig({ zonas, seleccion, onMoviendo }, ref) {
  const controles = useRef()
  const { camera, size } = useThree()
  const destino = useRef(null)
  const vertical = size.width / size.height < 0.85
  const angosto = size.width < 768

  const vistaInicial = useCallback(() => {
    // Distancia para que quepan las cinco zonas (radio ~22) a lo ancho
    // En vertical se mira desde el este: las zonas quedan de arriba abajo
    // y caben mejor a lo ancho (radio útil ~17). En horizontal, isométrica.
    const aspecto = size.width / size.height
    const tanMedio = Math.tan((40 / 2) * (Math.PI / 180)) * Math.min(aspecto, 1.3)
    const radioUtil = aspecto < 0.85 ? 17.5 : 23
    const distancia = Math.min(Math.max(radioUtil / tanMedio, 50), 115)
    const dir = (aspecto < 0.85 ? new Vector3(1, 1.15, 0.22) : new Vector3(1, 1.05, 1)).normalize()
    const target = aspecto < 0.85 ? new Vector3(-3, 0, 0.5) : new Vector3(0, 0, 0)
    return { target, pos: dir.multiplyScalar(distancia).add(target) }
  }, [size.width, size.height])

  const volar = useCallback(
    (target, pos) => {
      destino.current = { target, pos }
      onMoviendo?.(true)
    },
    [onMoviendo],
  )

  // Encuadre inicial (sin animación)
  useLayoutEffect(() => {
    const { target, pos } = vistaInicial()
    camera.position.copy(pos)
    controles.current?.target.copy(target)
    controles.current?.update()
    // Solo al montar; los cambios de tamaño no deben mover la cámara del usuario
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Al elegir una zona, la cámara se acerca dejando espacio para el panel
  useEffect(() => {
    if (!seleccion || !controles.current) return
    const zona = zonas.find((z) => z.id === seleccion)
    if (!zona) return
    const centro = new Vector3(zona.pos[0], 1.5, zona.pos[1])
    const haciaCamara = camera.position.clone().sub(controles.current.target).setY(0).normalize()
    const derecha = new Vector3().crossVectors(haciaCamara.clone().negate(), ARRIBA).normalize()
    const target = centro.clone()
    // En celular el panel ocupa la parte de abajo: el edificio queda arriba.
    if (angosto) target.addScaledVector(haciaCamara, vertical ? 9 : 4)
    // En escritorio el panel está a la derecha: el edificio queda a la izquierda.
    else target.addScaledVector(derecha, 4.5)
    const pos = target
      .clone()
      .addScaledVector(haciaCamara, angosto ? 27 : 19)
      .add(new Vector3(0, angosto ? 30 : 16, 0))
    volar(target, pos)
    // Solo cuando cambia la selección
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seleccion])

  useImperativeHandle(ref, () => ({
    zoom(factor) {
      const c = controles.current
      const offset = camera.position.clone().sub(c.target).multiplyScalar(factor)
      offset.setLength(Math.min(Math.max(offset.length(), DIST_MIN), DIST_MAX))
      volar(c.target.clone(), c.target.clone().add(offset))
    },
    rotar(angulo) {
      const c = controles.current
      const offset = camera.position.clone().sub(c.target).applyAxisAngle(ARRIBA, angulo)
      volar(c.target.clone(), c.target.clone().add(offset))
    },
    centrar() {
      const { target, pos } = vistaInicial()
      volar(target, pos)
    },
  }))

  useFrame((_, dt) => {
    const d = destino.current
    if (!d || !controles.current) return
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 4.5)
    camera.position.lerp(d.pos, k)
    controles.current.target.lerp(d.target, k)
    controles.current.update()
    if (camera.position.distanceTo(d.pos) < 0.05 && controles.current.target.distanceTo(d.target) < 0.05) {
      destino.current = null
      onMoviendo?.(false)
    }
  })

  return (
    <OrbitControls
      ref={controles}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.09}
      rotateSpeed={0.7}
      zoomSpeed={0.8}
      minDistance={DIST_MIN}
      maxDistance={DIST_MAX}
      minPolarAngle={0.35}
      maxPolarAngle={1.12}
      onStart={() => {
        if (destino.current) {
          destino.current = null
          onMoviendo?.(false)
        }
      }}
    />
  )
})

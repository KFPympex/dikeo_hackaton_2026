import { Environment, Lightformer, OrbitControls, PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { BackSide, Color, ShaderChunk, Vector3 } from 'three'
import { CapaHtml } from './capa'
import Ciudad, { Camino } from './Ciudad'
import Dikeo3D from './Dikeo3D'
import { Zona3D } from './Edificios'
import { escucharTeclado } from './entrada'
import Vida from './Vida'
import { LARGO_CAMINO, posDikeo, U_INICIO, U_ZONAS } from './mundo'

// Sombras estables: three r187 rota las muestras de sus sombras PCF con un ruido que
// depende del pixel de la pantalla. En las orillas de las sombras (árboles, faroles)
// eso se ve como rayas que aparecen, desaparecen y "nadan" al mover la cámara o a
// DIKEO. Con un giro fijo las orillas quedan suaves y quietas.
ShaderChunk.shadowmap_pars_fragment = ShaderChunk.shadowmap_pars_fragment.replaceAll(
  'float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;',
  'float phi = 0.7;',
)

// DIKEO espera un poco después de la puerta para no tapar el edificio
const U_DIKEO = U_ZONAS.map((u) => Math.min(u + 2.4 / LARGO_CAMINO, 1))

const CIELO = '#cfeaff' // color de la niebla (igual al horizonte del cielo)

/** Calidad según el dispositivo: menos píxeles y sin sombras en equipos modestos. */
function detectarCalidad() {
  const nucleos = navigator.hardwareConcurrency ?? 4
  const memoria = navigator.deviceMemory ?? 4
  const modesto = nucleos <= 4 || memoria <= 3
  const ratio = window.devicePixelRatio || 1
  return {
    dprMax: Math.min(ratio, modesto ? 1.25 : 1.75),
    sombras: !modesto,
    mapaSombra: 2048,
    modesto,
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
  { zonas, actual, seleccion, onSeleccionar, dikeo, onDikeoLlega, onTocarDikeo, mensaje, celebrar, onError, explorando, onExplorar, onCerca },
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

  // WASD / flechas: la primera tecla activa el modo exploración
  useEffect(() => {
    return escucharTeclado(() => {
      despertar()
      onExplorar?.()
    })
  }, [despertar, onExplorar])

  // Mientras se explora, la escena no se pausa
  useEffect(() => {
    if (explorando) marcarOcupado(true)
    return () => marcarOcupado(false)
  }, [explorando, marcarOcupado])

  const uHasta = U_ZONAS[actual]
  const uDesde = actual === 0 ? U_INICIO : U_ZONAS[actual - 1]

  return (
    <div ref={capaHtml} className="absolute inset-0 touch-none overflow-clip" onPointerDown={despertar} onWheel={despertar}>
      <CapaHtml.Provider value={capaHtml}>
      <Canvas
        frameloop={frameloop}
        dpr={dpr}
        shadows={calidad.sombras ? 'percentage' : false}
        flat
        camera={{ fov: 40, position: [36, 34, 36], near: 1, far: 260 }}
        gl={{ antialias: true, stencil: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault()
            if (montado.current) onError?.(new Error('Se perdió el contexto WebGL'))
          })
        }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(calidad.dprMax)} flipflops={3} onFallback={() => setDpr(1)} />
        <Cielo />
        <fog attach="fog" args={[CIELO, 90, 190]} />

        {/* Luz suave de ambiente (reflejos) + sol cálido */}
        <Environment resolution={64} frames={1} environmentIntensity={0.55}>
          <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
          <Lightformer form="rect" intensity={1.2} color="#ffd9b8" position={[8, 2, 4]} rotation-y={-Math.PI / 2} scale={[10, 4, 1]} />
          <Lightformer form="rect" intensity={1} color="#bfe0ff" position={[-8, 2, -4]} rotation-y={Math.PI / 2} scale={[10, 4, 1]} />
        </Environment>
        <hemisphereLight args={['#eaf6ff', '#a3d38a', 1.15]} />
        <directionalLight
          position={[18, 30, 14]}
          color="#fff3df"
          intensity={2.3}
          castShadow={calidad.sombras}
          shadow-mapSize={[calidad.mapaSombra, calidad.mapaSombra]}
          shadow-camera-left={-34}
          shadow-camera-right={34}
          shadow-camera-top={34}
          shadow-camera-bottom={-34}
          shadow-camera-far={90}
          // normalBias separa la sombra de la superficie: sin él salen rayas ("acné")
          // en el pasto y las paredes que parpadean cuando algo se mueve
          shadow-bias={-0.0004}
          shadow-normalBias={0.045}
          shadow-radius={2}
        />

        <Ciudad sombras={calidad.sombras} />
        <Vida sombras={calidad.sombras} detalle={!calidad.modesto} />
        <Camino uDesde={uDesde} uHasta={uHasta} />
        {zonas.map((z, i) => (
          <Zona3D key={z.id} zona={z} indice={i} esActual={i === actual} seleccionada={seleccion === z.id} onSeleccionar={onSeleccionar} />
        ))}
        <Dikeo3D
          uInicial={U_DIKEO[dikeo.desde] ?? U_INICIO}
          uObjetivo={U_DIKEO[dikeo.hacia] ?? U_INICIO}
          mensaje={seleccion ? null : mensaje}
          celebrar={celebrar}
          explorando={explorando}
          onCaminando={marcarOcupado}
          onLlegada={onDikeoLlega}
          onTocar={onTocarDikeo}
          onCerca={onCerca}
        />
        <CamaraRig ref={rig} zonas={zonas} seleccion={seleccion} explorando={explorando} onMoviendo={marcarOcupado} />
      </Canvas>
      </CapaHtml.Provider>
    </div>
  )
})

export default Escena

/** Cúpula de cielo con degradado: azul arriba, claro en el horizonte, durazno abajo. */
function Cielo() {
  const uniforms = useMemo(
    () => ({
      arriba: { value: new Color('#5fb2ff') },
      horizonte: { value: new Color(CIELO) },
      abajo: { value: new Color('#ffe2c7') },
    }),
    [],
  )
  return (
    <mesh scale={220} renderOrder={-1}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial
        side={BackSide}
        depthWrite={false}
        fog={false}
        uniforms={uniforms}
        vertexShader={`varying vec3 vPos; void main(){ vPos = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`}
        fragmentShader={`uniform vec3 arriba; uniform vec3 horizonte; uniform vec3 abajo; varying vec3 vPos;
          void main(){
            float h = vPos.y;
            vec3 c = h > 0.0 ? mix(horizonte, arriba, pow(smoothstep(0.0, 0.75, h), 0.8)) : mix(horizonte, abajo, smoothstep(0.0, -0.35, h));
            gl_FragColor = vec4(c, 1.0);
          }`}
      />
    </mesh>
  )
}

// ----------------------------------------------------------------------
// Cámara: vista isométrica, vuelos suaves y controles táctiles
// ----------------------------------------------------------------------

const ARRIBA = new Vector3(0, 1, 0)
const DIST_MIN = 8
const DIST_MAX = 125

const CamaraRig = forwardRef(function CamaraRig({ zonas, seleccion, explorando, onMoviendo }, ref) {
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

  // Al explorar (o al cerrar el panel mientras se explora) la cámara va con DIKEO
  useEffect(() => {
    if (!explorando || seleccion || !controles.current) return
    const target = posDikeo.clone().add(new Vector3(0, 1.2, 0))
    const haciaCamara = camera.position.clone().sub(controles.current.target).setY(0).normalize()
    const pos = target.clone().addScaledVector(haciaCamara, angosto ? 12 : 11).add(new Vector3(0, angosto ? 17 : 14, 0))
    volar(target, pos)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [explorando, seleccion])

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

  const seguir = useMemo(() => new Vector3(), [])
  useFrame((_, dt) => {
    const d = destino.current
    if (!controles.current) return
    // Seguir a DIKEO: se mueven juntos la cámara y su centro (se conserva el giro del usuario)
    if (explorando && !seleccion) {
      const t = controles.current.target
      seguir.copy(posDikeo).setY(posDikeo.y + 1.2).sub(d ? d.target : t)
      seguir.multiplyScalar(1 - Math.exp(-Math.min(dt, 0.05) * 7))
      if (d) {
        d.target.add(seguir)
        d.pos.add(seguir)
      } else {
        t.add(seguir)
        camera.position.add(seguir)
        controles.current.update()
      }
    }
    if (!d) return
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

import { Html, RoundedBox, useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AlwaysStencilFunc, GreaterDepth, LatheGeometry, NotEqualStencilFunc, ReplaceStencilOp, Vector2, Vector3 } from 'three'
import { COLORES_DIKEO } from '../components/DikeoAvatar'
import { ZONAS } from '../zonas'
import { useCapaHtml } from './capa'
import { entrada, leerEntrada } from './entrada'
import { alturaSuelo, chocaConAuto, curva, LARGO_CAMINO, posDikeo, puedePisar, puntoCamino } from './mundo'

const VEL_CAMINO = 3.4 // unidades por segundo en las animaciones automáticas
const VEL_CAMINAR = 4.6
const VEL_CORRER = 8
const GRAVEDAD = 22

const pos = new Vector3()
const tangente = new Vector3()
const adelante = new Vector3()
const deseada = new Vector3()

// Silueta con borde brillante (más fuerte en las orillas, como un contorno)
const SILUETA_VERTEX = `varying float vBorde;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normal);
    vBorde = 1.0 - abs(dot(n, normalize(-mv.xyz)));
    gl_Position = projectionMatrix * mv;
  }`
const SILUETA_FRAGMENT = `varying float vBorde;
  void main(){
    float b = smoothstep(0.25, 0.95, vBorde);
    gl_FragColor = vec4(mix(vec3(0.55, 0.68, 1.0), vec3(0.9, 0.95, 1.0), b), 0.32 + b * 0.55);
  }`

/** Ángulo más corto entre dos rotaciones. */
const difAngulo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

/**
 * DIKEO en 3D.
 *  - Modo "camino": camina solo por el camino naranja (al desbloquear una zona).
 *  - Modo "libre": lo controla el jugador con WASD / flechas o el joystick.
 * Cuando está cerca de una zona avisa con `onCerca(zonaId)`.
 */
export default function Dikeo3D({ uInicial, uObjetivo, explorando, mensaje, onLlegada, onCaminando, onTocar, onCerca, celebrar }) {
  const raiz = useRef()
  const cuerpo = useRef()
  const silueta = useRef()
  const ojos = useRef()
  const brazos = useRef()
  const antena = useRef()
  const u = useRef(uInicial)
  const modo = useRef('camino')
  const vel = useRef(new Vector3())
  const altura = useRef(0) // altura del salto sobre el suelo
  const velY = useRef(0)
  const angulo = useRef(0)
  const salto = useRef(0) // animación de festejo
  const quieto = useRef(0) // segundos sin moverse
  const cercaDe = useRef(null)
  const reloj = useRef(0)
  const [caminando, setCaminando] = useState(uInicial !== uObjetivo)
  const [moviendose, setMoviendose] = useState(false)
  const [hover, setHover] = useState(false)
  useCursor(hover)
  const capa = useCapaHtml()

  // Silueta "rayos X": DIKEO marca sus pixeles visibles en el stencil y la silueta solo se
  // dibuja donde algo del mundo lo tapa (nunca encima de su propia mochila, brazos o pies).
  useLayoutEffect(() => {
    raiz.current.traverse((o) => {
      if (!o.isMesh || o === silueta.current || o.material.transparent) return
      o.material.stencilWrite = true
      o.material.stencilRef = 1
      o.material.stencilFunc = AlwaysStencilFunc
      o.material.stencilZPass = ReplaceStencilOp
    })
  }, [])

  // Posición inicial
  useEffect(() => {
    puntoCamino(u.current, pos)
    posDikeo.copy(pos)
  }, [])

  useEffect(() => {
    const mueve = Math.abs(u.current - uObjetivo) > 0.0005
    if (mueve) modo.current = 'camino'
    setCaminando(mueve)
    onCaminando?.(mueve)
  }, [uObjetivo, onCaminando])

  useEffect(() => {
    if (celebrar) salto.current = 1
  }, [celebrar])

  useFrame(({ clock, camera }, dt) => {
    const tiempo = clock.elapsedTime
    const delta = Math.min(dt, 0.05)
    const pedido = leerEntrada()
    const quiereMover = explorando && Math.hypot(pedido.x, pedido.y) > 0.08
    const enDestino = Math.abs(uObjetivo - u.current) <= 0.0005
    let velocidad = 0

    // ---------------- Modo camino ----------------
    if (modo.current === 'camino') {
      const falta = uObjetivo - u.current
      if (!enDestino && quiereMover) {
        // El jugador toma el control a mitad de la caminata
        modo.current = 'libre'
        setCaminando(false)
        onCaminando?.(false)
        onLlegada?.()
      } else if (!enDestino) {
        const paso = Math.sign(falta) * Math.min(Math.abs(falta), (delta * VEL_CAMINO) / LARGO_CAMINO)
        u.current += paso
        puntoCamino(u.current, pos)
        curva.getTangentAt(Math.min(Math.max(u.current, 0), 1), tangente)
        const objetivo = Math.atan2(tangente.x * Math.sign(falta), tangente.z * Math.sign(falta))
        angulo.current += difAngulo(angulo.current, objetivo) * (1 - Math.exp(-delta * 8))
        velocidad = VEL_CAMINO
        if (Math.abs(uObjetivo - u.current) <= 0.0005) {
          u.current = uObjetivo
          setCaminando(false)
          onCaminando?.(false)
          salto.current = 1
          onLlegada?.()
        }
      } else if (quiereMover) {
        modo.current = 'libre'
      }
    }

    // ---------------- Modo libre ----------------
    if (modo.current === 'libre') {
      if (quiereMover) {
        // Adelante = hacia donde mira la cámara (proyectado al piso)
        camera.getWorldDirection(adelante).setY(0).normalize()
        deseada.set(-adelante.z, 0, adelante.x).multiplyScalar(pedido.x).addScaledVector(adelante, pedido.y)
        deseada.multiplyScalar(pedido.correr ? VEL_CORRER : VEL_CAMINAR)
        vel.current.lerp(deseada, 1 - Math.exp(-delta * 10))
      } else {
        vel.current.multiplyScalar(Math.exp(-delta * 12))
      }

      const nx = pos.x + vel.current.x * delta
      const nz = pos.z + vel.current.z * delta
      // Choques: intenta el movimiento completo y si no, se desliza por un eje.
      // Si un auto quedó encima de él (p. ej. al aparecer), puede salir caminando.
      if (chocaConAuto(pos.x, pos.z)) pos.set(nx, pos.y, nz)
      else if (puedePisar(nx, nz)) pos.set(nx, pos.y, nz)
      else if (puedePisar(nx, pos.z)) pos.x = nx
      else if (puedePisar(pos.x, nz)) pos.z = nz
      else vel.current.set(0, 0, 0)

      const suelo = alturaSuelo(pos.x, pos.z)
      pos.y += (suelo - pos.y) * (1 - Math.exp(-delta * 14))

      velocidad = Math.hypot(vel.current.x, vel.current.z)
      if (velocidad > 0.4) {
        angulo.current += difAngulo(angulo.current, Math.atan2(vel.current.x, vel.current.z)) * (1 - Math.exp(-delta * 12))
      }
    }

    // Salto (barra espaciadora o botón)
    if (entrada.saltar) {
      entrada.saltar = false
      if (altura.current <= 0.001 && explorando) velY.current = 7.5
    }
    if (velY.current !== 0 || altura.current > 0) {
      velY.current -= GRAVEDAD * delta
      altura.current = Math.max(0, altura.current + velY.current * delta)
      if (altura.current === 0) velY.current = 0
    }

    // Quieto un rato → voltea a la cámara para saludar
    quieto.current = velocidad > 0.3 ? 0 : quieto.current + delta
    if (quieto.current > 1.2) {
      const haciaCamara = Math.atan2(camera.position.x - pos.x, camera.position.z - pos.z)
      angulo.current += difAngulo(angulo.current, haciaCamara) * (1 - Math.exp(-delta * 4))
    }

    raiz.current.position.set(pos.x, pos.y + altura.current, pos.z)
    raiz.current.rotation.y = angulo.current
    posDikeo.copy(pos)

    const enMovimiento = velocidad > 0.3
    if (enMovimiento !== moviendose) setMoviendose(enMovimiento)

    // ---------------- Animación del cuerpo ----------------
    const ritmo = velocidad > VEL_CAMINAR + 0.5 ? 16 : 11
    let y = enMovimiento && altura.current === 0 ? Math.abs(Math.sin(tiempo * ritmo)) * 0.16 : 0
    if (salto.current > 0) {
      salto.current = Math.max(0, salto.current - delta * 1.6)
      y += Math.sin((1 - salto.current) * Math.PI * 2) ** 2 * 0.9
    }
    cuerpo.current.position.y = y
    const respira = enMovimiento ? 1 : 1 + Math.sin(tiempo * 2.2) * 0.025
    cuerpo.current.scale.set(1 / Math.sqrt(respira), respira, 1 / Math.sqrt(respira))
    cuerpo.current.rotation.z = enMovimiento ? Math.sin(tiempo * ritmo) * 0.07 : 0
    cuerpo.current.rotation.x = enMovimiento ? Math.min(velocidad / VEL_CORRER, 1) * 0.18 : 0

    const swing = enMovimiento ? Math.sin(tiempo * ritmo) * 0.8 : Math.sin(tiempo * 1.5) * 0.08
    brazos.current.children[0].rotation.x = swing
    brazos.current.children[1].rotation.x = -swing
    antena.current.rotation.z = Math.sin(tiempo * 3) * 0.12 + (enMovimiento ? Math.sin(tiempo * ritmo) * 0.12 : 0)
    antena.current.rotation.x = altura.current > 0 ? -0.4 : 0

    const parpadeo = tiempo % 3.5 > 3.38 ? 0.12 : 1
    ojos.current.scale.y = salto.current > 0 || altura.current > 0.3 ? 0.3 : parpadeo

    // ¿Está cerca de alguna zona? (se revisa 5 veces por segundo)
    reloj.current += delta
    if (reloj.current > 0.2) {
      reloj.current = 0
      let cerca = null
      if (modo.current === 'libre' || enDestino) {
        let mejor = 4.2
        for (const z of ZONAS) {
          const d = Math.min(Math.hypot(pos.x - z.puerta[0], pos.z - z.puerta[1]), Math.hypot(pos.x - z.pos[0], pos.z - z.pos[1]) - 2.2)
          if (d < mejor) {
            mejor = d
            cerca = z.id
          }
        }
      }
      if (cerca !== cercaDe.current) {
        cercaDe.current = cerca
        onCerca?.(cerca)
      }
    }
  })

  const c = COLORES_DIKEO
  // Cuerpo en forma de gomita: base ancha y cúpula redonda
  const geoCuerpo = useMemo(() => {
    const perfil = [
      [0, 0.12],
      [0.5, 0.12],
      [0.64, 0.22],
      [0.68, 0.45],
      [0.67, 0.8],
      [0.6, 1.08],
      [0.47, 1.3],
      [0.28, 1.45],
      [0, 1.5],
    ].map(([x, yy]) => new Vector2(x, yy))
    return new LatheGeometry(perfil, 32)
  }, [])

  return (
    <group ref={raiz} scale={1.15}>
      {/* Sombra de contacto */}
      <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.7, 24]} />
        <meshBasicMaterial color="#1d2b5e" transparent opacity={0.2} depthWrite={false} />
      </mesh>

      <group
        ref={cuerpo}
        onClick={(e) => {
          e.stopPropagation()
          salto.current = 1
          onTocar?.()
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHover(true)
        }}
        onPointerOut={() => setHover(false)}
      >
        <mesh geometry={geoCuerpo} castShadow>
          <meshStandardMaterial color={c.cuerpo} roughness={0.45} />
        </mesh>
        {/* Silueta que se ve a través de los edificios (solo cuando algo lo tapa) */}
        <mesh ref={silueta} geometry={geoCuerpo} scale={1.02} renderOrder={10}>
          <shaderMaterial
            transparent
            depthWrite={false}
            depthFunc={GreaterDepth}
            stencilWrite
            stencilRef={1}
            stencilFunc={NotEqualStencilFunc}
            vertexShader={SILUETA_VERTEX}
            fragmentShader={SILUETA_FRAGMENT}
          />
        </mesh>
        {/* Pies */}
        {[-0.3, 0.3].map((x) => (
          <mesh key={x} position={[x, 0.13, 0.08]} scale={[1, 0.62, 1.25]} castShadow>
            <sphereGeometry args={[0.24, 16, 12]} />
            <meshStandardMaterial color={c.cuerpo} roughness={0.45} />
          </mesh>
        ))}
        {/* Cara (visor gris-blanco) */}
        <mesh position={[0.02, 1.0, 0.41]} scale={[0.58, 0.44, 0.31]} rotation-z={0.06}>
          <sphereGeometry args={[1, 32, 20]} />
          <meshStandardMaterial color={c.cara} roughness={0.25} />
        </mesh>
        <group ref={ojos} position={[0.02, 1.06, 0.69]}>
          {[-0.2, 0.2].map((x) => (
            <group key={x} position={[x, x > 0 ? 0.04 : -0.02, 0]}>
              <mesh scale={[0.85, 1.25, 0.6]}>
                <sphereGeometry args={[0.13, 18, 14]} />
                <meshStandardMaterial color="#141414" roughness={0.15} />
              </mesh>
              <mesh position={[-0.035, 0.06, 0.06]}>
                <sphereGeometry args={[0.03, 10, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>
        {/* Mejillas */}
        {[-0.33, 0.33].map((x) => (
          <mesh key={x} position={[x, 0.86, 0.58]} rotation-y={x * 1.2} scale={[1, 0.6, 0.3]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshBasicMaterial color="#ff9d8a" transparent opacity={0.7} />
          </mesh>
        ))}
        {/* Pico naranja */}
        <mesh position={[0.08, 0.6, 0.64]} rotation-x={Math.PI / 2 + 0.3} scale={[1.15, 1, 0.55]}>
          <coneGeometry args={[0.13, 0.24, 3]} />
          <meshStandardMaterial color={c.acento} roughness={0.4} />
        </mesh>
        {/* Brazos */}
        <group ref={brazos}>
          {[-1, 1].map((l) => (
            // Bracitos redondos al frente, como en la ilustración
            <group key={l} position={[l * 0.56, 0.7, 0.3]}>
              <mesh position={[l * 0.02, -0.1, 0]} rotation-z={l * 0.6}>
                <capsuleGeometry args={[0.15, 0.12, 6, 14]} />
                <meshStandardMaterial color={c.cuerpo} roughness={0.45} />
              </mesh>
            </group>
          ))}
        </group>
        {/* Mochila */}
        <RoundedBox args={[0.72, 0.66, 0.32]} radius={0.12} smoothness={3} position={[0, 0.8, -0.62]} castShadow>
          <meshStandardMaterial color={c.mochila} roughness={0.55} />
        </RoundedBox>
        <RoundedBox args={[0.5, 0.26, 0.1]} radius={0.05} smoothness={2} position={[0, 0.66, -0.8]}>
          <meshStandardMaterial color="#b85d28" roughness={0.6} />
        </RoundedBox>
        {[-1, 1].map((l) => (
          // Arco en el plano YZ: sale de la mochila, pasa por el hombro y baja al pecho
          <mesh key={l} position={[l * 0.43, 0.72, -0.02]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.6, 0.045, 8, 24, Math.PI * 0.88]} />
            <meshStandardMaterial color={c.mochila} roughness={0.55} />
          </mesh>
        ))}
        {/* Antena */}
        <group ref={antena} position={[0, 1.48, 0]}>
          <mesh position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.035, 0.04, 0.34, 8]} />
            <meshStandardMaterial color={c.acento} />
          </mesh>
          <mesh position={[0, 0.4, 0]} castShadow>
            <sphereGeometry args={[0.14, 16, 12]} />
            <meshStandardMaterial color={c.acento} roughness={0.35} emissive={c.acento} emissiveIntensity={0.15} />
          </mesh>
        </group>
      </group>

      {mensaje && !caminando && !moviendose && (
        <Html portal={capa} position={[0, 2.6, 0]} center zIndexRange={[15, 0]}>
          <div className="dikeo-burbuja pointer-events-none w-max max-w-[230px] rounded-2xl bg-white px-3 py-2 text-center font-display text-sm font-medium text-navy shadow-lift max-md:hidden">
            {mensaje}
          </div>
        </Html>
      )}
    </group>
  )
}

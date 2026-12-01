import { Html, useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { Vector3 } from 'three'
import { COLORES_DIKEO } from '../components/DikeoAvatar'
import { useCapaHtml } from './capa'
import { curva, LARGO_CAMINO, puntoCamino } from './mundo'

const VELOCIDAD = 3.4 // unidades por segundo
const pos = new Vector3()
const tangente = new Vector3()

/** Ángulo más corto entre dos rotaciones. */
const difAngulo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

/**
 * DIKEO en 3D, hecho con geometría simple (pocos polígonos).
 * Camina por el camino desde `uInicial` hasta `uObjetivo`; cuando está
 * quieto, voltea hacia la cámara, parpadea y "respira".
 */
export default function Dikeo3D({ uInicial, uObjetivo, mensaje, onLlegada, onCaminando, onTocar, celebrar }) {
  const raiz = useRef()
  const cuerpo = useRef()
  const ojos = useRef()
  const brazos = useRef()
  const antena = useRef()
  const u = useRef(uInicial)
  const angulo = useRef(0)
  const salto = useRef(0)
  const [caminando, setCaminando] = useState(uInicial !== uObjetivo)
  const [hover, setHover] = useState(false)
  useCursor(hover)
  const capa = useCapaHtml()

  useEffect(() => {
    const mueve = Math.abs(u.current - uObjetivo) > 0.0005
    setCaminando(mueve)
    onCaminando?.(mueve)
  }, [uObjetivo, onCaminando])

  useEffect(() => {
    if (celebrar) salto.current = 1
  }, [celebrar])

  useFrame(({ clock, camera }, dt) => {
    const tiempo = clock.elapsedTime
    const delta = Math.min(dt, 0.05)
    const falta = uObjetivo - u.current
    const avanza = Math.abs(falta) > 0.0005

    if (avanza) {
      const paso = Math.sign(falta) * Math.min(Math.abs(falta), (delta * VELOCIDAD) / LARGO_CAMINO)
      u.current += paso
      if (Math.abs(uObjetivo - u.current) <= 0.0005) {
        u.current = uObjetivo
        setCaminando(false)
        onCaminando?.(false)
        salto.current = 1
        onLlegada?.()
      }
    }

    puntoCamino(u.current, pos)
    raiz.current.position.copy(pos)

    // Orientación: hacia donde camina, o hacia la cámara si está quieto
    let objetivoAngulo
    if (avanza) {
      curva.getTangentAt(Math.min(Math.max(u.current, 0), 1), tangente)
      objetivoAngulo = Math.atan2(tangente.x * Math.sign(falta), tangente.z * Math.sign(falta))
    } else {
      objetivoAngulo = Math.atan2(camera.position.x - pos.x, camera.position.z - pos.z)
    }
    angulo.current += difAngulo(angulo.current, objetivoAngulo) * (1 - Math.exp(-delta * 8))
    raiz.current.rotation.y = angulo.current

    // Rebote al caminar, respiración en reposo, salto al celebrar
    let y = 0
    if (avanza) y = Math.abs(Math.sin(tiempo * 11)) * 0.18
    if (salto.current > 0) {
      salto.current = Math.max(0, salto.current - delta * 1.6)
      y += Math.sin((1 - salto.current) * Math.PI * 2) ** 2 * 0.9
    }
    cuerpo.current.position.y = y
    const respira = avanza ? 1 : 1 + Math.sin(tiempo * 2.2) * 0.025
    cuerpo.current.scale.set(1 / Math.sqrt(respira), respira, 1 / Math.sqrt(respira))
    cuerpo.current.rotation.z = avanza ? Math.sin(tiempo * 11) * 0.06 : 0

    // Brazos y antena
    const swing = avanza ? Math.sin(tiempo * 11) * 0.7 : Math.sin(tiempo * 1.5) * 0.08
    brazos.current.children[0].rotation.x = swing
    brazos.current.children[1].rotation.x = -swing
    antena.current.rotation.z = Math.sin(tiempo * 3) * 0.12 + (avanza ? Math.sin(tiempo * 11) * 0.1 : 0)

    // Parpadeo cada ~3.5 s; ojos felices (entrecerrados) al celebrar
    const parpadeo = tiempo % 3.5 > 3.38 ? 0.12 : 1
    ojos.current.scale.y = salto.current > 0 ? 0.3 : parpadeo
  })

  const c = COLORES_DIKEO
  return (
    <group ref={raiz} scale={1.15}>
      {/* Sombra de contacto */}
      <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.65, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.18} depthWrite={false} />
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
        {/* Cuerpo: cúpula + cilindro */}
        <mesh position={[0, 0.95, 0]} castShadow>
          <sphereGeometry args={[0.62, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={c.cuerpo} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.6, 0]} castShadow>
          <cylinderGeometry args={[0.62, 0.6, 0.7, 24]} />
          <meshStandardMaterial color={c.cuerpo} roughness={0.55} />
        </mesh>
        {/* Pies */}
        {[-0.3, 0.3].map((x) => (
          <mesh key={x} position={[x, 0.2, 0.05]} scale={[1, 0.75, 1.15]} castShadow>
            <sphereGeometry args={[0.24, 14, 10]} />
            <meshStandardMaterial color={c.cuerpo} roughness={0.55} />
          </mesh>
        ))}
        {/* Cara */}
        <mesh position={[0, 0.95, 0.42]} scale={[0.46, 0.34, 0.24]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color={c.cara} roughness={0.35} />
        </mesh>
        <group ref={ojos} position={[0, 0.98, 0.64]}>
          {[-0.16, 0.16].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <mesh scale={[0.85, 1.15, 0.6]}>
                <sphereGeometry args={[0.085, 14, 10]} />
                <meshStandardMaterial color="#141414" roughness={0.2} />
              </mesh>
              <mesh position={[0.025, 0.04, 0.05]}>
                <sphereGeometry args={[0.022, 8, 6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>
        {/* Pico / pañoleta naranja */}
        <mesh position={[0, 0.66, 0.6]} rotation-x={Math.PI / 2 + 0.25} scale={[1, 1, 0.6]}>
          <coneGeometry args={[0.12, 0.22, 3]} />
          <meshStandardMaterial color={c.acento} roughness={0.5} />
        </mesh>
        {/* Brazos */}
        <group ref={brazos}>
          {[-1, 1].map((l) => (
            <group key={l} position={[l * 0.62, 0.72, 0]}>
              <mesh position={[l * 0.05, -0.12, 0]} rotation-z={l * 0.35}>
                <capsuleGeometry args={[0.11, 0.2, 4, 10]} />
                <meshStandardMaterial color={c.cuerpo} roughness={0.55} />
              </mesh>
            </group>
          ))}
        </group>
        {/* Mochila */}
        <mesh position={[0, 0.78, -0.62]} castShadow>
          <boxGeometry args={[0.7, 0.62, 0.3]} />
          <meshStandardMaterial color={c.mochila} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.66, -0.79]}>
          <boxGeometry args={[0.5, 0.26, 0.08]} />
          <meshStandardMaterial color={c.mochila} roughness={0.6} />
        </mesh>
        {/* Antena */}
        <group ref={antena} position={[0, 1.5, 0]}>
          <mesh position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.34, 8]} />
            <meshStandardMaterial color={c.acento} />
          </mesh>
          <mesh position={[0, 0.4, 0]} castShadow>
            <sphereGeometry args={[0.13, 14, 10]} />
            <meshStandardMaterial color={c.acento} roughness={0.45} />
          </mesh>
        </group>
      </group>

      {mensaje && !caminando && (
        <Html portal={capa} position={[0, 2.5, 0]} center zIndexRange={[15, 0]}>
          <div className="dikeo-burbuja pointer-events-none w-max max-md:hidden max-w-[190px] rounded-2xl bg-white px-3 py-2 text-center text-xs font-semibold text-navy shadow-lift sm:max-w-[230px] sm:text-sm">
            {mensaje}
          </div>
        </Html>
      )}
    </group>
  )
}

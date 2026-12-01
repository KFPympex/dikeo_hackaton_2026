import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Object3D } from 'three'
import { COLORES } from '../zonas'
import { autosVivos, AVENIDAS, curva, distanciaAlCamino, MUESTRAS, PARQUES, posDikeo, RADIO_ISLA, RIO } from './mundo'

const temp = new Object3D()
const color = new Color()

// Números repetibles para que la decoración siempre salga igual
function azarCon(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Detalles que dan vida a la ciudad: faroles, flores, autos, cascadas,
 * islotes flotantes y pájaros. Todo con instancias (pocas llamadas de dibujo).
 */
export default function Vida({ sombras, detalle = true }) {
  return (
    <group>
      <Faroles sombras={sombras} />
      <Flores />
      <Autos />
      <Cascadas />
      {detalle && <Islotes />}
      {detalle && <Pajaros />}
    </group>
  )
}

// ---------------------------------------------------------------------
// Faroles a lo largo del camino naranja
// ---------------------------------------------------------------------
function Faroles({ sombras }) {
  const postes = useRef()
  const focos = useRef()
  const puntos = useMemo(() => {
    const lista = []
    const n = MUESTRAS.length - 1
    for (let i = 14; i < n - 6; i += 30) {
      const t = curva.getTangentAt(i / n)
      const lado = (i / 30) % 2 < 1 ? 1 : -1
      const p = MUESTRAS[i]
      const x = p.x + t.z * 1.35 * lado
      const z = p.z - t.x * 1.35 * lado
      if (Math.abs(z - RIO.z) < RIO.ancho / 2 + 1.2) continue
      lista.push([x, z])
    }
    return lista
  }, [])

  useLayoutEffect(() => {
    puntos.forEach(([x, z], i) => {
      temp.position.set(x, 0.9, z)
      temp.rotation.set(0, 0, 0)
      temp.scale.set(1, 1, 1)
      temp.updateMatrix()
      postes.current.setMatrixAt(i, temp.matrix)
      temp.position.set(x, 1.9, z)
      temp.updateMatrix()
      focos.current.setMatrixAt(i, temp.matrix)
    })
    postes.current.instanceMatrix.needsUpdate = true
    focos.current.instanceMatrix.needsUpdate = true
    postes.current.computeBoundingSphere()
    focos.current.computeBoundingSphere()
  }, [puntos])

  return (
    <group>
      <instancedMesh ref={postes} args={[undefined, undefined, puntos.length]} castShadow={sombras}>
        <cylinderGeometry args={[0.06, 0.09, 1.8, 6]} />
        <meshStandardMaterial color={COLORES.azul} roughness={0.5} />
      </instancedMesh>
      <instancedMesh ref={focos} args={[undefined, undefined, puntos.length]}>
        <sphereGeometry args={[0.2, 12, 8]} />
        <meshStandardMaterial color="#fff6d6" emissive="#ffd98a" emissiveIntensity={0.9} roughness={0.3} />
      </instancedMesh>
    </group>
  )
}

// ---------------------------------------------------------------------
// Flores de colores en los parques y junto al camino
// ---------------------------------------------------------------------
const COLORES_FLOR = ['#ff6b8a', '#ffd23f', '#ffffff', '#c07bff', '#ff8f4d', '#5ec8ff']

function Flores() {
  const ref = useRef()
  const flores = useMemo(() => {
    const azar = azarCon(7)
    const lista = []
    for (const p of PARQUES) {
      for (let i = 0; i < 46; i++) {
        const a = azar() * Math.PI * 2
        const r = Math.sqrt(azar()) * (p.r - 0.3)
        lista.push([p.x + Math.cos(a) * r, p.z + Math.sin(a) * r])
      }
    }
    // Manchitas de flores sueltas por el pasto
    for (let i = 0; i < 260; i++) {
      const a = azar() * Math.PI * 2
      const r = Math.sqrt(azar()) * (RADIO_ISLA - 1.5)
      const x = Math.cos(a) * r
      const z = Math.sin(a) * r
      if (Math.abs(z - RIO.z) < RIO.ancho / 2 + 0.6) continue
      if (AVENIDAS.some((av) => Math.abs((av.eje === 'x' ? x : z) - av.valor) < av.ancho / 2 + 0.4)) continue
      const d = distanciaAlCamino(x, z)
      if (d < 1.4 || d > 3.2) continue
      lista.push([x, z])
    }
    return lista.map(([x, z]) => ({ x, z, c: COLORES_FLOR[Math.floor(azar() * COLORES_FLOR.length)], s: 0.7 + azar() * 0.6 }))
  }, [])

  useLayoutEffect(() => {
    flores.forEach((f, i) => {
      temp.position.set(f.x, 0.12, f.z)
      temp.rotation.set(0, i, 0)
      temp.scale.setScalar(f.s)
      temp.updateMatrix()
      ref.current.setMatrixAt(i, temp.matrix)
      ref.current.setColorAt(i, color.set(f.c))
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [flores])

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, flores.length]}>
      <icosahedronGeometry args={[0.13, 0]} />
      <meshStandardMaterial flatShading roughness={0.6} />
    </instancedMesh>
  )
}

// ---------------------------------------------------------------------
// Autos que recorren las avenidas
// ---------------------------------------------------------------------
const COLORES_AUTO = ['#ef5a4c', '#ffd23f', '#19b89b', '#ffffff', '#7c5cff', '#ff8f4d']
const N_AUTOS = 8

function Autos() {
  const carrocerias = useRef()
  const cabinas = useRef()
  const faros = useRef()
  const autos = useMemo(() => {
    const azar = azarCon(3)
    return Array.from({ length: N_AUTOS }, (_, i) => {
      const av = AVENIDAS[i % AVENIDAS.length]
      const largo = Math.sqrt(RADIO_ISLA ** 2 - av.valor ** 2) * 2 - 3
      return {
        av,
        largo,
        sentido: i % 2 === 0 ? 1 : -1,
        fase: azar(),
        vel: 2.2 + azar() * 1.6,
        color: COLORES_AUTO[i % COLORES_AUTO.length],
      }
    })
  }, [])
  // Estado de cada auto: distancia recorrida en su avenida y velocidad actual
  const estadoRef = useRef(null)

  useLayoutEffect(() => {
    autos.forEach((a, i) => {
      carrocerias.current.setColorAt(i, color.set(a.color))
    })
    carrocerias.current.instanceColor.needsUpdate = true
    autosVivos.length = 0
    return () => {
      autosVivos.length = 0
    }
  }, [autos])

  useFrame((_, dt) => {
    const delta = Math.min(dt, 0.05)
    // Se crea en el primer cuadro (fuera del render de React)
    if (!estadoRef.current) estadoRef.current = autos.map((a) => ({ d: (a.fase - 0.5) * a.largo, v: a.vel }))
    const estado = estadoRef.current
    autos.forEach((a, i) => {
      const e = estado[i]
      const vertical = a.av.eje === 'x'
      const carril = 0.55 * a.sentido
      const x = vertical ? a.av.valor + carril : e.d
      const z = vertical ? e.d : a.av.valor - carril

      // ¿DIKEO está delante, en su carril? Frena y espera a que pase
      const dx = posDikeo.x - x
      const dz = posDikeo.z - z
      const delante = (vertical ? dz : dx) * a.sentido
      const lateral = Math.abs(vertical ? dx : dz)
      let frenar = delante > -0.5 && delante < 3 && lateral < 1.05
      // ¿Hay otro auto muy cerca delante en el mismo carril?
      if (!frenar) {
        for (let j = 0; j < autos.length; j++) {
          const b = autos[j]
          if (j === i || b.av !== a.av || b.sentido !== a.sentido) continue
          const hueco = (estado[j].d - e.d) * a.sentido
          if (hueco > 0 && hueco < 2.2) {
            frenar = true
            break
          }
        }
      }
      const objetivo = frenar ? 0 : a.vel
      e.v += (objetivo - e.v) * (1 - Math.exp(-delta * (frenar ? 10 : 2.2)))
      e.d += e.v * delta * a.sentido
      // Al llegar a la orilla de la isla vuelve a entrar por el otro lado
      if (e.d > a.largo / 2) e.d -= a.largo
      else if (e.d < -a.largo / 2) e.d += a.largo

      const nx = vertical ? a.av.valor + carril : e.d
      const nz = vertical ? e.d : a.av.valor - carril
      const rot = vertical ? (a.sentido > 0 ? 0 : Math.PI) : a.sentido > 0 ? Math.PI / 2 : -Math.PI / 2
      // En el puente de la avenida sube un poco
      const y = vertical && Math.abs(nz - RIO.z) < (RIO.ancho + 1) / 2 ? 0.2 : 0.03
      temp.position.set(nx, y + 0.28, nz)
      temp.rotation.set(0, rot, 0)
      temp.scale.set(1, 1, 1)
      temp.updateMatrix()
      carrocerias.current.setMatrixAt(i, temp.matrix)
      temp.position.set(nx, y + 0.6, nz)
      temp.updateMatrix()
      cabinas.current.setMatrixAt(i, temp.matrix)
      // Faros delanteros (dos por auto)
      for (const l of [-1, 1]) {
        temp.position.set(nx, y + 0.3, nz)
        temp.translateZ(0.66)
        temp.translateX(l * 0.22)
        temp.updateMatrix()
        faros.current.setMatrixAt(i * 2 + (l > 0 ? 1 : 0), temp.matrix)
      }
      autosVivos[i] = { x: nx, z: nz, c: Math.cos(rot), s: Math.sin(rot) }
    })
    carrocerias.current.instanceMatrix.needsUpdate = true
    cabinas.current.instanceMatrix.needsUpdate = true
    faros.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <instancedMesh ref={carrocerias} args={[undefined, undefined, N_AUTOS]} frustumCulled={false} castShadow>
        <boxGeometry args={[0.7, 0.36, 1.3]} />
        <meshStandardMaterial roughness={0.35} metalness={0.1} />
      </instancedMesh>
      <instancedMesh ref={cabinas} args={[undefined, undefined, N_AUTOS]} frustumCulled={false}>
        <boxGeometry args={[0.6, 0.3, 0.7]} />
        <meshStandardMaterial color="#cfe6ff" roughness={0.15} />
      </instancedMesh>
      <instancedMesh ref={faros} args={[undefined, undefined, N_AUTOS * 2]} frustumCulled={false}>
        <boxGeometry args={[0.14, 0.08, 0.02]} />
        <meshBasicMaterial color="#fff6c8" />
      </instancedMesh>
    </group>
  )
}

// ---------------------------------------------------------------------
// El río cae por las orillas de la isla como cascada
// ---------------------------------------------------------------------
const VERTEX_CASCADA = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const FRAGMENT_CASCADA = `uniform float tiempo; varying vec2 vUv;
  void main(){
    float franjas = sin((vUv.y * 18.0 + tiempo * 6.0) + sin(vUv.x * 20.0) * 0.6);
    vec3 agua = mix(vec3(0.42, 0.76, 0.95), vec3(0.92, 0.98, 1.0), smoothstep(0.55, 1.0, franjas));
    float alfa = smoothstep(0.0, 0.25, vUv.y) * 0.92;
    gl_FragColor = vec4(agua, alfa);
  }`

function Cascadas() {
  const mats = useRef([])
  const x = Math.sqrt(RADIO_ISLA ** 2 - RIO.z ** 2) + 0.08
  useFrame(({ clock }) => {
    mats.current.forEach((m) => m && (m.uniforms.tiempo.value = clock.elapsedTime))
  })
  const uniforms = useMemo(() => [{ tiempo: { value: 0 } }, { tiempo: { value: 0 } }], [])
  return [-1, 1].map((lado, i) => (
    <mesh key={lado} position={[lado * x, -2.2, RIO.z]} rotation-y={lado * (Math.PI / 2)}>
      <planeGeometry args={[RIO.ancho, 4.5]} />
      <shaderMaterial
        ref={(m) => (mats.current[i] = m)}
        uniforms={uniforms[i]}
        vertexShader={VERTEX_CASCADA}
        fragmentShader={FRAGMENT_CASCADA}
        transparent
        depthWrite={false}
      />
    </mesh>
  ))
}

// ---------------------------------------------------------------------
// Islotes flotantes alrededor de la ciudad
// ---------------------------------------------------------------------
const ISLOTES = [
  [-38, -6, -18, 3.2],
  [34, -4, 22, 2.6],
  [10, -8, -40, 2.2],
  [-24, -3, 34, 2],
]

function Islotes() {
  const grupo = useRef()
  useFrame(({ clock }) => {
    grupo.current.children.forEach((g, i) => {
      g.position.y = ISLOTES[i][1] + Math.sin(clock.elapsedTime * 0.6 + i * 1.7) * 0.5
    })
  })
  return (
    <group ref={grupo}>
      {ISLOTES.map(([x, y, z, r], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh>
            <cylinderGeometry args={[r, r, 0.6, 18]} />
            <meshStandardMaterial color="#8fcf6f" />
          </mesh>
          <mesh position={[0, -1.3, 0]}>
            <coneGeometry args={[r, 2.4, 9]} />
            <meshStandardMaterial color="#c58f5e" flatShading />
          </mesh>
          <mesh position={[r * 0.2, 1.3, 0]}>
            <icosahedronGeometry args={[0.9, 0]} />
            <meshStandardMaterial color="#5fb85a" flatShading />
          </mesh>
          <mesh position={[r * 0.2, 0.55, 0]}>
            <cylinderGeometry args={[0.12, 0.16, 0.7, 6]} />
            <meshStandardMaterial color="#9a6b43" />
          </mesh>
          {i % 2 === 0 && (
            <mesh position={[-r * 0.4, 0.45, r * 0.2]}>
              <icosahedronGeometry args={[0.35, 0]} />
              <meshStandardMaterial color={COLORES_FLOR[i]} flatShading />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

// ---------------------------------------------------------------------
// Pájaros que vuelan en círculos
// ---------------------------------------------------------------------
function Pajaros() {
  const grupo = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    grupo.current.children.forEach((p, i) => {
      const a = t * 0.25 + i * 0.9
      const r = 22 + (i % 3) * 3
      p.position.set(Math.cos(a) * r, 13 + Math.sin(t + i) * 0.8, Math.sin(a) * r)
      p.rotation.y = -a
      const aleteo = Math.sin(t * 10 + i) * 0.6
      p.children[0].rotation.x = aleteo
      p.children[1].rotation.x = -aleteo
    })
  })
  return (
    <group ref={grupo}>
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i}>
          {[-1, 1].map((l) => (
            <group key={l}>
              <mesh position={[0, 0, l * 0.3]}>
                <boxGeometry args={[0.35, 0.04, 0.6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

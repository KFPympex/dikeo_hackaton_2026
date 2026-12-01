import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Object3D } from 'three'
import { COLORES } from '../zonas'
import { texturaAdoquin, texturaAsfalto, texturaPasto } from './texturas'
import {
  alturaCamino,
  ARBOLES,
  AVENIDAS,
  CRUCE_PUENTE,
  curva,
  EDIFICIOS,
  LARGO_CAMINO,
  MUESTRAS,
  PARQUES,
  puntoCamino,
  RADIO_ISLA,
  RIO,
} from './mundo'

const temp = new Object3D()

/**
 * Dibuja ventanas en las paredes con coordenadas del mundo, así no se
 * estiran aunque cada edificio tenga otro tamaño. Algunas tienen la luz prendida.
 */
function conVentanasShader(shader) {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>
varying vec3 vMundo;
varying vec3 vNormalMundo;`)
    .replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
      vec4 mundoV = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
      vMundo = mundoV.xyz;
      vNormalMundo = normalize(mat3(modelMatrix * instanceMatrix) * objectNormal);`,
    )
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
varying vec3 vMundo;
varying vec3 vNormalMundo;`)
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      if (abs(vNormalMundo.y) < 0.5 && vMundo.y > 0.55) {
        float h = abs(vNormalMundo.x) > abs(vNormalMundo.z) ? vMundo.z : vMundo.x;
        vec2 celda = fract(vec2(h * 1.25, (vMundo.y - 0.55) * 1.1));
        float ventana = step(0.22, celda.x) * step(celda.x, 0.78) * step(0.25, celda.y) * step(celda.y, 0.8);
        float luz = fract(sin(dot(floor(vec2(h * 1.25, vMundo.y * 1.1)), vec2(12.9898, 78.233))) * 43758.5453);
        vec3 vidrio = mix(vec3(0.62, 0.8, 1.0), vec3(1.0, 0.9, 0.62), step(0.82, luz));
        diffuseColor.rgb = mix(diffuseColor.rgb, vidrio, ventana * 0.85);
      }
      if (abs(vNormalMundo.y) < 0.5) diffuseColor.rgb *= mix(0.78, 1.0, smoothstep(0.0, 0.75, vMundo.y));`,
    )
}
const color = new Color()

/** Isla flotante con césped, río, avenidas, parques y edificios de relleno. */
export default function Ciudad({ sombras }) {
  return (
    <group>
      <Isla />
      <Rio />
      {AVENIDAS.map((a) => (
        <Avenida key={`${a.eje}${a.valor}`} {...a} />
      ))}
      {PARQUES.map((p) => (
        <Parque key={`${p.x},${p.z}`} {...p} />
      ))}
      <EdificiosRelleno sombras={sombras} />
      <Arboles sombras={sombras} />
      <Nubes />
    </group>
  )
}

/** Copia de una textura con su propia repetición (comparten la misma imagen). */
function useTextura(base, repetir) {
  const tex = useMemo(() => {
    const t = base().clone()
    t.repeat.set(repetir, repetir)
    t.needsUpdate = true
    return t
  }, [base, repetir])
  useLayoutEffect(() => () => tex.dispose(), [tex])
  return tex
}

function Parque({ x, z, r }) {
  const pasto = useTextura(texturaPasto, Math.max(1.5, (r / RADIO_ISLA) * 18))
  return (
    <mesh position={[x, 0.015, z]} rotation-x={-Math.PI / 2} receiveShadow>
      <circleGeometry args={[r, 40]} />
      <meshStandardMaterial color="#9fd77f" map={pasto} roughness={0.95} />
    </mesh>
  )
}

function Isla() {
  const pasto = useTextura(texturaPasto, 18)
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[RADIO_ISLA, 96]} />
        <meshStandardMaterial color="#b3db8c" map={pasto} roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[RADIO_ISLA, RADIO_ISLA, 0.5, 72]} />
        <meshStandardMaterial color="#8fcf6f" />
      </mesh>
      <mesh position={[0, -1.9, 0]}>
        <cylinderGeometry args={[RADIO_ISLA, RADIO_ISLA * 0.86, 2.8, 72]} />
        <meshStandardMaterial color="#c58f5e" flatShading />
      </mesh>
      <mesh position={[0, -3.9, 0]}>
        <cylinderGeometry args={[RADIO_ISLA * 0.86, RADIO_ISLA * 0.55, 1.4, 36]} />
        <meshStandardMaterial color="#a8744a" flatShading />
      </mesh>
    </group>
  )
}

const mitadCuerda = (d) => Math.sqrt(Math.max(RADIO_ISLA ** 2 - d ** 2, 0))

function Rio() {
  const largo = mitadCuerda(RIO.z) * 2
  return (
    <group>
      <Agua largo={largo} />
      {/* Orillas */}
      {[-1, 1].map((lado) => (
        <mesh key={lado} position={[0, 0.03, RIO.z + lado * (RIO.ancho / 2 + 0.12)]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[largo - 0.4, 0.24]} />
          <meshStandardMaterial color="#e9dcc3" />
        </mesh>
      ))}
      {CRUCE_PUENTE && <Puente {...CRUCE_PUENTE} largo={RIO.ancho + 2.2} ancho={2.4} alto={0.5} />}
    </group>
  )
}

/** Agua con corriente y destellos (shader muy ligero). */
function Agua({ largo }) {
  const mat = useRef()
  const uniforms = useMemo(() => ({ tiempo: { value: 0 } }), [])
  useFrame(({ clock }) => {
    mat.current.uniforms.tiempo.value = clock.elapsedTime
  })
  return (
    <mesh position={[0, 0.02, RIO.z]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[largo, RIO.ancho]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`}
        fragmentShader={`uniform float tiempo; varying vec2 vUv;
          void main(){
            vec2 p = vec2(vUv.x * 60.0, vUv.y * 3.2);
            float ola = sin(p.x * 1.3 - tiempo * 2.2 + sin(p.y * 6.0 + tiempo) * 1.5) * 0.5 + 0.5;
            float ola2 = sin(p.x * 0.7 + tiempo * 1.4 + p.y * 9.0) * 0.5 + 0.5;
            float borde = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
            vec3 hondo = vec3(0.30, 0.66, 0.92);
            vec3 claro = vec3(0.55, 0.85, 1.0);
            vec3 c = mix(claro, hondo, borde);
            float brillo = smoothstep(0.93, 1.0, ola * ola2);
            c = mix(c, vec3(1.0), brillo * 0.85);
            gl_FragColor = vec4(c, 1.0);
          }`}
      />
    </mesh>
  )
}

function Puente({ x, z, rot, largo, ancho, alto, color = '#f4ede1' }) {
  return (
    <group position={[x, 0, z]} rotation-y={rot}>
      <mesh position={[0, alto - 0.17, 0]} castShadow receiveShadow>
        <boxGeometry args={[ancho, 0.3, largo]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {[-1, 1].map((lado) => (
        <group key={lado}>
          <mesh position={[lado * (ancho / 2 - 0.08), alto + 0.28, 0]} castShadow>
            <boxGeometry args={[0.14, 0.12, largo]} />
            <meshStandardMaterial color={COLORES.azul} />
          </mesh>
          {[-0.4, -0.13, 0.13, 0.4].map((k) => (
            <mesh key={k} position={[lado * (ancho / 2 - 0.08), alto + 0.12, k * largo]}>
              <boxGeometry args={[0.1, 0.3, 0.1]} />
              <meshStandardMaterial color={COLORES.azul} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

function Avenida({ eje, valor, ancho }) {
  const largo = mitadCuerda(valor) * 2 - 1
  const vertical = eje === 'x'
  const lineas = useMemo(() => {
    const n = Math.floor(largo / 2)
    return Array.from({ length: n }, (_, i) => -largo / 2 + 1 + i * 2)
  }, [largo])
  const cruzaRio = vertical || Math.abs(valor - RIO.z) < 0.1
  const asfalto = useMemo(() => {
    const t = texturaAsfalto().clone()
    t.repeat.set(ancho / 1.5, largo / 1.5)
    t.needsUpdate = true
    return t
  }, [ancho, largo])
  useLayoutEffect(() => () => asfalto.dispose(), [asfalto])
  return (
    <group position={vertical ? [valor, 0, 0] : [0, 0, valor]} rotation-y={vertical ? 0 : Math.PI / 2}>
      <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[ancho, largo]} />
        <meshStandardMaterial color="#9aa4b6" map={asfalto} roughness={0.9} />
      </mesh>
      {/* Banquetas a los lados */}
      {[-1, 1].map((lado) => (
        <mesh key={lado} position={[lado * (ancho / 2 - 0.13), 0.045, 0]} rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[0.26, largo]} />
          <meshStandardMaterial color="#eef1f6" roughness={0.8} />
        </mesh>
      ))}
      {lineas.map((p) => (
        <mesh key={p} position={[0, 0.04, p]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.14, 0.9]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      {cruzaRio && vertical && (
        <group position={[0, 0, RIO.z]}>
          <Puente x={0} z={0} rot={0} largo={RIO.ancho + 1} ancho={ancho + 0.3} alto={0.22} color="#dfe3ea" />
        </group>
      )}
    </group>
  )
}

/** Edificios genéricos: dos instancedMesh (cuerpo y techo) = 2 draw calls. */
function EdificiosRelleno({ sombras }) {
  const cuerpos = useRef()
  const techos = useRef()

  useLayoutEffect(() => {
    EDIFICIOS.forEach((e, i) => {
      temp.position.set(e.x, e.alto / 2, e.z)
      temp.rotation.set(0, e.rot, 0)
      temp.scale.set(e.ancho, e.alto, e.fondo)
      temp.updateMatrix()
      cuerpos.current.setMatrixAt(i, temp.matrix)
      cuerpos.current.setColorAt(i, color.set(e.color))

      temp.position.set(e.x, e.alto + 0.12, e.z)
      temp.scale.set(e.ancho + 0.2, 0.24, e.fondo + 0.2)
      temp.updateMatrix()
      techos.current.setMatrixAt(i, temp.matrix)
      techos.current.setColorAt(i, color.set(e.techo))
    })
    for (const m of [cuerpos, techos]) {
      m.current.instanceMatrix.needsUpdate = true
      if (m.current.instanceColor) m.current.instanceColor.needsUpdate = true
      m.current.computeBoundingSphere()
    }
  }, [])

  return (
    <group>
      <instancedMesh ref={cuerpos} args={[undefined, undefined, EDIFICIOS.length]} castShadow={sombras} receiveShadow>
        <boxGeometry />
        <meshStandardMaterial onBeforeCompile={conVentanasShader} roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={techos} args={[undefined, undefined, EDIFICIOS.length]}>
        <boxGeometry />
        <meshStandardMaterial />
      </instancedMesh>

    </group>
  )
}

function Arboles({ sombras }) {
  const copas = useRef()
  const troncos = useRef()
  const manchas = useRef()
  useLayoutEffect(() => {
    ARBOLES.forEach((a, i) => {
      temp.rotation.set(0, i, 0)
      temp.position.set(a.x, 1.25 * a.s, a.z)
      temp.scale.setScalar(a.s)
      temp.updateMatrix()
      copas.current.setMatrixAt(i, temp.matrix)
      copas.current.setColorAt(i, color.set(a.color))
      temp.position.set(a.x, 0.35 * a.s, a.z)
      temp.updateMatrix()
      troncos.current.setMatrixAt(i, temp.matrix)
      if (manchas.current) {
        temp.position.set(a.x + 0.25, 0.02, a.z + 0.2)
        temp.rotation.set(-Math.PI / 2, 0, 0)
        temp.updateMatrix()
        manchas.current.setMatrixAt(i, temp.matrix)
      }
    })
    for (const m of [copas, troncos, manchas]) {
      if (!m.current) continue
      m.current.instanceMatrix.needsUpdate = true
      if (m.current.instanceColor) m.current.instanceColor.needsUpdate = true
      m.current.computeBoundingSphere()
    }
  }, [])
  return (
    <group>
      <instancedMesh ref={copas} args={[undefined, undefined, ARBOLES.length]} castShadow={sombras}>
        <icosahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial flatShading />
      </instancedMesh>
      <instancedMesh ref={troncos} args={[undefined, undefined, ARBOLES.length]}>
        <cylinderGeometry args={[0.12, 0.16, 0.7, 6]} />
        <meshStandardMaterial color="#9a6b43" />
      </instancedMesh>
      {!sombras && (
        <instancedMesh ref={manchas} args={[undefined, undefined, ARBOLES.length]}>
          <circleGeometry args={[0.85, 20]} />
          <meshBasicMaterial color="#2f5d2a" transparent opacity={0.18} depthWrite={false} />
        </instancedMesh>
      )}
    </group>
  )
}

// Nubes alrededor de la isla (lejos del centro para no tapar las zonas)
const NUBES = [
  [-34, 14, -12, 1.4],
  [12, 16, -36, 1.1],
  [-12, 15, 36, 1],
  [-30, 17, 22, 1.2],
  [26, 12, -28, 1],
]

function Nubes() {
  const grupo = useRef()
  useFrame((_, dt) => {
    grupo.current.rotation.y += dt * 0.012
  })
  return (
    <group ref={grupo}>
      {NUBES.map(([x, y, z, s]) => (
        <group key={`${x}${z}`} position={[x, y, z]} scale={s}>
          {[
            [0, 0, 0, 1.6],
            [1.6, -0.3, 0.2, 1.1],
            [-1.5, -0.35, -0.1, 1.2],
            [0.4, 0.5, -0.5, 1],
          ].map(([cx, cy, cz, r]) => (
            <mesh key={`${cx}${cy}`} position={[cx, cy, cz]}>
              <icosahedronGeometry args={[r, 1]} />
              <meshStandardMaterial color="#ffffff" flatShading />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

// ----------------------------------------------------------------------
// Camino naranja
// ----------------------------------------------------------------------

function cinta(ancho, elevacion, colorEn) {
  const posiciones = []
  const colores = []
  const uvs = []
  const indices = []
  const n = MUESTRAS.length - 1
  MUESTRAS.forEach((p, i) => {
    const u = i / n
    const t = curva.getTangentAt(u)
    const largo = Math.hypot(t.x, t.z) || 1
    const nx = t.z / largo
    const nz = -t.x / largo
    const y = alturaCamino(p.z) + elevacion
    posiciones.push(p.x + (nx * ancho) / 2, y, p.z + (nz * ancho) / 2, p.x - (nx * ancho) / 2, y, p.z - (nz * ancho) / 2)
    color.set(colorEn(u))
    colores.push(color.r, color.g, color.b, color.r, color.g, color.b)
    const v = (u * LARGO_CAMINO) / ancho // la textura no se estira a lo largo
    uvs.push(0, v, 1, v)
    if (i < n) {
      const a = i * 2
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(posiciones, 3))
  g.setAttribute('color', new Float32BufferAttribute(colores, 3))
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

/**
 * Camino: la parte ya recorrida es naranja intenso; la que falta, más clara.
 * Unos puntos brillantes avanzan hacia la misión actual.
 */
export function Camino({ uDesde, uHasta }) {
  const borde = useMemo(() => cinta(2.3, 0.035, () => '#fbf3e6'), [])
  const centro = useMemo(() => cinta(1.5, 0.05, (u) => (u <= uHasta + 0.004 ? COLORES.naranja : '#ebc2a5')), [uHasta])
  useLayoutEffect(() => () => borde.dispose(), [borde])
  useLayoutEffect(() => () => centro.dispose(), [centro])
  const adoquin = useMemo(() => texturaAdoquin(), [])

  return (
    <group>
      <mesh geometry={borde} receiveShadow>
        <meshStandardMaterial vertexColors side={DoubleSide} />
      </mesh>
      <mesh geometry={centro} receiveShadow>
        <meshStandardMaterial vertexColors map={adoquin} side={DoubleSide} roughness={0.85} />
      </mesh>
      {uHasta > uDesde && <PuntosGuia uDesde={uDesde} uHasta={uHasta} />}
    </group>
  )
}

const N_PUNTOS = 12
const punto = new Object3D()

function PuntosGuia({ uDesde, uHasta }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    const tramo = uHasta - uDesde
    for (let i = 0; i < N_PUNTOS; i++) {
      const k = (clock.elapsedTime * 0.25 + i / N_PUNTOS) % 1
      puntoCamino(uDesde + k * tramo, punto.position)
      punto.position.y += 0.08
      const s = Math.sin(k * Math.PI) // aparecen y desaparecen en los extremos
      punto.scale.set(s, 1, s)
      punto.updateMatrix()
      ref.current.setMatrixAt(i, punto.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N_PUNTOS]} frustumCulled={false}>
      <cylinderGeometry args={[0.24, 0.24, 0.06, 12]} />
      <meshBasicMaterial color="#fff4c2" />
    </instancedMesh>
  )
}

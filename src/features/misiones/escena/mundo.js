import { CatmullRomCurve3, Vector3 } from 'three'
import { CAMINO, ZONAS } from '../zonas'

/**
 * Trazado del mundo: isla, camino naranja, río, avenidas y lotes.
 * Todo se calcula una sola vez al cargar el módulo.
 */

export const RADIO_ISLA = 30

// ---- Río (franja horizontal) y avenidas ----
export const RIO = { z: 0.6, ancho: 3.2 }
export const AVENIDAS = [
  { eje: 'x', valor: -5.5, ancho: 2.4 }, // avenida vertical (x fija)
  { eje: 'z', valor: -17.5, ancho: 2.4 }, // avenida horizontal (z fija)
]
export const PARQUES = [
  { x: -21, z: -3, r: 4.2 },
  { x: 15, z: 16, r: 4 },
  { x: 21, z: -14, r: 3.6 },
]

/** Altura del camino: sube para cruzar el río por el puente. */
export function alturaCamino(z) {
  const d = Math.abs(z - RIO.z)
  const mitad = RIO.ancho / 2 + 0.4
  if (d < mitad) return 0.5
  if (d < mitad + 1.8) {
    const k = 1 - (d - mitad) / 1.8
    return 0.06 + 0.44 * (k * k * (3 - 2 * k))
  }
  return 0.06
}

// ---- Camino ----
export const curva = new CatmullRomCurve3(
  CAMINO.map(([x, z]) => new Vector3(x, 0, z)),
  false,
  'centripetal',
)
export const LARGO_CAMINO = curva.getLength()
const N = 500
export const MUESTRAS = curva.getSpacedPoints(N)

/** Parámetro u (0–1, por longitud) del punto del camino más cercano a (x, z). */
export function uMasCercano(x, z) {
  let mejor = 0
  let dMin = Infinity
  MUESTRAS.forEach((p, i) => {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2
    if (d < dMin) {
      dMin = d
      mejor = i
    }
  })
  return mejor / N
}

export function distanciaAlCamino(x, z) {
  let dMin = Infinity
  for (let i = 0; i < MUESTRAS.length; i += 2) {
    const p = MUESTRAS[i]
    dMin = Math.min(dMin, (p.x - x) ** 2 + (p.z - z) ** 2)
  }
  return Math.sqrt(dMin)
}

/** Posición en el camino (con la altura del puente). */
export function puntoCamino(u, destino = new Vector3()) {
  curva.getPointAt(Math.min(Math.max(u, 0), 1), destino)
  destino.y = alturaCamino(destino.z)
  return destino
}

export const U_INICIO = 0.015
/** Dónde se para DIKEO frente a cada zona. */
export const U_ZONAS = ZONAS.map((z) => uMasCercano(z.puerta[0], z.puerta[1]))

/** Rotación de cada edificio para que mire hacia su puerta. */
export const ROT_ZONAS = ZONAS.map((z) => Math.atan2(z.puerta[0] - z.pos[0], z.puerta[1] - z.pos[1]))

/** Dónde el camino cruza el río (para poner el puente). */
export const CRUCE_PUENTE = (() => {
  const idx = MUESTRAS.findIndex((p, i) => i > 0 && (MUESTRAS[i - 1].z - RIO.z) * (p.z - RIO.z) <= 0)
  if (idx < 0) return null
  const u = idx / N
  const p = curva.getPointAt(u)
  const t = curva.getTangentAt(u)
  return { x: p.x, z: p.z, rot: Math.atan2(t.x, t.z) }
})()

// ---- Números pseudoaleatorios repetibles (la ciudad siempre sale igual) ----
function mulberry32(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const enAvenida = (x, z, margen) =>
  AVENIDAS.some((a) => Math.abs((a.eje === 'x' ? x : z) - a.valor) < a.ancho / 2 + margen)
const enRio = (x, z, margen) => Math.abs(z - RIO.z) < RIO.ancho / 2 + margen
const enParque = (x, z, margen) => PARQUES.find((p) => Math.hypot(x - p.x, z - p.z) < p.r + margen)
const cercaDeZona = (x, z, margen) => ZONAS.some((zn) => Math.hypot(x - zn.pos[0], z - zn.pos[1]) < margen)

const PALETA_EDIFICIOS = ['#fbe3c9', '#f6d6a8', '#e6ecf7', '#ffd9cf', '#d7e9ff', '#f3c27a', '#c9d6f2', '#ffe9b0']
const PALETA_AZULES = ['#354f98', '#4d66b0', '#6a80c4']
const PALETA_ARBOLES = ['#5fb85a', '#4aa04f', '#7cc96a', '#3f9150']

/** Lotes con edificios de relleno y árboles. */
export const { EDIFICIOS, ARBOLES } = (() => {
  const azar = mulberry32(16)
  const edificios = []
  const arboles = []
  const paso = 3.4
  for (let x = -RADIO_ISLA; x <= RADIO_ISLA; x += paso) {
    for (let z = -RADIO_ISLA; z <= RADIO_ISLA; z += paso) {
      const px = x + (azar() - 0.5) * 0.8
      const pz = z + (azar() - 0.5) * 0.8
      if (Math.hypot(px, pz) > RADIO_ISLA - 2.6) continue
      if (enRio(px, pz, 0.8) || enAvenida(px, pz, 0.6) || cercaDeZona(px, pz, 6)) continue
      if (distanciaAlCamino(px, pz) < 2.6) continue
      if (enParque(px, pz, 0.3)) continue
      const r = azar()
      if (r < 0.62) {
        const ancho = 1.6 + azar() * 0.9
        const fondo = 1.6 + azar() * 0.9
        const alto = 1.2 + azar() * azar() * 4.2
        const azul = azar() < 0.18
        const paleta = azul ? PALETA_AZULES : PALETA_EDIFICIOS
        edificios.push({
          x: px,
          z: pz,
          ancho,
          fondo,
          alto,
          rot: Math.round(azar() * 3) * (Math.PI / 2),
          color: paleta[Math.floor(azar() * paleta.length)],
          techo: azul ? '#ce6d33' : azar() < 0.5 ? '#354f98' : '#e8875a',
        })
      } else if (r < 0.85) {
        arboles.push({ x: px, z: pz, s: 0.7 + azar() * 0.5, color: PALETA_ARBOLES[Math.floor(azar() * 4)] })
      }
    }
  }
  // Árboles en los parques
  for (const p of PARQUES) {
    for (let i = 0; i < 9; i++) {
      const ang = azar() * Math.PI * 2
      const rr = 0.8 + azar() * (p.r - 1.2)
      arboles.push({ x: p.x + Math.cos(ang) * rr, z: p.z + Math.sin(ang) * rr, s: 0.7 + azar() * 0.6, color: PALETA_ARBOLES[Math.floor(azar() * 4)] })
    }
  }
  // Árboles a lo largo del camino (a los lados)
  for (let i = 8; i < MUESTRAS.length - 4; i += 22) {
    const p = MUESTRAS[i]
    const lado = i % 44 === 8 ? 1 : -1
    const t = curva.getTangentAt(i / N)
    const x = p.x + t.z * 1.9 * lado
    const z = p.z - t.x * 1.9 * lado
    if (enRio(x, z, 0.6) || cercaDeZona(x, z, 4.6) || enAvenida(x, z, 0.4)) continue
    arboles.push({ x, z, s: 0.6 + azar() * 0.3, color: PALETA_ARBOLES[Math.floor(azar() * 4)] })
  }
  return { EDIFICIOS: edificios, ARBOLES: arboles }
})()

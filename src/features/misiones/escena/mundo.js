import { CatmullRomCurve3, Vector3 } from 'three'
import { CAMINO, ZONAS } from '../zonas'

/**
 * Trazado del mundo: isla, camino naranja, río, avenidas y lotes.
 * Todo se calcula una sola vez al cargar el módulo.
 */

export const RADIO_ISLA = 30

/** Dónde está DIKEO ahora (la cámara lo sigue en modo exploración). */
export const posDikeo = new Vector3()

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

// ----------------------------------------------------------------------
// Exploración libre: dónde puede caminar DIKEO
// ----------------------------------------------------------------------

/** Medio ancho y medio fondo de cada edificio de zona (o radio si es redondo). */
const HUELLAS = {
  justicia: { hx: 3.1, hz: 2.5 },
  denuncias: { hx: 2.4, hz: 1.9 },
  prevencion: { hx: 2.4, hz: 1.9 },
  paz: { r: 1.75 }, // solo el kiosco: la plaza se puede recorrer
  educacion: { hx: 3.3, hz: 1.7 },
}

const caja = (x, z, hx, hz, rot) => ({ x, z, hx, hz, c: Math.cos(rot), s: Math.sin(rot) })

export const COLISIONES = {
  cajas: [
    ...ZONAS.filter((z) => HUELLAS[z.id].hx).map((z) =>
      caja(z.pos[0], z.pos[1], HUELLAS[z.id].hx, HUELLAS[z.id].hz, ROT_ZONAS[ZONAS.indexOf(z)]),
    ),
    ...EDIFICIOS.map((e) => caja(e.x, e.z, e.ancho / 2 + 0.1, e.fondo / 2 + 0.1, e.rot)),
  ],
  circulos: [
    ...ZONAS.filter((z) => HUELLAS[z.id].r).map((z) => ({ x: z.pos[0], z: z.pos[1], r: HUELLAS[z.id].r })),
    ...ARBOLES.map((a) => ({ x: a.x, z: a.z, r: 0.35 * a.s })),
  ],
}

const PLAZA = ZONAS.find((z) => z.id === 'paz')
const AV_VERTICAL = AVENIDAS.find((a) => a.eje === 'x')

/** Coordenadas locales respecto al puente del camino (lx: a lo ancho, lz: a lo largo). */
function enPuenteCamino(x, z, margenLargo = 0) {
  if (!CRUCE_PUENTE) return false
  const dx = x - CRUCE_PUENTE.x
  const dz = z - CRUCE_PUENTE.z
  const c = Math.cos(CRUCE_PUENTE.rot)
  const s = Math.sin(CRUCE_PUENTE.rot)
  const lx = dx * c - dz * s
  const lz = dx * s + dz * c
  return Math.abs(lx) < 1.05 && Math.abs(lz) < (RIO.ancho + 2.2) / 2 + margenLargo
}
const enPuenteAvenida = (x, z) =>
  AV_VERTICAL && Math.abs(x - AV_VERTICAL.valor) < AV_VERTICAL.ancho / 2 + 0.1 && Math.abs(z - RIO.z) < (RIO.ancho + 1) / 2

/**
 * Autos en movimiento: Vida.jsx los actualiza cada cuadro ({ x, z, c, s } =
 * centro y giro). Sirven para que DIKEO no los atraviese.
 */
export const autosVivos = []
const AUTO = { hx: 0.4, hz: 0.7 } // medio ancho y medio largo de la carrocería

/** ¿Choca DIKEO (radio r) con algún auto en (x, z)? */
export function chocaConAuto(x, z, r = 0.45) {
  for (const k of autosVivos) {
    const dx = x - k.x
    const dz = z - k.z
    if (Math.abs(dx * k.c - dz * k.s) < AUTO.hx + r && Math.abs(dx * k.s + dz * k.c) < AUTO.hz + r) return true
  }
  return false
}

/** ¿DIKEO (radio r) cabe en (x, z)? */
export function puedePisar(x, z, r = 0.45) {
  if (chocaConAuto(x, z, r)) return false
  if (Math.hypot(x, z) > RADIO_ISLA - 1.1) return false
  if (Math.abs(z - RIO.z) < RIO.ancho / 2 && !enPuenteCamino(x, z) && !enPuenteAvenida(x, z)) return false
  for (const k of COLISIONES.cajas) {
    const dx = x - k.x
    const dz = z - k.z
    if (Math.abs(dx * k.c - dz * k.s) < k.hx + r && Math.abs(dx * k.s + dz * k.c) < k.hz + r) return false
  }
  for (const o of COLISIONES.circulos) {
    if ((x - o.x) ** 2 + (z - o.z) ** 2 < (o.r + r) ** 2) return false
  }
  return true
}

/** Altura del suelo: sube en los puentes y en la plaza. */
export function alturaSuelo(x, z) {
  if (enPuenteCamino(x, z, 1.8)) return alturaCamino(z)
  if (enPuenteAvenida(x, z)) return 0.22
  if (PLAZA && Math.hypot(x - PLAZA.pos[0], z - PLAZA.pos[1]) < 3.75) return 0.25
  return 0.06
}

import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

/**
 * Texturas dibujadas con canvas (sin descargar imágenes). Son "de detalle":
 * casi blancas con manchas suaves, así se multiplican con el color de cada
 * material (pasto, parque, asfalto, camino) sin cambiar la paleta.
 * Cada una se crea una sola vez y se reutiliza.
 */

const cache = new Map()

// Números repetibles: la textura siempre sale igual
function azarCon(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function crear(nombre, lado, dibujar) {
  if (cache.has(nombre)) return cache.get(nombre)
  const canvas = document.createElement('canvas')
  canvas.width = lado
  canvas.height = lado
  const ctx = canvas.getContext('2d')
  dibujar(ctx, lado)
  const tex = new CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  cache.set(nombre, tex)
  return tex
}

/** Dibuja una figura y sus copias en los bordes para que la textura se repita sin costuras. */
function enMosaico(lado, x, y, r, pintar) {
  for (const dx of [-lado, 0, lado]) {
    for (const dy of [-lado, 0, lado]) {
      if (x + dx + r < 0 || x + dx - r > lado || y + dy + r < 0 || y + dy - r > lado) continue
      pintar(x + dx, y + dy)
    }
  }
}

/** Pasto: manchas claras y oscuras + pequeñas briznas. */
export function texturaPasto() {
  return crear('pasto', 256, (ctx, lado) => {
    const azar = azarCon(11)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, lado, lado)
    // Manchas grandes y suaves
    for (let i = 0; i < 26; i++) {
      const x = azar() * lado
      const y = azar() * lado
      const r = 18 + azar() * 34
      const oscuro = azar() < 0.55
      enMosaico(lado, x, y, r, (px, py) => {
        const g = ctx.createRadialGradient(px, py, 0, px, py, r)
        g.addColorStop(0, oscuro ? 'rgba(70,110,40,0.10)' : 'rgba(255,255,220,0.22)')
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.fillRect(px - r, py - r, r * 2, r * 2)
      })
    }
    // Briznas
    ctx.lineCap = 'round'
    for (let i = 0; i < 520; i++) {
      const x = azar() * lado
      const y = azar() * lado
      const largo = 2 + azar() * 4
      const a = -Math.PI / 2 + (azar() - 0.5) * 0.9
      ctx.strokeStyle = azar() < 0.6 ? 'rgba(60,110,35,0.22)' : 'rgba(255,255,230,0.35)'
      ctx.lineWidth = 1 + azar()
      enMosaico(lado, x, y, largo, (px, py) => {
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(px + Math.cos(a) * largo, py + Math.sin(a) * largo)
        ctx.stroke()
      })
    }
  })
}

/** Asfalto: grano fino. */
export function texturaAsfalto() {
  return crear('asfalto', 128, (ctx, lado) => {
    const azar = azarCon(23)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, lado, lado)
    for (let i = 0; i < 1400; i++) {
      const v = azar()
      ctx.fillStyle = v < 0.5 ? `rgba(40,45,60,${0.06 + azar() * 0.1})` : `rgba(255,255,255,${0.2 + azar() * 0.3})`
      ctx.fillRect(azar() * lado, azar() * lado, 1 + azar() * 1.5, 1 + azar() * 1.5)
    }
  })
}

/** Adoquines para el camino: juntas suaves en hileras alternadas. */
export function texturaAdoquin() {
  return crear('adoquin', 256, (ctx, lado) => {
    const azar = azarCon(5)
    // Juntas (fondo) y encima las piedras
    ctx.fillStyle = '#ddd0c2'
    ctx.fillRect(0, 0, lado, lado)
    const filas = 4
    const alto = lado / filas
    const ancho = lado / 2
    for (let f = 0; f < filas; f++) {
      const desfase = f % 2 ? ancho / 2 : 0
      for (let c = -1; c < 3; c++) {
        const x = c * ancho + desfase
        const y = f * alto
        // Cada piedra con un tono apenas distinto
        const tono = 235 + Math.floor(azar() * 20)
        ctx.fillStyle = `rgb(${tono},${tono - 4},${tono - 10})`
        ctx.beginPath()
        ctx.roundRect(x + 4, y + 4, ancho - 8, alto - 8, 10)
        ctx.fill()
      }
    }
  })
}

// ==========================================================
//  mapa.js  -  El pueblo "Villa Dignidad" (port de mapa.py)
// ----------------------------------------------------------
//  Cada letra = un cuadrito de 16 x 16 pixeles:
//     #  árbol (no se puede pasar)     .  pasto
//     ,  pasto con flores              -  banqueta
//     =  calle                         _  piso de plaza
//     ~  agua de la fuente (no pasa)   p  estacionamiento
// ==========================================================

export const TILE = 16

export const MAPA = [
  '########################################',
  '#.......#.........-==-..#...........#..#',
  '#..,..........#.#.-==-....,............#',
  '#.................-==-.................#',
  '#.................-==-.................#',
  '##................-==-.................#',
  '#.................-==-.................#',
  '#.................-==-.................#',
  '#.................-==-.................#',
  '#.._________......-==-.................#',
  '#.._________......-==-.................#',
  '#,................-==-.,...............#',
  '#--------------------------------------#',
  '#======================================#',
  '#======================================#',
  '#--------------------------------------#',
  '#..#.....,......#.-==-.....#.....,.....#',
  '#.._____________..-==-.................#',
  '#.._____________..-==-....,............#',
  '#.._____________..-==-.................#',
  '#.._____~~~_____..-==-.................#',
  '#.._____~~~_____..-==-.................#',
  '#.._____~~~_____..-==-.ppppppppppppppp.#',
  '#.._____________..-==-.ppppppppppppppp.#',
  '#.._____________..-==-.ppppppppppppppp.#',
  '#.._____________..-==-.ppppppppppppppp.#',
  '#.#....,....#....#-==-..#......#.....#.#',
  '########################################',
]

export const COLUMNAS = MAPA[0].length
export const FILAS = MAPA.length
export const ANCHO_MUNDO = COLUMNAS * TILE
export const ALTO_MUNDO = FILAS * TILE

const SOLIDOS = '#~'

export const EDIFICIOS = [
  { nombre: 'Secundaria', x: 3, y: 3, w: 9, h: 6, pared: [235, 225, 190], techo: [70, 130, 200] },
  { nombre: 'Tienda', x: 13, y: 7, w: 4, h: 4, pared: [250, 210, 120], techo: [210, 70, 60] },
  { nombre: 'Policía', x: 23, y: 4, w: 7, h: 6, pared: [200, 205, 220], techo: [40, 60, 120] },
  { nombre: 'Clínica', x: 31, y: 3, w: 7, h: 6, pared: [245, 245, 245], techo: [60, 170, 120] },
  { nombre: 'Kiosko', x: 4, y: 17, w: 3, h: 3, pared: [240, 235, 220], techo: [200, 60, 70] },
  { nombre: 'Plaza Comercial', x: 29, y: 17, w: 9, h: 5, pared: [220, 200, 230], techo: [120, 80, 160] },
]

const VERDE = [106, 190, 70]
const VERDE_OSCURO = [86, 165, 55]
const CALLE = [85, 88, 98]
const BANQUETA = [195, 190, 178]
const PLAZA = [215, 180, 130]
const AGUA = [60, 150, 225]
const ESTAC = [70, 72, 82]

const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`

export function letraEn(col, fila) {
  if (fila >= 0 && fila < FILAS && col >= 0 && col < COLUMNAS) return MAPA[fila][col]
  return '#'
}

const rectEdificio = (e) => [e.x * TILE, e.y * TILE, e.w * TILE, e.h * TILE]
export const chocan = ([ax, ay, aw, ah], [bx, by, bw, bh]) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by

/** ¿El rectángulo (los pies del jugador) choca con algo sólido? */
export function hayChoque(r) {
  const [x, y, w, h] = r
  for (let fila = Math.floor(y / TILE); fila <= Math.floor((y + h) / TILE); fila++) {
    for (let col = Math.floor(x / TILE); col <= Math.floor((x + w) / TILE); col++) {
      if (SOLIDOS.includes(letraEn(col, fila)) && chocan(r, [col * TILE, fila * TILE, TILE, TILE])) return true
    }
  }
  return EDIFICIOS.some((e) => chocan(r, rectEdificio(e)))
}

// Mismo pasto siempre (semilla fija)
function azarCon(semilla) {
  let a = semilla
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const entero = (azar, a, b) => a + Math.floor(azar() * (b - a + 1))

function circulo(ctx, color, cx, cy, r) {
  ctx.fillStyle = css(color)
  // círculo "pixelado" como pygame.draw.circle
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy))
    ctx.fillRect(cx - dx, cy + dy, dx * 2 + 1, 1)
  }
}

function dibujarCuadro(ctx, letra, x, y, azar) {
  if ('.,#'.includes(letra)) {
    ctx.fillStyle = css(VERDE)
    ctx.fillRect(x, y, TILE, TILE)
    ctx.fillStyle = css(VERDE_OSCURO)
    for (let i = 0; i < 3; i++) ctx.fillRect(x + entero(azar, 1, 14), y + entero(azar, 1, 14), 1, 1)
    if (letra === ',') {
      for (const c of [
        [250, 90, 90],
        [255, 230, 80],
        [255, 255, 255],
      ]) {
        ctx.fillStyle = css(c)
        ctx.fillRect(x + entero(azar, 2, 13), y + entero(azar, 2, 13), 2, 2)
      }
    }
    if (letra === '#') {
      ctx.fillStyle = css([110, 70, 40])
      ctx.fillRect(x + 6, y + 9, 4, 7)
      circulo(ctx, [40, 120, 50], x + 8, y + 7, 7)
      circulo(ctx, [60, 150, 60], x + 6, y + 5, 3)
    }
  } else if (letra === '=') {
    ctx.fillStyle = css(CALLE)
    ctx.fillRect(x, y, TILE, TILE)
  } else if (letra === '-') {
    ctx.fillStyle = css(BANQUETA)
    ctx.fillRect(x, y, TILE, TILE)
    ctx.strokeStyle = css([170, 165, 155])
    ctx.lineWidth = 1
    ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1)
  } else if (letra === '_') {
    ctx.fillStyle = css(PLAZA)
    ctx.fillRect(x, y, TILE, TILE)
    ctx.fillStyle = css([195, 160, 115])
    ctx.fillRect(x, y, 8, 8)
    ctx.fillRect(x + 8, y + 8, 8, 8)
  } else if (letra === '~') {
    ctx.fillStyle = css(AGUA)
    ctx.fillRect(x, y, TILE, TILE)
  } else if (letra === 'p') {
    ctx.fillStyle = css(ESTAC)
    ctx.fillRect(x, y, TILE, TILE)
    if ((x / TILE) % 2 === 0) {
      ctx.fillStyle = css([230, 230, 230])
      ctx.fillRect(x, y + 2, 1, 12)
    }
  }
}

function dibujarLineasCalle(ctx) {
  ctx.fillStyle = css([240, 200, 60])
  for (let col = 0; col < COLUMNAS; col++) {
    if (MAPA[13][col] === '=' && col !== 19 && col !== 20 && col % 2 === 0) ctx.fillRect(col * TILE + 2, 14 * TILE - 1, 10, 2)
  }
  for (let fila = 0; fila < FILAS; fila++) {
    if (MAPA[fila][19] === '=' && fila !== 13 && fila !== 14 && fila % 2 === 0) ctx.fillRect(20 * TILE - 1, fila * TILE + 2, 2, 10)
  }
}

function dibujarEdificio(ctx, e) {
  const [x, y, w, h] = rectEdificio(e)
  const altoTecho = TILE + 6
  ctx.fillStyle = css(e.pared)
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = css(e.techo)
  ctx.fillRect(x, y, w, altoTecho)
  // rayitas del techo (tejas)
  ctx.fillStyle = css(e.techo.map((c) => Math.max(0, c - 35)))
  for (let xx = x; xx < x + w; xx += 4) ctx.fillRect(xx, y, 1, altoTecho)
  // ventanas
  for (let xx = x + 6; xx < x + w - 10; xx += 18) {
    ctx.fillStyle = css([60, 60, 70])
    ctx.fillRect(xx, y + altoTecho + 6, 9, 8)
    ctx.fillStyle = css([120, 190, 230])
    ctx.fillRect(xx + 1, y + altoTecho + 7, 7, 6)
  }
  // puerta
  const cx = x + w / 2
  ctx.fillStyle = css([110, 70, 45])
  ctx.fillRect(cx - 6, y + h - 14, 12, 14)
  ctx.fillStyle = css([240, 200, 80])
  ctx.fillRect(cx + 3, y + h - 7, 2, 2)
  // contorno
  ctx.strokeStyle = css([50, 45, 55])
  ctx.lineWidth = 1
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
}

/** Dibuja TODO el pueblo una sola vez en una imagen grande. */
export function crearFondo() {
  const c = document.createElement('canvas')
  c.width = ANCHO_MUNDO
  c.height = ALTO_MUNDO
  const ctx = c.getContext('2d')
  const azar = azarCon(7)
  for (let fila = 0; fila < FILAS; fila++) {
    for (let col = 0; col < COLUMNAS; col++) dibujarCuadro(ctx, MAPA[fila][col], col * TILE, fila * TILE, azar)
  }
  dibujarLineasCalle(ctx)
  EDIFICIOS.forEach((e) => dibujarEdificio(ctx, e))
  return c
}

const CUADROS_AGUA = []
for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLUMNAS; c++) if (MAPA[f][c] === '~') CUADROS_AGUA.push([c, f])

/** Brillitos que se mueven en la fuente. */
export function dibujarAguaAnimada(ctx, camX, camY, tiempo) {
  const desfase = Math.floor(tiempo * 6) % 8
  ctx.fillStyle = css([170, 220, 255])
  for (const [col, fila] of CUADROS_AGUA) {
    const x = col * TILE - camX
    const y = fila * TILE - camY
    ctx.fillRect(x + desfase, y + 4, 5, 1)
    ctx.fillRect(x + 11 - desfase, y + 11, 5, 1)
  }
}

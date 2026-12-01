// ==========================================================
//  dibujo.js  -  Estilo caricatura (port de dibujo.py)
//  Textos con borde, figuras redondeadas, niños, bandera y Civi.
//  Todo se dibuja con figuras del canvas (sin imágenes).
// ==========================================================

export const ANCHO = 960
export const ALTO = 540
export const OSCURO = [35, 30, 50]
export const BLANCO = [255, 255, 255]
export const AMARILLO = [255, 214, 60]
export const VERDE = [60, 190, 100]
export const ROJO = [235, 70, 80]
export const AZUL = [70, 140, 235]
export const MORADO = [130, 80, 200]
export const NARANJA = [255, 150, 50]
export const CREMA = [255, 250, 235]
export const VERDE_BANDERA = [0, 120, 75]
export const ROJO_BANDERA = [206, 17, 38]

export const PIELES = [
  [250, 210, 175],
  [225, 170, 125],
  [180, 120, 80],
  [140, 90, 60],
]
export const PELOS = [
  [40, 30, 25],
  [90, 55, 30],
  [200, 150, 60],
  [20, 20, 20],
]
export const ROPAS = [AZUL, ROJO, VERDE, MORADO, NARANJA, [240, 120, 180]]

export const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`
export const masClaro = (c, k = 40) => c.map((v) => Math.min(255, v + k))

// ---------------- TEXTO ----------------
// pygame.font.Font(None, tam) = FreeSans Bold a 0.6875 del tamaño
export const fuente = (tam) => `bold ${Math.round(tam * 0.6875)}px "Liberation Sans", Arial, Helvetica, sans-serif`

export function medir(ctx, txt, tam) {
  ctx.font = fuente(tam)
  return ctx.measureText(txt).width
}

/** Texto con borde oscuro (estilo caricatura). */
export function texto(ctx, txt, tam, color, x, y, centro = true, borde = 3, escala = 1) {
  ctx.save()
  ctx.font = fuente(tam)
  ctx.textAlign = centro ? 'center' : 'left'
  ctx.textBaseline = centro ? 'middle' : 'top'
  ctx.translate(x, y + (centro ? 1 : 0))
  if (escala !== 1) ctx.scale(escala, escala)
  if (borde) {
    ctx.fillStyle = css(OSCURO)
    for (const dx of [-borde, 0, borde]) for (const dy of [-borde, 0, borde]) ctx.fillText(txt, dx, dy)
  }
  ctx.fillStyle = css(color)
  ctx.fillText(txt, 0, 0)
  ctx.restore()
}

export function lineas(ctx, txt, tam, anchoMax) {
  ctx.font = fuente(tam)
  const res = []
  let actual = ''
  for (const p of txt.split(' ')) {
    const prueba = actual ? `${actual} ${p}` : p
    if (ctx.measureText(prueba).width <= anchoMax) actual = prueba
    else {
      if (actual) res.push(actual)
      actual = p
    }
  }
  if (actual) res.push(actual)
  return res
}

/** Párrafo con saltos de línea; (x, y) = arriba al centro. */
export function parrafo(ctx, txt, tam, color, x, y, anchoMax, centro = true, borde = 0) {
  const alto = Math.floor(tam * 0.9)
  for (const l of lineas(ctx, txt, tam, anchoMax)) {
    if (centro) texto(ctx, l, tam, color, x, y + Math.floor(alto / 2), true, borde)
    else texto(ctx, l, tam, color, x, y, false, borde)
    y += alto
  }
  return y
}

// ---------------- FIGURAS BÁSICAS ----------------
function rectRedondo(ctx, x, y, w, h, r) {
  ctx.beginPath()
  const rr = Math.max(0, Math.min(r, w / 2, h / 2))
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, rr)
  else ctx.rect(x, y, w, h)
}

export function rect(ctx, color, [x, y, w, h], radio = 0) {
  ctx.fillStyle = css(color)
  rectRedondo(ctx, x, y, w, h, radio)
  ctx.fill()
}

export function caja(ctx, [x, y, w, h], color, borde = OSCURO, grosor = 4, radio = 18) {
  if (grosor) rect(ctx, borde, [x - grosor, y - grosor, w + grosor * 2, h + grosor * 2], radio + grosor)
  rect(ctx, color, [x, y, w, h], radio)
}

export function disco(ctx, color, [x, y], r) {
  ctx.fillStyle = css(color)
  ctx.beginPath()
  ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2)
  ctx.fill()
}

export function circulo(ctx, color, centro, r, grosor = 4) {
  disco(ctx, OSCURO, centro, r + grosor)
  disco(ctx, color, centro, r)
}

export function poligono(ctx, color, puntos, grosor = 0) {
  ctx.beginPath()
  puntos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  if (grosor) {
    ctx.lineWidth = grosor
    ctx.lineJoin = 'round'
    ctx.strokeStyle = css(color)
    ctx.stroke()
  } else {
    ctx.fillStyle = css(color)
    ctx.fill()
  }
}

export function linea(ctx, color, [x1, y1], [x2, y2], ancho = 1) {
  ctx.strokeStyle = css(color)
  ctx.lineWidth = ancho
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

export function polilinea(ctx, color, puntos, ancho) {
  ctx.strokeStyle = css(color)
  ctx.lineWidth = ancho
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  puntos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.stroke()
}

export function elipse(ctx, color, [x, y, w, h]) {
  ctx.fillStyle = css(color)
  ctx.beginPath()
  ctx.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2)
  ctx.fill()
}

/** Arco como pygame.draw.arc (ángulos de pygame: contrarreloj con y hacia arriba). */
export function arco(ctx, color, [x, y, w, h], inicio, fin, ancho) {
  ctx.strokeStyle = css(color)
  ctx.lineWidth = ancho
  ctx.lineCap = 'butt'
  ctx.beginPath()
  ctx.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, -fin, -inicio)
  ctx.stroke()
}

export function estrella(ctx, color, centro, r, giro = 0, borde = true) {
  const puntos = []
  for (let i = 0; i < 10; i++) {
    const ang = giro + (i * Math.PI) / 5 - Math.PI / 2
    const rr = i % 2 === 0 ? r : r * 0.45
    puntos.push([centro[0] + Math.cos(ang) * rr, centro[1] + Math.sin(ang) * rr])
  }
  if (borde) {
    poligono(ctx, OSCURO, puntos)
    poligono(
      ctx,
      color,
      puntos.map(([px, py]) => [centro[0] + (px - centro[0]) * 0.78, centro[1] + (py - centro[1]) * 0.78]),
    )
  } else poligono(ctx, color, puntos)
}

export function corazon(ctx, x, y, s, color = ROJO) {
  const m = Math.floor(s / 2)
  disco(ctx, OSCURO, [x - m, y], m + 3)
  disco(ctx, OSCURO, [x + m, y], m + 3)
  poligono(ctx, OSCURO, [
    [x - s - 3, y + 2],
    [x + s + 3, y + 2],
    [x, y + s + 5],
  ])
  disco(ctx, color, [x - m, y], m)
  disco(ctx, color, [x + m, y], m)
  poligono(ctx, color, [
    [x - s, y + 1],
    [x + s, y + 1],
    [x, y + s],
  ])
}

/** Fondo de rayos girando (estilo tele de caricaturas). */
export function rayos(ctx, colorA, colorB, tiempo, centro = [ANCHO / 2, ALTO / 2], n = 14) {
  ctx.fillStyle = css(colorA)
  ctx.fillRect(0, 0, ANCHO, ALTO)
  const largo = 1200
  for (let i = 0; i < n; i++) {
    const a1 = tiempo * 0.4 + (i * 2 * Math.PI) / n
    const a2 = a1 + Math.PI / n
    poligono(ctx, colorB, [centro, [centro[0] + Math.cos(a1) * largo, centro[1] + Math.sin(a1) * largo], [centro[0] + Math.cos(a2) * largo, centro[1] + Math.sin(a2) * largo]])
  }
}

export const fondo = (ctx, color) => {
  ctx.fillStyle = css(color)
  ctx.fillRect(0, 0, ANCHO, ALTO)
}

// ---------------- PERSONAJES ----------------
/** Niño caricatura. (x, y) = punto entre los pies.
 *  Poses: firmes, saludo_civil, militar, mano_arriba, encorvado, celebra. */
export function nino(ctx, x, y, pose = 'firmes', escala = 1, ropa = AZUL, piel = PIELES[1], pelo = PELOS[0], cara = 'feliz') {
  const s = escala
  const w = Math.max(2, Math.floor(11 * s))
  const inclina = pose === 'encorvado' ? 22 * s : 0
  const baja = pose === 'encorvado' ? 26 * s : 0

  for (const lado of [-1, 1]) {
    const px = x + lado * 9 * s
    linea(ctx, OSCURO, [px, y - 45 * s], [px, y - 6 * s], w + 6)
    linea(ctx, [60, 60, 90], [px, y - 45 * s], [px, y - 6 * s], w)
    elipse(ctx, OSCURO, [px - 12 * s, y - 12 * s, 24 * s, 13 * s])
  }

  const tw = 52 * s
  const th = 62 * s
  const tx = x + inclina * 0.5 - tw / 2
  const ty = y - 40 * s + baja * 0.3 - th
  caja(ctx, [tx, ty, tw, th], ropa, OSCURO, 3, Math.floor(14 * s))

  const hombroDer = [tx + 6 * s, ty + 10 * s]
  const hombroIzq = [tx + tw - 6 * s, ty + 10 * s]
  const cabeza = [Math.floor(x + inclina), Math.floor(ty - 26 * s + baja * 0.4)]

  const brazo = (hombro, codo, mano, manoPlana = false) => {
    polilinea(ctx, OSCURO, [hombro, codo, mano], w + 6)
    polilinea(ctx, ropa, [hombro, codo, mano], w)
    if (manoPlana) {
      const rw = 26 * s
      const rh = 10 * s
      caja(ctx, [mano[0] - rw / 2, mano[1] - rh / 2, rw, rh], piel, OSCURO, 2, Math.floor(5 * s))
    } else circulo(ctx, piel, mano, Math.floor(7 * s), 2)
  }

  const [hx, hy] = hombroDer
  const [ix, iy] = hombroIzq
  const brazoIzqNormal = () => brazo(hombroIzq, [ix + 8 * s, iy + 24 * s], [ix + 6 * s, iy + 48 * s])
  if (pose === 'saludo_civil') {
    brazo(hombroDer, [hx - 8 * s, hy + 28 * s], [x + 4 * s, hy + 16 * s], true)
    brazoIzqNormal()
  } else if (pose === 'militar') {
    brazo(hombroDer, [hx - 26 * s, hy - 6 * s], [cabeza[0] - 18 * s, cabeza[1] - 12 * s])
    brazoIzqNormal()
  } else if (pose === 'mano_arriba') {
    brazo(hombroDer, [hx - 14 * s, hy - 30 * s], [hx - 16 * s, hy - 62 * s])
    brazoIzqNormal()
  } else if (pose === 'celebra') {
    brazo(hombroDer, [hx - 20 * s, hy - 20 * s], [hx - 30 * s, hy - 50 * s])
    brazo(hombroIzq, [ix + 20 * s, iy - 20 * s], [ix + 30 * s, iy - 50 * s])
  } else if (pose === 'encorvado') {
    brazo(hombroDer, [hx - 4 * s, hy + 26 * s], [hx + 2 * s, hy + 54 * s])
    brazo(hombroIzq, [ix + 4 * s, iy + 26 * s], [ix + 8 * s, iy + 54 * s])
  } else {
    brazo(hombroDer, [hx - 8 * s, hy + 24 * s], [hx - 6 * s, hy + 48 * s])
    brazoIzqNormal()
  }

  const r = Math.floor(27 * s)
  circulo(ctx, piel, cabeza, r, 3)
  elipse(ctx, pelo, [cabeza[0] - r, cabeza[1] - r - 2 * s, 2 * r, r * 1.05])
  const [cx, cy] = cabeza
  const g = Math.max(2, Math.floor(3 * s))
  if (cara === 'dormido' || pose === 'encorvado') {
    for (const lado of [-1, 1]) linea(ctx, OSCURO, [cx + lado * 10 * s - 5 * s, cy + 4 * s], [cx + lado * 10 * s + 5 * s, cy + 4 * s], g)
    linea(ctx, OSCURO, [cx - 6 * s, cy + 15 * s], [cx + 6 * s, cy + 15 * s], g)
  } else {
    for (const lado of [-1, 1]) disco(ctx, OSCURO, [cx + lado * 10 * s, cy + 3 * s], Math.max(2, Math.floor(4 * s)))
    const boca = [cx - 9 * s, cy + 6 * s, 18 * s, 12 * s]
    if (cara === 'triste') {
      boca[1] += 8 * s
      arco(ctx, OSCURO, boca, 0.2, Math.PI - 0.2, g)
    } else arco(ctx, OSCURO, boca, Math.PI + 0.2, 2 * Math.PI - 0.2, g)
  }
}

/** Civi, la mascota: una estrellita con paliacate tricolor. */
export function civi(ctx, x, y, tiempo, animo = 'feliz', escala = 1) {
  const s = escala
  const brinco = animo === 'feliz' ? Math.abs(Math.sin(tiempo * 5)) * 14 * s : 0
  const cy = y - brinco
  estrella(ctx, AMARILLO, [x, cy], Math.floor(62 * s), Math.sin(tiempo * 2) * 0.08)
  ;[VERDE_BANDERA, BLANCO, ROJO_BANDERA].forEach((c, i) => {
    ctx.fillStyle = css(c)
    ctx.fillRect(x - 24 * s + i * 16 * s, cy + 16 * s, 16 * s, 8 * s)
  })
  ctx.strokeStyle = css(OSCURO)
  ctx.lineWidth = 2
  ctx.strokeRect(x - 24 * s, cy + 16 * s, 48 * s, 8 * s)
  for (const lado of [-1, 1]) {
    const ox = x + lado * 11 * s
    if (animo === 'triste') {
      linea(ctx, OSCURO, [ox - 5 * s, cy - 6 * s], [ox + 5 * s, cy - 2 * s], 3)
      disco(ctx, AZUL, [ox, cy + 6 * s + ((tiempo * 40) % 14)], Math.floor(3 * s))
    } else {
      disco(ctx, OSCURO, [ox, cy - 4 * s], Math.floor(5 * s))
      disco(ctx, BLANCO, [ox - 2, cy - 6 * s], Math.max(1, Math.floor(2 * s)))
    }
  }
  const boca = [x - 10 * s, cy + 2 * s, 20 * s, 10 * s]
  if (animo === 'triste') {
    boca[1] += 6 * s
    arco(ctx, OSCURO, boca, 0.2, Math.PI - 0.2, 3)
  } else arco(ctx, OSCURO, boca, Math.PI + 0.2, 2 * Math.PI - 0.2, 3)
}

// ---------------- OBJETOS ----------------
/** Bandera de México ondeando. franjas = cuántas franjas ya están puestas. */
export function bandera(ctx, [rx, ry, rw, rh], franjas = 3, escudo = true, tiempo = 0, asta = true, largoAsta = 160) {
  if (asta) {
    ctx.fillStyle = css(OSCURO)
    ctx.fillRect(rx - 14, ry - 12, 10, rh + largoAsta)
    ctx.fillStyle = css([200, 170, 90])
    ctx.fillRect(rx - 12, ry - 10, 6, rh + largoAsta - 4)
    circulo(ctx, AMARILLO, [rx - 9, ry - 16], 8, 3)
  }
  const colores = [VERDE_BANDERA, BLANCO, ROJO_BANDERA]
  const w = rw / 3
  for (let i = 0; i < 3; i++) {
    const x0 = rx + i * w
    const x1 = rx + (i + 1) * w
    const o0 = Math.sin(tiempo * 4 + i) * 6
    const o1 = Math.sin(tiempo * 4 + i + 1) * 6
    const puntos = [
      [x0, ry + o0],
      [x1, ry + o1],
      [x1, ry + rh + o1],
      [x0, ry + rh + o0],
    ]
    poligono(ctx, i < franjas ? colores[i] : [225, 225, 230], puntos)
    poligono(ctx, OSCURO, puntos, 4)
  }
  if (escudo && franjas >= 3) escudoNacional(ctx, [rx + rw / 2, ry + rh / 2 + Math.sin(tiempo * 4 + 1.5) * 6], Math.floor(rh * 0.22))
}

/** Escudo simplificado: águila sobre nopal y hojas. */
export function escudoNacional(ctx, [x, y], r) {
  arco(ctx, [40, 140, 70], [x - r, y - r * 0.6, 2 * r, 1.6 * r], Math.PI * 1.05, Math.PI * 1.95, Math.max(2, Math.floor(r / 5)))
  elipse(ctx, [60, 150, 80], [x - r * 0.35, y + r * 0.15, r * 0.7, r * 0.45])
  elipse(ctx, [120, 80, 40], [x - r * 0.4, y - r * 0.55, r * 0.8, r * 0.8])
  disco(ctx, [120, 80, 40], [x + r * 0.25, y - r * 0.6], Math.max(2, Math.floor(r / 5)))
  linea(ctx, [90, 160, 60], [x - r * 0.5, y + r * 0.1], [x + r * 0.5, y - r * 0.1], Math.max(2, Math.floor(r / 8)))
}

export function urna(ctx, x, y) {
  caja(ctx, [x - 85, y, 170, 150], [200, 225, 245], OSCURO, 4, 10)
  rect(ctx, OSCURO, [x - 45, y - 4, 90, 12], 4)
  texto(ctx, 'INE', 40, MORADO, x, y + 85, true, 0)
}

export function papeleta(ctx, x, y) {
  const r = [x - 35, y - 23, 70, 46]
  caja(ctx, r, BLANCO, OSCURO, 3, 6)
  linea(ctx, OSCURO, [r[0] + 10, r[1] + 14], [r[0] + r[2] - 22, r[1] + 14], 3)
  linea(ctx, OSCURO, [r[0] + 10, r[1] + 26], [r[0] + r[2] - 30, r[1] + 26], 3)
  linea(ctx, ROJO, [r[0] + r[2] - 18, r[1] + 22], [r[0] + r[2] - 10, r[1] + 34], 4)
  linea(ctx, ROJO, [r[0] + r[2] - 10, r[1] + 22], [r[0] + r[2] - 18, r[1] + 34], 4)
}

export function arbol(ctx, x, y, s = 1) {
  ctx.fillStyle = css(OSCURO)
  ctx.fillRect(x - 10 * s, y - 60 * s, 20 * s, 62 * s)
  ctx.fillStyle = css([130, 85, 50])
  ctx.fillRect(x - 7 * s, y - 58 * s, 14 * s, 58 * s)
  for (const [dx, dy, r] of [
    [-25, -80, 34],
    [25, -80, 34],
    [0, -110, 40],
  ])
    circulo(ctx, [60, 170, 80], [x + dx * s, y + dy * s], Math.floor(r * s), 3)
}

export function basura(ctx, tipo, x, y) {
  if (tipo === 0) {
    caja(ctx, [x - 13, y - 20, 26, 40], ROJO, OSCURO, 3, 5)
    linea(ctx, BLANCO, [x - 7, y], [x + 7, y], 4)
  } else if (tipo === 1) {
    caja(ctx, [x - 12, y + 4 - 23, 24, 46], [120, 200, 230], OSCURO, 3, 8)
    caja(ctx, [x - 6, y - 28, 12, 12], [40, 120, 200], OSCURO, 2, 3)
  } else if (tipo === 2) {
    circulo(ctx, [235, 235, 225], [x, y], 18, 3)
    linea(ctx, [170, 170, 160], [x - 8, y - 4], [x + 6, y + 6], 3)
  } else {
    const puntos = [
      [x - 24, y - 10],
      [x + 20, y - 16],
      [x + 26, y + 10],
      [x - 18, y + 14],
    ]
    poligono(ctx, OSCURO, puntos)
    poligono(
      ctx,
      NARANJA,
      puntos.map(([px, py]) => [px * 0.9 + x * 0.1, py * 0.85 + y * 0.15]),
    )
  }
}

export function boteBasura(ctx, x, y) {
  const cy = y - 110
  caja(ctx, [x - 45, cy, 90, 110], VERDE, OSCURO, 4, 12)
  caja(ctx, [x - 52, cy - 16, 104, 20], [40, 150, 80], OSCURO, 4, 8)
  for (const i of [-22, 0, 22]) linea(ctx, [30, 120, 60], [x + i, cy + 22], [x + i, y - 14], 5)
}

export function carro(ctx, x, y, color = AZUL) {
  caja(ctx, [x - 90, y - 50, 180, 50], color, OSCURO, 4, 16)
  caja(ctx, [x - 50, y - 85, 100, 42], masClaro(color, 30), OSCURO, 4, 14)
  rect(ctx, [190, 230, 255], [x - 40, y - 76, 36, 26], 6)
  rect(ctx, [190, 230, 255], [x + 4, y - 76, 36, 26], 6)
  for (const dx of [-52, 52]) {
    circulo(ctx, [50, 50, 60], [x + dx, y], 20, 3)
    disco(ctx, [180, 180, 190], [x + dx, y], 8)
  }
}

// ==========================================================
//  ui.js  -  Textos, cajas y botones (port de ui.py)
// ==========================================================

export const BLANCO = [255, 255, 255]
export const NEGRO = [25, 22, 35]
export const GRIS = [120, 120, 135]
export const AMARILLO = [255, 210, 70]
export const VERDE = [80, 200, 110]
export const ROJO = [230, 80, 80]
export const AZUL = [70, 130, 220]
export const MORADO = [110, 70, 170]
export const CREMA = [255, 248, 230]

export const rgb = (c, a = 1) => (a === 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`)

// pygame.font.Font(None, tam) usa FreeSans Bold escalada a 0.6875 del tamaño pedido
export const fuente = (tam) => `bold ${Math.round(tam * 0.6875)}px "Liberation Sans", Arial, Helvetica, sans-serif`

export function medir(ctx, contenido, tam) {
  ctx.font = fuente(tam)
  return ctx.measureText(contenido).width
}

/** Escribe un texto. Si centro=true, (x, y) es el centro del texto. */
export function texto(ctx, contenido, tam, color, x, y, centro = false, sombra = true) {
  ctx.font = fuente(tam)
  ctx.textAlign = centro ? 'center' : 'left'
  ctx.textBaseline = centro ? 'middle' : 'top'
  const yy = centro ? y + 1 : y + Math.round(tam * 0.06)
  if (sombra) {
    ctx.fillStyle = rgb(NEGRO)
    ctx.fillText(contenido, x + 2, yy + 2)
  }
  ctx.fillStyle = rgb(color)
  ctx.fillText(contenido, x, yy)
}

/** Corta un texto largo en varias líneas que quepan en anchoMax. */
export function partirEnLineas(ctx, contenido, tam, anchoMax) {
  ctx.font = fuente(tam)
  const lineas = []
  let actual = ''
  for (const p of contenido.split(' ')) {
    const prueba = actual === '' ? p : `${actual} ${p}`
    if (ctx.measureText(prueba).width <= anchoMax) actual = prueba
    else {
      if (actual) lineas.push(actual)
      actual = p
    }
  }
  if (actual) lineas.push(actual)
  return lineas
}

/** Párrafo con saltos de línea automáticos. Regresa la 'y' donde terminó. */
export function parrafo(ctx, contenido, tam, color, x, y, anchoMax, centro = false, sombra = false) {
  const altoLinea = Math.floor(tam * 0.85)
  for (const linea of partirEnLineas(ctx, contenido, tam, anchoMax)) {
    if (centro) texto(ctx, linea, tam, color, x + Math.floor(anchoMax / 2), y + Math.floor(altoLinea / 2), true, sombra)
    else texto(ctx, linea, tam, color, x, y, false, sombra)
    y += altoLinea
  }
  return y
}

/** Caja estilo juego retro: borde grueso y esquinas "pixeleadas". */
export function caja(ctx, [x, y, w, h], fondo = CREMA, borde = NEGRO, grosor = 4) {
  ctx.fillStyle = rgb(borde)
  ctx.fillRect(x - grosor, y - grosor, w + grosor * 2, h + grosor * 2)
  ctx.fillStyle = rgb(fondo)
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = rgb(borde)
  for (const [cx, cy] of [
    [x, y],
    [x + w - grosor, y],
    [x, y + h - grosor],
    [x + w - grosor, y + h - grosor],
  ]) {
    ctx.fillRect(cx, cy, grosor, grosor)
  }
}

export const dentro = ([x, y, w, h], [px, py]) => px >= x && px < x + w && py >= y && py < y + h

export class Boton {
  constructor(rect, etiqueta, color = AZUL, tam = 30) {
    this.rect = rect
    this.etiqueta = etiqueta
    this.color = color
    this.tam = tam
  }

  dibujar(ctx, mouse) {
    const encima = mouse && dentro(this.rect, mouse)
    const color = encima ? this.color.map((c) => Math.min(255, c + 30)) : this.color
    caja(ctx, this.rect, color, NEGRO, 3)
    const [x, y, w, h] = this.rect
    const lineas = partirEnLineas(ctx, this.etiqueta, this.tam, w - 20)
    const alto = Math.floor(this.tam * 0.85)
    let yy = y + h / 2 - Math.floor((lineas.length * alto) / 2) + Math.floor(alto / 2)
    for (const l of lineas) {
      texto(ctx, l, this.tam, BLANCO, x + w / 2, yy, true)
      yy += alto
    }
  }

  tocado(pos) {
    return dentro(this.rect, pos)
  }
}

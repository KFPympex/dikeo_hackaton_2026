// ==========================================================
//  sprites.js  -  Convierte las letras en imágenes (port de sprites.py)
// ==========================================================
import {
  CATALOGO,
  COMUNES,
  CONTORNO,
  HEROE_ABAJO,
  HEROE_ARRIBA,
  HEROE_LADO,
  PALETA_HEROE,
  PALETA_PERRO,
  PERRO_1,
  PERRO_2,
  PERRO_SENTADO,
  PERRO_SENTADO_2,
} from './datosSprites'

const cache = new Map()

/** Agrega una orilla de 1 pixel "K" alrededor del dibujo. */
function agregarContorno(cuadricula) {
  const ancho = cuadricula[0].length + 2
  const vacia = '.'.repeat(ancho)
  const g = [vacia, ...cuadricula.map((f) => `.${f}.`), vacia]
  return g.map((fila, y) =>
    [...fila]
      .map((letra, x) => {
        if (letra !== '.') return letra
        const vecinos = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]
          .filter(([dx, dy]) => y + dy >= 0 && y + dy < g.length && x + dx >= 0 && x + dx < ancho)
          .map(([dx, dy]) => g[y + dy][x + dx])
        return vecinos.some((v) => v !== '.' && v !== 'K') ? 'K' : '.'
      })
      .join(''),
  )
}

/** Animación de caminar: sube un pixel las piernas de un lado. */
function levantarPie(cuadricula, lado, filas = 3) {
  const g = cuadricula.map((f) => [...f])
  const alto = g.length
  const ancho = g[0].length
  const desde = lado === 'izq' ? 0 : Math.floor(ancho / 2)
  const hasta = lado === 'izq' ? Math.floor(ancho / 2) : ancho
  for (let y = alto - filas; y < alto; y++) {
    for (let x = desde; x < hasta; x++) g[y][x] = y + 1 < alto ? g[y + 1][x] : '.'
  }
  return g.map((f) => f.join(''))
}

function aImagen(cuadricula, paleta, voltear = false) {
  const w = cuadricula[0].length
  const h = cuadricula.length
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  const datos = ctx.createImageData(w, h)
  cuadricula.forEach((fila, y) => {
    ;[...fila].forEach((letra, x) => {
      if (letra === '.') return
      const color = letra === 'K' ? CONTORNO : (paleta[letra] ?? COMUNES[letra] ?? [255, 0, 255])
      const xx = voltear ? w - 1 - x : x
      const i = (y * w + xx) * 4
      datos.data[i] = color[0]
      datos.data[i + 1] = color[1]
      datos.data[i + 2] = color[2]
      datos.data[i + 3] = 255
    })
  })
  ctx.putImageData(datos, 0, 0)
  return c
}

/**
 * Imagen de un personaje ya con contorno.
 * direccion: abajo / arriba / izquierda / derecha · paso: 0 quieto, 1 y 2 caminando
 */
export function personaje(nombre, colores = null, direccion = 'abajo', paso = 0) {
  const clave = `${nombre}|${JSON.stringify(colores ?? {})}|${direccion}|${paso}`
  if (cache.has(clave)) return cache.get(clave)

  let base
  let paleta
  if (nombre === 'heroe') {
    paleta = PALETA_HEROE
    base = { arriba: HEROE_ARRIBA, izquierda: HEROE_LADO, derecha: HEROE_LADO }[direccion] ?? HEROE_ABAJO
  } else {
    ;[base, paleta] = CATALOGO[nombre]
  }
  paleta = { ...paleta, ...(colores ?? {}) }
  if (paso === 1) base = levantarPie(base, 'izq')
  else if (paso === 2) base = levantarPie(base, 'der')

  const img = aImagen(agregarContorno(base), paleta, direccion === 'izquierda')
  cache.set(clave, img)
  return img
}

/** cuadro: camina1, camina2, sentado1, sentado2. */
export function perro(cuadro, miraIzquierda) {
  const clave = `perro|${cuadro}|${miraIzquierda}`
  if (!cache.has(clave)) {
    const g = { camina1: PERRO_1, camina2: PERRO_2, sentado1: PERRO_SENTADO, sentado2: PERRO_SENTADO_2 }[cuadro]
    cache.set(clave, aImagen(agregarContorno(g), PALETA_PERRO, miraIzquierda))
  }
  return cache.get(clave)
}

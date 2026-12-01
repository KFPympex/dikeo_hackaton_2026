/**
 * Palabras del crucigrama y el armador automático.
 * Las palabras van SIN acentos y en mayúsculas (así se escriben en las casillas).
 */
export const PALABRAS = {
  civicas: [
    { palabra: 'BANDERA', pista: 'Símbolo patrio verde, blanco y rojo.' },
    { palabra: 'ESCOLTA', pista: 'Grupo de 6 personas que lleva la Bandera en el acto cívico.' },
    { palabra: 'HIMNO', pista: 'Lo cantamos de pie y en posición de firmes.' },
    { palabra: 'VOTAR', pista: 'Desde los 18 años puedes hacerlo con tu credencial del INE.' },
    { palabra: 'RESPETO', pista: 'Valor de tratar bien a todas las personas y sus opiniones.' },
    { palabra: 'BASURA', pista: 'Se tira en su lugar para cuidar los espacios públicos.' },
    { palabra: 'ESCUDO', pista: 'Muestra un águila sobre un nopal.' },
    { palabra: 'SEMAFORO', pista: 'Cruza la calle cuando el de peatones está en verde.' },
  ],
}

/**
 * Coloca las palabras cruzándolas entre sí (la primera en horizontal).
 * Regresa la rejilla recortada, sus medidas y cada palabra con su número.
 */
export function armarCrucigrama(lista) {
  const ordenadas = [...lista].sort((a, b) => b.palabra.length - a.palabra.length)
  const celdas = new Map() // "f,c" -> letra
  const colocadas = []
  const k = (f, c) => `${f},${c}`
  const libre = (f, c) => !celdas.has(k(f, c))

  function cabe(p, fila, col, dir) {
    const [df, dc] = dir === 'h' ? [0, 1] : [1, 0]
    // Antes y después de la palabra debe haber espacio vacío
    if (!libre(fila - df, col - dc) || !libre(fila + df * p.length, col + dc * p.length)) return false
    let cruces = 0
    for (let i = 0; i < p.length; i++) {
      const f = fila + df * i
      const c = col + dc * i
      const actual = celdas.get(k(f, c))
      if (actual) {
        if (actual !== p[i]) return false
        cruces++
      } else {
        // Sin letras pegadas a los lados (evita palabras falsas)
        if (dir === 'h' && (!libre(f - 1, c) || !libre(f + 1, c))) return false
        if (dir === 'v' && (!libre(f, c - 1) || !libre(f, c + 1))) return false
      }
    }
    return cruces > 0 || colocadas.length === 0
  }

  function poner(p, fila, col, dir) {
    const [df, dc] = dir === 'h' ? [0, 1] : [1, 0]
    for (let i = 0; i < p.palabra.length; i++) celdas.set(k(fila + df * i, col + dc * i), p.palabra[i])
    colocadas.push({ ...p, fila, col, dir })
  }

  const pendientes = [...ordenadas]
  poner(pendientes.shift(), 0, 0, 'h')
  // Varias vueltas: una palabra que no cupo puede cruzarse con otra que se puso después
  for (let vuelta = 0; vuelta < 3 && pendientes.length; vuelta++) {
    for (const p of [...pendientes]) {
      let lugar = null
      for (const q of colocadas) {
        for (let i = 0; i < p.palabra.length && !lugar; i++) {
          for (let j = 0; j < q.palabra.length && !lugar; j++) {
            if (p.palabra[i] !== q.palabra[j]) continue
            const dir = q.dir === 'h' ? 'v' : 'h'
            const fila = q.dir === 'h' ? q.fila - i : q.fila + j
            const col = q.dir === 'h' ? q.col + j : q.col - i
            if (cabe(p.palabra, fila, col, dir)) lugar = [fila, col, dir]
          }
        }
        if (lugar) break
      }
      if (lugar) {
        poner(p, ...lugar)
        pendientes.splice(pendientes.indexOf(p), 1)
      }
    }
  }

  // Recorta y numera (de arriba a abajo, de izquierda a derecha)
  const fs = [...celdas.keys()].map((x) => Number(x.split(',')[0]))
  const cs = [...celdas.keys()].map((x) => Number(x.split(',')[1]))
  const f0 = Math.min(...fs)
  const c0 = Math.min(...cs)
  const filas = Math.max(...fs) - f0 + 1
  const columnas = Math.max(...cs) - c0 + 1
  const rejilla = Array.from({ length: filas }, () => Array(columnas).fill(null))
  for (const [clave, letra] of celdas) {
    const [f, c] = clave.split(',').map(Number)
    rejilla[f - f0][c - c0] = letra
  }
  const palabras = colocadas
    .map((p) => ({ ...p, fila: p.fila - f0, col: p.col - c0 }))
    .sort((a, b) => a.fila - b.fila || a.col - b.col)
  const inicios = [...new Set(palabras.map((p) => `${p.fila},${p.col}`))]
  palabras.forEach((p) => (p.numero = inicios.indexOf(`${p.fila},${p.col}`) + 1))
  return { rejilla, filas, columnas, palabras, sinColocar: pendientes.map((p) => p.palabra) }
}

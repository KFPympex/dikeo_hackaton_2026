// =====================================================================
// Genera public/data/municipio-distritos.json: qué distrito(s) electoral(es)
// federal(es) cubren cada municipio, según la distritación 2023 del INE
// (la usada en la elección de 2024, que eligió a la LXVI Legislatura).
//
//   node scripts/generar-municipio-distritos.mjs <tablaEquivalenciasSeccionalesDesde1994.csv>
//
// Fuente de la tabla (secciones electorales del INE → municipio y distrito):
//   https://github.com/emagar/mxDistritos/blob/master/equivSecc/tablaEquivalenciasSeccionalesDesde1994.csv
// Cada municipio queda como: { "13048": [[distrito, secciones], ...] }
// ordenado de mayor a menor número de secciones.
// =====================================================================
import { readFile, writeFile } from 'node:fs/promises'

const entrada = process.argv[2]
if (!entrada) throw new Error('Uso: node scripts/generar-municipio-distritos.mjs <ruta al CSV>')

// Parser CSV mínimo con soporte de comillas
function parseLinea(linea) {
  const out = []
  let actual = ''
  let comillas = false
  for (const ch of linea) {
    if (ch === '"') comillas = !comillas
    else if (ch === ',' && !comillas) {
      out.push(actual)
      actual = ''
    } else actual += ch
  }
  out.push(actual)
  return out
}

const lineas = (await readFile(entrada, 'utf8')).split(/\r?\n/).filter(Boolean)
const enc = parseLinea(lineas[0])
const col = (n) => {
  const i = enc.indexOf(n)
  if (i < 0) throw new Error(`Falta la columna ${n}`)
  return i
}
const iEdo = col('edon')
const iInegi = col('inegi')
const iBaja = col('baja')
const iDis = col('dis2024')

const conteo = {} // cvegeo → { distrito: secciones }
let usadas = 0
for (const linea of lineas.slice(1)) {
  const c = parseLinea(linea)
  if (c[iBaja]?.trim()) continue // sección dada de baja
  const edo = Number(c[iEdo])
  const inegi = Number(c[iInegi])
  const dis = Number(c[iDis])
  if (!edo || !inegi || !dis) continue
  const cvegeo = String(inegi).padStart(5, '0')
  const distrito = dis - edo * 100 // 1303 → distrito 3 de Hidalgo
  if (distrito < 1 || distrito > 50) continue
  conteo[cvegeo] ??= {}
  conteo[cvegeo][distrito] = (conteo[cvegeo][distrito] ?? 0) + 1
  usadas++
}

const salida = {
  fuente: 'INE · distritación federal 2023 (secciones electorales), vía tabla de equivalencias de emagar/mxDistritos',
  fuente_url: 'https://github.com/emagar/mxDistritos',
  generado: new Date().toISOString().slice(0, 10),
  municipios: Object.fromEntries(
    Object.entries(conteo)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => [k, Object.entries(v).map(([d, n]) => [Number(d), n]).sort((a, b) => b[1] - a[1])]),
  ),
}
await writeFile(new URL('../public/data/municipio-distritos.json', import.meta.url), JSON.stringify(salida))
console.log(`Secciones usadas: ${usadas} · municipios: ${Object.keys(salida.municipios).length}`)

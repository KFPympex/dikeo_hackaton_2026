// =====================================================================
// Genera public/data/ayuntamientos.json: sitio web oficial de cada
// ayuntamiento y estimación de su periodo actual y próxima elección.
//
//   node scripts/generar-ayuntamientos.mjs <presidentes_municipales.csv de INAFED>
//
// Fuente: INAFED · "Presidentas y Presidentes municipales en gobiernos actuales"
//   https://www.datos.gob.mx/dataset/presidentas_presidentes_municipales
// OJO: los NOMBRES de ese archivo están desactualizados (la mayoría son del
// periodo anterior), por eso aquí NO se usan. Solo se toma el sitio web y las
// fechas del periodo registrado para estimar el periodo vigente:
//   periodo de 3 años (4 en Veracruz), elección el primer domingo de junio
//   del año en que termina el periodo.
// =====================================================================
import { readFile, writeFile } from 'node:fs/promises'

const entrada = process.argv[2]
if (!entrada) throw new Error('Uso: node scripts/generar-ayuntamientos.mjs <ruta al CSV>')

const HOY = new Date()
const DURACION = { 30: 4 } // años por clave de estado (Veracruz); el resto 3

function parseLinea(l) {
  const o = []
  let a = ''
  let q = false
  for (const ch of l) {
    if (ch === '"') q = !q
    else if (ch === ',' && !q) {
      o.push(a)
      a = ''
    } else a += ch
  }
  o.push(a)
  return o.map((v) => v.trim())
}

const lineas = (await readFile(entrada, 'utf8')).split(/\r?\n/).filter(Boolean)
const enc = parseLinea(lineas[0])
const filas = lineas.slice(1).map((l) => Object.fromEntries(parseLinea(l).map((v, i) => [enc[i], v])))

const iso = (d) => d.toISOString().slice(0, 10)
const sumarAnios = (d, n) => new Date(Date.UTC(d.getUTCFullYear() + n, d.getUTCMonth(), d.getUTCDate()))

// Término más común por estado (para municipios sin fechas)
const terminosPorEstado = {}
const salida = {}
for (const f of filas) {
  const cvegeo = String(f.cve_inegi ?? '').padStart(5, '0')
  if (!/^\d{5}$/.test(cvegeo)) continue
  const cve = cvegeo.slice(0, 2)
  const sni = /^(UYC|SNI|USOS)/i.test(f.partido ?? '')
  const anios = DURACION[cve] ?? 3
  let termino = f.fecha_pdo_gob_fin && !Number.isNaN(Date.parse(f.fecha_pdo_gob_fin)) ? new Date(f.fecha_pdo_gob_fin) : null
  while (termino && termino < HOY) termino = sumarAnios(termino, anios)
  if (termino && !sni) (terminosPorEstado[cve] ??= []).push(iso(termino))
  salida[cvegeo] = {
    web: /^https?:\/\//i.test(f.pag_web ?? '') ? f.pag_web : null,
    sistema: sni ? 'normativo_indigena' : 'partidos',
    termino_estimado: sni ? null : termino ? iso(termino) : null,
  }
}

// Rellenar los que no tienen fecha con el término más común de su estado
const moda = (lista) => Object.entries(lista.reduce((a, x) => ((a[x] = (a[x] ?? 0) + 1), a), {})).sort((a, b) => b[1] - a[1])[0]?.[0]
for (const [cvegeo, a] of Object.entries(salida)) {
  if (a.sistema === 'partidos' && !a.termino_estimado) a.termino_estimado = moda(terminosPorEstado[cvegeo.slice(0, 2)] ?? []) ?? null
}

await writeFile(
  new URL('../public/data/ayuntamientos.json', import.meta.url),
  JSON.stringify({
    fuente: 'INAFED · Presidentas y Presidentes municipales (solo sitio web y fechas del periodo; nombres desactualizados no se usan)',
    fuente_url: 'https://www.datos.gob.mx/dataset/presidentas_presidentes_municipales',
    generado: iso(HOY),
    ayuntamientos: salida,
  }),
)
const resumen = {}
for (const [k, a] of Object.entries(salida)) {
  const clave = `${k.slice(0, 2)}:${a.sistema === 'partidos' ? a.termino_estimado?.slice(0, 4) : 'SNI'}`
  resumen[clave] = (resumen[clave] ?? 0) + 1
}
console.log(`Ayuntamientos: ${Object.keys(salida).length} · con sitio web: ${Object.values(salida).filter((a) => a.web).length}`)
console.log(Object.entries(resumen).sort().map(([k, v]) => `${k}=${v}`).join(' '))

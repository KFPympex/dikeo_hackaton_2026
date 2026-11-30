// =====================================================================
// Genera public/data/municipio-distritos-locales.json: qué distrito(s)
// electoral(es) LOCAL(es) cubren cada municipio, en los 32 estados.
//
//   node scripts/generar-distritos-locales.mjs <carpeta con los CSV del Conteo Censal 2024>
//
// Fuente oficial: INE · Conteos Censales de Participación 2024 (datos abiertos)
//   https://ine.mx/transparencia/datos-abiertos/visualizacion-datos/conteos-censales-participacion/
//   Campos usados: EDOCVE, MPIOCVE, MPIONOM, SECCION, DEF, DEL
//   (DEF y DEL "en el marco cartográfico de la DERFE 2023")
//
// Las claves de municipio del INE no siempre coinciden con las del INEGI
// (las del mapa), así que se cruzan por nombre dentro de cada estado.
// =====================================================================
import { createReadStream } from 'node:fs'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import readline from 'node:readline'

const carpeta = process.argv[2]
if (!carpeta) throw new Error('Uso: node scripts/generar-distritos-locales.mjs <carpeta>')

// Normalización estricta: solo acentos, signos y abreviaturas (para el cruce exacto)
const normalizar = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\bgral\b/g, 'general')
    .replace(/\bdr\b/g, 'doctor')
    .replace(/\bcd\b/g, 'ciudad')
    .replace(/\s+/g, ' ')
    .trim()
// Normalización laxa: además quita palabras de relleno (solo para los casos que no cruzan exacto)
const laxo = (s) =>
  normalizar(s)
    .replace(/\b(de|del|la|las|los|el|y|heroica|villa|ciudad)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// Distancia de edición (para errores de captura como "Huitiupaán" vs "Huitiupán")
function levenshtein(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

// ---------- Municipios del mapa (INEGI) ----------
const raiz = new URL('..', import.meta.url)
const inegi = {} // cve_ent → [{ cvegeo, nombre, norm }]
for (let e = 1; e <= 32; e++) {
  const cve = String(e).padStart(2, '0')
  const g = JSON.parse(await readFile(new URL(`public/geo/municipios/${cve}.json`, raiz), 'utf8'))
  inegi[cve] = g.features.map((f) => ({
    cvegeo: f.properties.cvegeo,
    nombre: f.properties.nombre,
    norm: normalizar(f.properties.nombre),
    laxo: laxo(f.properties.nombre),
  }))
}

// ---------- Leer secciones ----------
const secciones = new Map() // "edo|mpio|seccion" → { edo, mpio, nombre, def, del }
const archivos = (await readdir(carpeta)).filter((f) => /conteoscensales2024_.*\.csv$/i.test(f))
if (archivos.length < 32) console.warn(`Ojo: solo ${archivos.length} archivos CSV`)

for (const archivo of archivos) {
  const rl = readline.createInterface({ input: createReadStream(path.join(carpeta, archivo), 'utf8'), crlfDelay: Infinity })
  let idx = null
  for await (const linea of rl) {
    const c = linea.replace(/^﻿/, '').split(',')
    if (!idx) {
      idx = Object.fromEntries(c.map((n, i) => [n.trim(), i]))
      continue
    }
    const edo = c[idx.EDOCVE]?.padStart(2, '0')
    const mpio = c[idx.MPIOCVE]
    const sec = c[idx.SECCION]
    const clave = `${edo}|${mpio}|${sec}`
    if (!secciones.has(clave)) {
      secciones.set(clave, { edo, mpio, nombre: c[idx.MPIONOM], def: Number(c[idx.DEF]), del: Number(c[idx.DEL]) })
    }
  }
}
console.log(`Secciones únicas: ${secciones.size}`)

// ---------- Agrupar por municipio INE ----------
const porMunicipio = new Map() // "edo|mpio" → { edo, mpio, nombre, locales: {del: n}, federales: {def: n} }
for (const s of secciones.values()) {
  const k = `${s.edo}|${s.mpio}`
  if (!porMunicipio.has(k)) porMunicipio.set(k, { edo: s.edo, mpio: s.mpio, nombre: s.nombre, locales: {}, federales: {} })
  const m = porMunicipio.get(k)
  if (s.del) m.locales[s.del] = (m.locales[s.del] ?? 0) + 1
  if (s.def) m.federales[s.def] = (m.federales[s.def] ?? 0) + 1
}

// ---------- Cruzar con INEGI por nombre ----------
const ordenar = (obj) =>
  Object.entries(obj)
    .map(([d, n]) => [Number(d), n])
    .sort((a, b) => b[1] - a[1])

const salida = {}
const usados = new Set()
let pendientes = [...porMunicipio.values()].map((m) => ({ m, norm: normalizar(m.nombre), laxo: laxo(m.nombre) }))

const asignar = (m, c) => {
  salida[c.cvegeo] = { locales: ordenar(m.locales), federales: ordenar(m.federales) }
  usados.add(c.cvegeo)
}

/**
 * Cruza en pasadas, de la más estricta a la más laxa. En cada pasada solo se
 * aceptan parejas únicas; si hay homónimos, desempata la clave numérica.
 */
function pasada(criterio) {
  const quedan = []
  for (const p of pendientes) {
    const libres = (inegi[p.m.edo] ?? []).filter((c) => !usados.has(c.cvegeo))
    let opciones = libres.filter((c) => criterio(c, p))
    if (opciones.length > 1) opciones = opciones.filter((c) => c.cvegeo === `${p.m.edo}${p.m.mpio.padStart(3, '0')}`)
    if (opciones.length === 1) asignar(p.m, opciones[0])
    else quedan.push(p)
  }
  pendientes = quedan
}

pasada((c, p) => c.norm === p.norm) // 1. nombre exacto
pasada((c, p) => c.laxo === p.laxo) // 2. sin palabras de relleno ("Gral. Escobedo" = "General Escobedo")
pasada((c, p) => c.cvegeo === `${p.m.edo}${p.m.mpio.padStart(3, '0')}` && levenshtein(c.laxo, p.laxo) <= 2) // 3. misma clave + typo
pasada((c, p) => levenshtein(c.laxo, p.laxo) <= 2 && p.laxo.length > 5) // 4. errores de captura
pasada((c, p) => c.laxo.includes(p.laxo) || p.laxo.includes(c.laxo)) // 5. nombre contenido ("Santiago Chazumba")

// 6. Homónimos que no desempata la clave (p. ej. los dos "San Pedro Mixtepec" de Oaxaca):
//    se comparan sus distritos federales con public/data/municipio-distritos.json
try {
  const fed = JSON.parse(await readFile(new URL('public/data/municipio-distritos.json', raiz), 'utf8')).municipios
  const firma = (lista) => (lista ?? []).map(([d]) => d).sort((a, b) => a - b).join(',')
  pasada((c, p) => c.laxo === p.laxo && firma(fed[c.cvegeo]) === firma(ordenar(p.m.federales)))
} catch {
  /* sin tabla federal: se omite esta pasada */
}

const sinPareja = pendientes.map((p) => `${p.m.edo} ${p.m.nombre}`)

const faltantes = Object.values(inegi)
  .flat()
  .filter((c) => !salida[c.cvegeo])
  .map((c) => `${c.cvegeo} ${c.nombre}`)

await writeFile(
  new URL('public/data/municipio-distritos-locales.json', raiz),
  JSON.stringify({
    fuente: 'INE · Conteos Censales de Participación 2024 (marco cartográfico DERFE 2023)',
    fuente_url: 'https://ine.mx/transparencia/datos-abiertos/visualizacion-datos/conteos-censales-participacion/',
    generado: new Date().toISOString().slice(0, 10),
    municipios: Object.fromEntries(Object.entries(salida).sort(([a], [b]) => a.localeCompare(b))),
  }),
)
console.log(`Municipios con distrito local: ${Object.keys(salida).length}`)
if (sinPareja.length) console.log(`Municipios INE sin pareja INEGI (${sinPareja.length}):`, sinPareja.join(' | '))
if (faltantes.length) console.log(`Municipios del mapa sin datos (${faltantes.length}):`, faltantes.join(' | '))

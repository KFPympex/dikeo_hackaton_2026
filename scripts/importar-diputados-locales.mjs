// =====================================================================
// Importa los diputados LOCALES de los 32 congresos estatales desde la
// Biblioteca Legislativa de la Cámara de Diputados (SEDIA), sección
// "Integración de las Legislaturas de los Estados".
//
//   node scripts/importar-diputados-locales.mjs
//
// Genera public/data/diputados-locales.json. Si la legislatura que marca el
// índice ya terminó, busca la siguiente; si no existe, la marca como
// "posiblemente desactualizada" para revisarla a mano.
// Fuente: https://www.diputados.gob.mx/sedia/biblio/archivo/edos/index.htm
// =====================================================================
import { mkdir, writeFile } from 'node:fs/promises'

const BASE = 'https://www.diputados.gob.mx/sedia/biblio/archivo/edos/'
const HOY = new Date()
const SALIDA = new URL('../public/data/diputados-locales.json', import.meta.url)

// Código del archivo SEDIA → clave INEGI
const CVE_POR_CODIGO = {
  AGS: '01', BC: '02', BCS: '03', CAMP: '04', COAH: '05', COL: '06', CHIS: '07', CHIH: '08',
  'D.F.': '09', CDMX: '09', DGO: '10', 'Gto.': '11', GTO: '11', GRO: '12', HGO: '13', JAL: '14',
  MEX: '15', MICH: '16', MOR: '17', NAY: '18', NL: '19', OAX: '20', PUE: '21', QRO: '22',
  QROO: '23', SLP: '24', SIN: '25', SON: '26', TAB: '27', Tamps: '28', TAMPS: '28', TLAX: '29',
  VER: '30', YUC: '31', ZAC: '32',
}

const MESES = { enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5, julio: 6, agosto: 7, septiembre: 8, setiembre: 8, octubre: 9, noviembre: 10, diciembre: 11 }

async function obtener(url, intentos = 5) {
  for (let i = 1; i <= intentos; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (AlzaLaVoz importador)' } })
      if (res.status === 404 || res.status === 403) return null
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return new TextDecoder('latin1').decode(await res.arrayBuffer())
    } catch (err) {
      if (i === intentos) throw new Error(`${url}: ${err.message}`)
      await new Promise((r) => setTimeout(r, 1500 * i))
    }
  }
}

const texto = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()

function fecha(s) {
  const m = s?.match(/(\d{1,2})\s+de\s+([a-záéíóú]+)\s+(?:de|del)\s+(\d{4})/i)
  if (!m) return null
  const mes = MESES[m[2].toLowerCase()]
  return mes === undefined ? null : new Date(Number(m[3]), mes, Number(m[1]))
}

const iso = (d) => d?.toISOString().slice(0, 10) ?? null

function romano(s) {
  const v = { I: 1, V: 5, X: 10, L: 50, C: 100 }
  const r = s.toUpperCase().replace(/[^IVXLC]/g, '')
  if (!r || r !== s.toUpperCase().trim()) return null
  let n = 0
  for (let i = 0; i < r.length; i++) n += v[r[i]] < (v[r[i + 1]] ?? 0) ? -v[r[i]] : v[r[i]]
  return n
}

const aRomano = (n) => {
  const t = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
  let s = ''
  for (const [v, r] of t) while (n >= v) (s += r), (n -= v)
  return s
}

// Variantes de nombre de archivo que usa SEDIA para algunos estados
const VARIANTES = {
  'Gto.': ['Gto.', 'GTO', 'Gto'],
  Tamps: ['Tamps', 'TAMPS', 'TAM'],
  'D.F.': ['D.F.', 'CDMX', 'DF'],
  QROO: ['QROO', 'Q.%20ROO', 'Q.ROO', 'QRoo'],
  COL: ['COL', 'COL.'],
}

async function resumen(codigo, num) {
  const n = String(num).padStart(2, '0')
  for (const cod of VARIANTES[codigo] ?? [codigo]) {
    for (const ruta of [`${cod}_${n}.htm`, `leg/${cod}_${n}.htm`]) {
      const html = await obtener(BASE + ruta)
      if (!html) continue
      const t = texto(html)
      const tras = (etiqueta) => {
        const i = t.search(etiqueta)
        return i < 0 ? null : t.slice(i, i + 60)
      }
      // El enlace "Diputados Integrantes" (a veces apunta a una legislatura vieja: se prueban también las rutas directas)
      const enlace = html.match(/href="([^"]*dipedos[^"]*)"/i)?.[1]?.replace(/\\/g, '/')
      const candidatos = [
        ...(VARIANTES[codigo] ?? [codigo]).map((c) => `${BASE}leg/dipedos/${c}_${n}.htm`),
        ...(enlace ? [new URL(enlace, BASE + ruta).href] : []),
      ]
      return {
        num: Number(n),
        url: BASE + ruta,
        candidatos: [...new Set(candidatos)],
        legislatura: aRomano(Number(n)),
        inicio: fecha(tras(/Inicio:/i)),
        termino: fecha(tras(/T[ée]rmino:/i)),
      }
    }
  }
  return null
}

/** Recorre las celdas en orden: "Dip. Nombre" → partido → distrito (las filas no siempre abren con <tr>). */
function parseDiputados(html) {
  const celdas = html
    .split(/<td[\s>]/i)
    .slice(1)
    .map((c) => texto('<x ' + c.split(/<\/td>/i)[0]))
  const lista = []
  for (let i = 0; i < celdas.length; i++) {
    if (!/^Dip\.?\s*\S/i.test(celdas[i])) continue
    const nombre = celdas[i]
      .replace(/^Dip\.?\s*/i, '')
      .replace(/\s*,\s*/, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    const partido = (celdas[i + 1] ?? '').trim() || null
    const lugar = (celdas[i + 2] ?? '').trim()
    const distrito = romano(lugar) ?? (/^\d+$/.test(lugar) ? Number(lugar) : null)
    lista.push({ nombre, partido, distrito, principio: distrito ? 'Mayoría Relativa' : 'Representación proporcional' })
  }
  return lista
}

// ---------- 1. Índice de estados ----------
const indice = await obtener(`${BASE}index.htm`)
const entradas = [...indice.matchAll(/edos\\([^\\"]+?)_(\d+)\.htm/gi)].map((m) => ({ codigo: m[1], num: Number(m[2]) }))
console.log(`Estados en el índice: ${entradas.length}`)

// Distritos locales por estado según el INE (para validar que la lista esté completa y vigente)
let distritosINE = {}
try {
  const { readFile } = await import('node:fs/promises')
  const loc = JSON.parse(await readFile(new URL('../public/data/municipio-distritos-locales.json', import.meta.url), 'utf8')).municipios
  for (const [cvegeo, v] of Object.entries(loc)) for (const [d] of v.locales) (distritosINE[cvegeo.slice(0, 2)] ??= new Set()).add(d)
} catch {
  console.warn('Sin municipio-distritos-locales.json: no se validará contra el INE')
}

// ---------- 2. Cada estado ----------
const porEstado = {}
const avisos = []
for (const { codigo, num } of entradas) {
  const cve = CVE_POR_CODIGO[codigo]
  if (!cve) {
    avisos.push(`Código sin clave: ${codigo}`)
    continue
  }
  let leg = await resumen(codigo, num)
  // Si ya terminó (o no tiene fechas), buscar legislaturas más nuevas
  for (let extra = 1; extra <= 6 && (!leg || !leg.termino || leg.termino < HOY); extra++) {
    const siguiente = await resumen(codigo, num + extra)
    if (siguiente) leg = siguiente
  }
  if (!leg) {
    avisos.push(`${codigo}: sin página de resumen`)
    continue
  }
  // Se queda con la lista que más diputados de mayoría tenga entre las rutas candidatas
  let diputados = []
  let urlDiputados = leg.candidatos[0]
  for (const url of leg.candidatos) {
    const html = await obtener(url)
    const lista = html ? parseDiputados(html) : []
    if (lista.filter((d) => d.distrito).length > diputados.filter((d) => d.distrito).length) {
      diputados = lista
      urlDiputados = url
    }
  }
  const mr = diputados.filter((d) => d.distrito)
  const esperados = distritosINE[cve]?.size ?? null
  const distritosLista = new Set(mr.map((d) => d.distrito))
  const faltan = esperados ? [...distritosINE[cve]].filter((d) => !distritosLista.has(d)).sort((a, b) => a - b) : []

  // Validación:
  //  - vigente: inició desde 2023 y (si tiene fecha) no ha terminado
  //  - completa: un diputado de mayoría por cada distrito local del INE
  //  - La fecha de término manda cuando es futura y razonable (hay inicios mal capturados en la fuente,
  //    p. ej. Aguascalientes LXVI "inicio 2013, término 2027")
  //  - Sin fechas: se acepta solo si es la legislatura más reciente del índice y tiene todos los distritos
  const limite = new Date(HOY.getFullYear() + 4, 11, 31)
  const porTermino = Boolean(leg.termino && leg.termino >= HOY && leg.termino <= limite)
  const porInicio = Boolean(!leg.termino && leg.inicio && leg.inicio >= new Date(2023, 0, 1))
  const sinFechas = !leg.termino && !leg.inicio && esperados && faltan.length === 0 && mr.length > 0
  const vigente = porTermino || porInicio || sinFechas
  const estado = !vigente || mr.length === 0 ? 'no_disponible' : faltan.length ? 'parcial' : 'verificado'
  const problemas = []
  if (sinFechas) problemas.push('la fuente no indica fechas de la legislatura')
  if (!vigente) problemas.push(`legislatura no vigente o sin fecha (inicio ${iso(leg.inicio) ?? '¿?'}, término ${iso(leg.termino) ?? '¿?'})`)
  if (vigente && faltan.length) problemas.push(`faltan los distritos ${faltan.join(', ')}`)
  if (mr.length === 0) problemas.push('sin diputados legibles')
  if (estado !== 'verificado' || problemas.length) avisos.push(`${cve} ${codigo} [${estado}]: ${problemas.join('; ')} → ${urlDiputados}`)

  // Inicio imposible (más de 4 años antes del término): error de captura de la fuente, se descarta
  const inicioValido = leg.inicio && leg.termino && leg.termino - leg.inicio > 4 * 365.25 * 864e5 ? null : leg.inicio
  porEstado[cve] = {
    legislatura: vigente ? leg.legislatura : null,
    inicio: iso(inicioValido),
    termino: iso(leg.termino),
    estado,
    nota: sinFechas ? 'La fuente no indica las fechas de esta legislatura.' : null,
    distritos_faltantes: faltan,
    fuente_url: urlDiputados,
    diputados: estado === 'no_disponible' ? [] : diputados,
  }
  const distintos = distritosLista.size
  const verificado = estado === 'verificado'
  console.log(
    `${cve} ${codigo.padEnd(5)} ${(leg.legislatura ?? '?').padEnd(6)} ${iso(leg.inicio)}→${iso(leg.termino)} · ${diputados.length} dip. (${distintos}/${esperados ?? '?'} distritos) ${verificado ? '✓' : '✗'}`,
  )
}

await mkdir(new URL('.', SALIDA), { recursive: true })
await writeFile(
  SALIDA,
  JSON.stringify({
    fuente: 'Cámara de Diputados · Biblioteca Legislativa (SEDIA), Integración de las Legislaturas de los Estados',
    fuente_url: `${BASE}index.htm`,
    fecha_consulta: iso(HOY),
    estados: porEstado,
  }),
)
console.log(`\nGuardado: ${Object.keys(porEstado).length} estados`)
if (avisos.length) console.log('Avisos:\n - ' + avisos.join('\n - '))

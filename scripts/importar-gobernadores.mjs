// =====================================================================
// Importa a las y los gobernantes en funciones de las 32 entidades
// (nombre, partido, cargos previos, inicio y término del mandato).
//
//   node scripts/importar-gobernadores.mjs
//
// Fuente: Wikipedia, "Anexo:Gobernantes de las entidades federativas de México"
// (tabla principal). Se muestra en la app como fuente secundaria con enlace
// al portal oficial de cada gobierno estatal para verificar.
// =====================================================================
import { writeFile } from 'node:fs/promises'

const URL_WIKI = 'https://es.wikipedia.org/api/rest_v1/page/html/Anexo%3AGobernantes_de_las_entidades_federativas_de_M%C3%A9xico'
const URL_HUMANA = 'https://es.wikipedia.org/wiki/Anexo:Gobernantes_de_las_entidades_federativas_de_M%C3%A9xico'
const SALIDA = new URL('../public/data/gobernadores.json', import.meta.url)

const CVE = {
  aguascalientes: '01', 'baja california': '02', 'baja california sur': '03', campeche: '04', coahuila: '05',
  colima: '06', chiapas: '07', chihuahua: '08', 'ciudad de mexico': '09', durango: '10', guanajuato: '11',
  guerrero: '12', hidalgo: '13', jalisco: '14', mexico: '15', 'estado de mexico': '15', michoacan: '16',
  morelos: '17', nayarit: '18', 'nuevo leon': '19', oaxaca: '20', puebla: '21', queretaro: '22',
  'quintana roo': '23', 'san luis potosi': '24', sinaloa: '25', sonora: '26', tabasco: '27', tamaulipas: '28',
  tlaxcala: '29', veracruz: '30', yucatan: '31', zacatecas: '32',
}
const PARTIDO_CORTO = {
  'movimiento regeneracion nacional': 'Morena', 'partido accion nacional': 'PAN', 'partido revolucionario institucional': 'PRI',
  'movimiento ciudadano': 'MC', 'partido verde ecologista de mexico': 'PVEM', 'partido del trabajo': 'PT',
  'partido de la revolucion democratica': 'PRD', independiente: 'Independiente',
}
const MESES = { enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5, julio: 6, agosto: 7, septiembre: 8, octubre: 9, noviembre: 10, diciembre: 11 }

const sinAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
const limpiar = (h) =>
  h
    .replace(/<sup[\s\S]*?<\/sup>/g, '')
    .replace(/<br\s*\/?>/gi, ' · ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#160;|&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
const fecha = (s) => {
  const m = s.match(/(\d{1,2})\s+de\s+([a-záéíóú]+)\s+de\s+(\d{4})/i)
  return m ? new Date(Date.UTC(Number(m[3]), MESES[sinAcentos(m[2])], Number(m[1]))).toISOString().slice(0, 10) : null
}

const res = await fetch(URL_WIKI, { headers: { 'User-Agent': 'AlzaLaVozHackathon/1.0 (proyecto escolar)' } })
if (!res.ok) throw new Error(`Wikipedia respondió ${res.status}`)
const html = await res.text()
const tabla = html.split(/<table/).slice(1).find((t) => /wikitable/.test(t.slice(0, 300)) && /Término del mandato/.test(t))
if (!tabla) throw new Error('No se encontró la tabla de gobernantes')

const gobernadores = {}
for (const fila of tabla.split(/<tr/).slice(2)) {
  // Cada celda sin sus atributos (el split se come "<td" pero deja ' id="..">')
  const celdas = fila
    .split(/<t[hd](?=[\s>])/)
    .slice(1)
    .map((c) => c.replace(/^[^>]*>/, '').split(/<\/t[hd]>/)[0])
  if (celdas.length < 7) continue
  const cargo = limpiar(celdas[0])
  const estado = sinAcentos(cargo.replace(/^(Gobernador|Gobernadora|Jefe de Gobierno|Jefa de Gobierno)\s+(del|de la|de)\s+/i, '').replace(/^Ciudad de México$/i, 'ciudad de mexico'))
  const cve = CVE[estado] ?? CVE[estado.replace(/^estado de /, '')]
  if (!cve) {
    console.warn('Sin clave para', cargo)
    continue
  }
  // Las últimas columnas son siempre: nombre · partido · cargos previos · inicio · término
  const [cNombre, cPartido, cPrevios, cInicio, cTermino] = celdas.slice(-5)
  const tituloPartido = (cPartido.match(/title="([^"]+)"/)?.[1] ?? limpiar(cPartido)).replace(/\s*\(.*\)\s*$/, '')
  const partidoNorm = sinAcentos(tituloPartido)
  const nombre = limpiar(cNombre)
  gobernadores[cve] = {
    cargo: cargo.match(/^(Gobernadora|Gobernador|Jefa de Gobierno|Jefe de Gobierno)/i)?.[1] ?? cargo,
    nombre,
    partido: PARTIDO_CORTO[partidoNorm] ?? (partidoNorm === 'morena' ? 'Morena' : tituloPartido),
    cargos_previos: limpiar(cPrevios)
      .split(/\s(?=[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s|$))(?=[^()]*(?:\(|$))/)
      .join(' ')
      .replace(/\)\s+(?=[A-ZÁÉÍÓÚÑ])/g, ')|')
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean),
    inicio: fecha(limpiar(cInicio)),
    termino: fecha(limpiar(cTermino)),
  }
}

await writeFile(
  SALIDA,
  JSON.stringify({
    fuente: 'Wikipedia · Anexo:Gobernantes de las entidades federativas de México',
    fuente_url: URL_HUMANA,
    fecha_consulta: new Date().toISOString().slice(0, 10),
    gobernadores,
  }),
)
const n = Object.keys(gobernadores).length
console.log(`Guardado: ${n} gobernantes`)
for (const [cve, g] of Object.entries(gobernadores).sort()) console.log(cve, g.cargo.padEnd(14), g.nombre.padEnd(38), (g.partido ?? '').padEnd(8), g.inicio, '→', g.termino)
if (n !== 32) throw new Error(`Se esperaban 32 y hay ${n}`)

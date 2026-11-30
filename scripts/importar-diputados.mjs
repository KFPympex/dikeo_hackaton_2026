// =====================================================================
// Importa los 500 diputados federales de la LXVI Legislatura desde el
// Sistema de Información Legislativa (SITL) de la Cámara de Diputados.
//
//   node scripts/importar-diputados.mjs
//
// Genera public/data/diputados.json con la fecha de consulta.
// Solo guarda información pública institucional (no fecha de nacimiento
// ni teléfonos). Fuente: https://sitl.diputados.gob.mx/LXVI_leg/
// =====================================================================
import { mkdir, writeFile } from 'node:fs/promises'

const BASE = 'https://sitl.diputados.gob.mx/LXVI_leg/'
const SALIDA = new URL('../public/data/diputados.json', import.meta.url)
const CONCURRENCIA = 4

// Logo del encabezado de cada grupo → partido
const PARTIDO_POR_LOGO = {
  'LogoMorena.jpg': 'Morena',
  'pan.png': 'PAN',
  'logvrd.jpg': 'PVEM',
  'pt.gif': 'PT',
  'pri01.png': 'PRI',
  'logo_movimiento_ciudadano.png': 'MC',
  'ind.webp': 'Sin partido',
}

// Nombre de entidad en el SITL → clave INEGI
const CVE_POR_ENTIDAD = {
  aguascalientes: '01', 'baja california': '02', 'baja california sur': '03', campeche: '04',
  coahuila: '05', colima: '06', chiapas: '07', chihuahua: '08', 'ciudad de mexico': '09',
  durango: '10', guanajuato: '11', guerrero: '12', hidalgo: '13', jalisco: '14', mexico: '15',
  michoacan: '16', morelos: '17', nayarit: '18', 'nuevo leon': '19', oaxaca: '20', puebla: '21',
  queretaro: '22', 'quintana roo': '23', 'san luis potosi': '24', sinaloa: '25', sonora: '26',
  tabasco: '27', tamaulipas: '28', tlaxcala: '29', veracruz: '30', yucatan: '31', zacatecas: '32',
}

const decode = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&aacute;/g, 'á').replace(/&eacute;/g, 'é').replace(/&iacute;/g, 'í')
    .replace(/&oacute;/g, 'ó').replace(/&uacute;/g, 'ú').replace(/&ntilde;/g, 'ñ')
    .replace(/&Aacute;/g, 'Á').replace(/&Eacute;/g, 'É').replace(/&Iacute;/g, 'Í')
    .replace(/&Oacute;/g, 'Ó').replace(/&Uacute;/g, 'Ú').replace(/&Ntilde;/g, 'Ñ')
    .replace(/&uuml;/g, 'ü').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    .replace(/\u00ad/g, '')
const limpiar = (s) => decode(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim()
const sinAcentos = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

async function obtener(url, intentos = 5) {
  for (let i = 1; i <= intentos; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (AlzaLaVoz importador)' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.text()
    } catch (err) {
      if (i === intentos) throw new Error(`${url}: ${err.message}`)
      await new Promise((r) => setTimeout(r, 1500 * i))
    }
  }
}

// ---------- 1. Lista completa ----------
console.log('Descargando lista completa…')
const html = await obtener(`${BASE}listado_diputados_gpnp.php?tipot=TOTAL`)

const diputados = []
let partido = null
const token = /<img src="\.?\/?images\/([^"]+)"[^>]*>|<a href="curricula\.php\?dipt=(\d+)"[^>]*>([\s\S]*?)<\/a>\s*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/g
for (const m of html.matchAll(token)) {
  if (m[1]) {
    if (PARTIDO_POR_LOGO[m[1]]) partido = PARTIDO_POR_LOGO[m[1]]
    continue
  }
  const entidad = limpiar(m[4])
  const lugar = limpiar(m[5]) // "Dtto. 4" o "Circ. 2"
  diputados.push({
    id: Number(m[2]),
    nombre_lista: limpiar(m[3]).replace(/^\d+\s+/, ''),
    partido,
    entidad,
    cve_ent: CVE_POR_ENTIDAD[sinAcentos(entidad)] ?? null,
    distrito: /dtto/i.test(lugar) ? Number(lugar.replace(/\D/g, '')) : null,
    circunscripcion: /circ/i.test(lugar) ? Number(lugar.replace(/\D/g, '')) : null,
  })
}
console.log(`${diputados.length} diputados en la lista`)
if (diputados.length < 450) throw new Error('La lista llegó incompleta; vuelve a intentar.')

// ---------- 2. Ficha de cada diputado ----------
function parseFicha(fh) {
  const texto = limpiar(fh.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' '))
  const campo = (re) => texto.match(re)?.[1]?.trim() ?? null
  const comisiones = []
  const bloque = fh.split(/ORDINARIA/i)[1]?.split(/GRUPO DE AMISTAD|ESPECIAL|COMIT|BICAMARAL/i)[0] ?? ''
  for (const c of limpiar(bloque).split('|')) {
    const nombre = c.replace(/\s*\(.*?\)\s*/g, '').trim()
    const cargo = c.match(/\((.*?)\)/)?.[1] ?? 'Integrante'
    if (nombre && nombre.length > 2) comisiones.push({ nombre, cargo })
  }
  return {
    nombre: campo(/Dip\.\s+(.+?)\s+Principio de elecci/i),
    principio: campo(/Principio de elección:\s*(Mayoría Relativa|Representación proporcional)/i),
    curul: campo(/Curul:\s*([A-Z]-?\d+)/i),
    correo: campo(/([a-z0-9._-]+@diputados\.gob\.mx)/i),
    suplente: campo(/Suplente:\s*(.+?)\s+(?:COMISIONES|$)/i),
    comisiones: comisiones.slice(0, 12),
  }
}

let hechos = 0
const errores = []
async function trabajador(cola) {
  while (cola.length) {
    const d = cola.shift()
    try {
      Object.assign(d, parseFicha(await obtener(`${BASE}curricula.php?dipt=${d.id}`)))
    } catch (err) {
      errores.push(err.message)
    }
    if (++hechos % 50 === 0) console.log(`  fichas: ${hechos}/${diputados.length}`)
  }
}
console.log('Descargando fichas…')
const cola = [...diputados]
await Promise.all(Array.from({ length: CONCURRENCIA }, () => trabajador(cola)))

// ---------- 3. Guardar ----------
const salida = {
  fuente: 'Cámara de Diputados · Sistema de Información Legislativa (SITL), LXVI Legislatura',
  fuente_url: `${BASE}listado_diputados_gpnp.php?tipot=TOTAL`,
  ficha_url: `${BASE}curricula.php?dipt=`,
  fecha_consulta: new Date().toISOString().slice(0, 10),
  total: diputados.length,
  diputados: diputados.map((d) => ({
    ...d,
    nombre: d.nombre ?? d.nombre_lista,
    principio: d.principio ?? (d.distrito ? 'Mayoría Relativa' : 'Representación proporcional'),
  })),
}
await mkdir(new URL('.', SALIDA), { recursive: true })
await writeFile(SALIDA, JSON.stringify(salida))
console.log(`Guardado ${salida.total} diputados en public/data/diputados.json`)
if (errores.length) console.log(`Fichas con error (se usaron datos de la lista): ${errores.length}`)

import { useQuery } from '@tanstack/react-query'

/**
 * Datos estáticos del mapa (en /public). Se generan con los scripts de /scripts:
 *   - /data/diputados.json           → scripts/importar-diputados.mjs (SITL, Cámara de Diputados)
 *   - /data/municipio-distritos.json → scripts/generar-municipio-distritos.mjs (INE, distritación 2023)
 *   - /geo/estados.json y /geo/municipios/<cve>.json → CONABIO 2023 simplificado con mapshaper
 */
const getJSON = async (url) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`No se pudo cargar ${url}`)
  return res.json()
}

const estatico = { staleTime: Infinity, gcTime: Infinity, retry: 2 }

export const useDiputados = () => useQuery({ queryKey: ['diputados'], queryFn: () => getJSON('/data/diputados.json'), ...estatico })

export const useMunicipioDistritos = () =>
  useQuery({ queryKey: ['municipio-distritos'], queryFn: () => getJSON('/data/municipio-distritos.json'), ...estatico })

export const useDistritosLocales = () =>
  useQuery({ queryKey: ['municipio-distritos-locales'], queryFn: () => getJSON('/data/municipio-distritos-locales.json'), ...estatico })

export const useDiputadosLocales = () =>
  useQuery({ queryKey: ['diputados-locales'], queryFn: () => getJSON('/data/diputados-locales.json'), ...estatico })

export const useGobernadores = () => useQuery({ queryKey: ['gobernadores'], queryFn: () => getJSON('/data/gobernadores.json'), ...estatico })

export const useAyuntamientos = () => useQuery({ queryKey: ['ayuntamientos'], queryFn: () => getJSON('/data/ayuntamientos.json'), ...estatico })

export const usePresidentesMunicipales = () =>
  useQuery({ queryKey: ['presidentes-municipales'], queryFn: () => getJSON('/data/presidentes-municipales.json'), ...estatico })

export const usePresidencia = () => useQuery({ queryKey: ['presidencia'], queryFn: () => getJSON('/data/presidencia.json'), ...estatico })

export const useContendientes = () => useQuery({ queryKey: ['contendientes'], queryFn: () => getJSON('/data/contendientes.json'), ...estatico })

export const useEstadosGeo = () => useQuery({ queryKey: ['geo-estados'], queryFn: () => getJSON('/geo/estados.json'), ...estatico })

export const useMunicipiosGeo = (cve) =>
  useQuery({
    queryKey: ['geo-municipios', cve],
    queryFn: () => getJSON(`/geo/municipios/${cve}.json`),
    enabled: Boolean(cve),
    ...estatico,
  })

/** Enlaces oficiales del trabajo legislativo de un diputado (SITL). */
export const enlacesSITL = (id) => {
  const base = 'https://sitl.diputados.gob.mx/LXVI_leg/'
  return {
    ficha: `${base}curricula.php?dipt=${id}`,
    iniciativas: `${base}iniciativas_diputados_xperiodonplxvi.php?dipt=${id}`,
    votaciones: `${base}votaciones_diputados_xperiodonplxvi.php?dipt=${id}`,
    asistencias: `${base}asistencias_diputados_xperiodonplxvi.php?dipt=${id}`,
  }
}

/** Caja envolvente [[oeste, sur], [este, norte]] de una geometría GeoJSON. */
export function bbox(geometry) {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  const recorrer = (c) => {
    if (typeof c[0] === 'number') {
      if (c[0] < minX) minX = c[0]
      if (c[0] > maxX) maxX = c[0]
      if (c[1] < minY) minY = c[1]
      if (c[1] > maxY) maxY = c[1]
    } else c.forEach(recorrer)
  }
  recorrer(geometry.coordinates)
  return [
    [minX, minY],
    [maxX, maxY],
  ]
}

/** ¿El punto [lng, lat] está dentro de la geometría (Polygon / MultiPolygon, con huecos)? */
export function contiene(geometry, [x, y]) {
  const poligonos = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  return poligonos.some((anillos) => {
    let dentro = false
    for (const anillo of anillos) {
      for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
        const [xi, yi] = anillo[i]
        const [xj, yj] = anillo[j]
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro
      }
    }
    return dentro
  })
}

/**
 * Índice simple para buscar en qué polígono cae un punto (caja envolvente + punto en polígono).
 * Más confiable que la detección 3D de MapLibre con la cámara inclinada.
 */
export function crearIndice(fc) {
  const items = (fc?.features ?? []).map((f) => ({ f, b: bbox(f.geometry) }))
  return (p) => items.find(({ f, b }) => p[0] >= b[0][0] && p[0] <= b[1][0] && p[1] >= b[0][1] && p[1] <= b[1][1] && contiene(f.geometry, p))?.f
}

/** Punto aproximado dentro del polígono más grande (para poner el pin). */
export function puntoCentral(geometry) {
  const poligonos = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  let mayor = poligonos[0][0]
  for (const p of poligonos) if (p[0].length > mayor.length) mayor = p[0]
  let x = 0
  let y = 0
  for (const [px, py] of mayor) {
    x += px
    y += py
  }
  return [x / mayor.length, y / mayor.length]
}

import 'maplibre-gl/dist/maplibre-gl.css'
import { Map as MapLibre, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { useEffect, useRef, useState } from 'react'
import { COLOR_SELECCION, colorEntidad, nombreEntidad } from '@/config/entidades'
import { bbox, crearIndice, puntoCentral } from '../datos'

setWorkerUrl(workerUrl)

const MEXICO = [
  [-117.2, 14.4],
  [-86.6, 32.8],
]
const VACIO = { type: 'FeatureCollection', features: [] }
const GRIS = '#d6dee8'

const reducirMovimiento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// ---- utilidades de color ----
const hexARgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const rgbAHex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
const mezclar = (hex, hacia, t) => {
  const a = hexARgb(hex)
  const b = hexARgb(hacia)
  return rgbAHex(a.map((v, i) => v + (b[i] - v) * t))
}
const TONOS = [0, 0.18, -0.12, 0.32, -0.22]
const tono = (hex, i) => (TONOS[i] >= 0 ? mezclar(hex, '#ffffff', TONOS[i]) : mezclar(hex, '#0a1a33', -TONOS[i]))

/** Altura que se reduce al acercarse, para que los municipios no parezcan torres. */
const altura = (lejos, cerca) => ['interpolate', ['linear'], ['zoom'], 4, lejos, 8, cerca, 11, cerca * 0.25]
const conHover = (base, factor) => ['case', ['boolean', ['feature-state', 'hover'], false], base * factor, base]

/**
 * Mapa 3D de México: estados extruidos → al elegir uno, sus municipios en 3D.
 *
 * props:
 *   estados     FeatureCollection de estados (propiedades: cve_ent, nombre)
 *   municipios  FeatureCollection de municipios del estado elegido (o null)
 *   seleccion   { estado: '13' | null, municipio: '13048' | null }
 *   onSelect    ({ estado, municipio }) => void
 */
export default function Mapa3D({ estados, municipios, seleccion, onSelect }) {
  const contenedor = useRef(null)
  const mapa = useRef(null)
  const marcador = useRef(null)
  const hover = useRef(null) // { source, id }
  const indiceEst = useRef(null)
  const indiceMun = useRef(null)
  const onSelectRef = useRef(onSelect)
  const seleccionRef = useRef(seleccion)
  const [listo, setListo] = useState(false)
  const [tooltip, setTooltip] = useState(null) // { x, y, texto }

  onSelectRef.current = onSelect
  seleccionRef.current = seleccion

  // ---------- Crear el mapa (una vez) ----------
  useEffect(() => {
    const map = new MapLibre({
      container: contenedor.current,
      style: { version: 8, sources: {}, layers: [] },
      bounds: MEXICO,
      fitBoundsOptions: { padding: 20 },
      pitch: 48,
      bearing: -12,
      maxPitch: 70,
      minZoom: 3,
      maxZoom: 12,
      attributionControl: { compact: true, customAttribution: 'Límites: CONABIO 2023 · Distritos: INE' },
    })
    mapa.current = map
    contenedor.current.__mapa = map // para depurar desde la consola: document.querySelector('.maplibregl-map').__mapa
    map.addControl(new NavigationControl({ visualizePitch: true }), 'top-right')

    map.on('load', () => {
      map.addSource('estados', { type: 'geojson', data: VACIO, promoteId: 'cve_ent' })
      map.addSource('municipios', { type: 'geojson', data: VACIO, promoteId: 'cvegeo' })

      // Sombra suave bajo el país
      map.addLayer({
        id: 'estados-sombra',
        type: 'fill',
        source: 'estados',
        paint: { 'fill-color': '#0a1a33', 'fill-opacity': 0.08, 'fill-translate': [6, 8] },
      })

      map.addLayer({
        id: 'estados-3d',
        type: 'fill-extrusion',
        source: 'estados',
        paint: {
          'fill-extrusion-color': ['case', ['boolean', ['feature-state', 'hover'], false], ['get', 'colorHover'], ['get', 'color']],
          'fill-extrusion-height': altura(conHover(28000, 2), conHover(5000, 2)),
          'fill-extrusion-opacity': 0.96,
          'fill-extrusion-vertical-gradient': true,
        },
      })

      map.addLayer({
        id: 'municipios-3d',
        type: 'fill-extrusion',
        source: 'municipios',
        paint: {
          'fill-extrusion-color': [
            'case',
            ['boolean', ['feature-state', 'seleccionado'], false],
            COLOR_SELECCION,
            ['boolean', ['feature-state', 'hover'], false],
            ['get', 'colorHover'],
            ['get', 'color'],
          ],
          'fill-extrusion-height': [
            'interpolate',
            ['linear'],
            ['zoom'],
            4,
            ['case', ['boolean', ['feature-state', 'seleccionado'], false], 90000, conHover(45000, 1.6)],
            8,
            ['case', ['boolean', ['feature-state', 'seleccionado'], false], 16000, conHover(8000, 1.6)],
            11,
            ['case', ['boolean', ['feature-state', 'seleccionado'], false], 4000, conHover(2000, 1.6)],
          ],
          'fill-extrusion-opacity': 0.97,
          'fill-extrusion-vertical-gradient': true,
        },
      })

      setListo(true)
    })

    // ---------- Qué hay bajo el cursor ----------
    // Se busca el punto geográfico en los polígonos (no con queryRenderedFeatures: con la cámara
    // inclinada, MapLibre detecta mal los polígonos 3D que quedan debajo de la cámara).
    const buscar = ({ lng, lat }) => {
      const p = [lng, lat]
      const sel = seleccionRef.current.estado
      if (sel) {
        const m = indiceMun.current?.(p)
        if (m) return { source: 'municipios', id: m.properties.cvegeo, f: m }
      }
      const e = indiceEst.current?.(p)
      if (e && e.properties.cve_ent !== sel) return { source: 'estados', id: e.properties.cve_ent, f: e }
      return null
    }

    const limpiarHover = () => {
      if (hover.current && map.getSource(hover.current.source)) map.setFeatureState(hover.current, { hover: false })
      hover.current = null
    }

    map.on('mousemove', (e) => {
      const hit = buscar(e.lngLat)
      if (!hit) {
        limpiarHover()
        setTooltip(null)
        map.getCanvas().style.cursor = ''
        return
      }
      if (hover.current?.id !== hit.id || hover.current?.source !== hit.source) {
        limpiarHover()
        hover.current = { source: hit.source, id: hit.id }
        map.setFeatureState(hover.current, { hover: true })
      }
      map.getCanvas().style.cursor = 'pointer'
      const texto = hit.source === 'municipios' ? hit.f.properties.nombre : nombreEntidad(hit.id)
      setTooltip({ x: e.point.x, y: e.point.y, texto })
    })
    map.on('mouseout', () => {
      limpiarHover()
      setTooltip(null)
    })

    // ---------- Selección ----------
    map.on('click', (e) => {
      const hit = buscar(e.lngLat)
      if (!hit) return
      limpiarHover()
      setTooltip(null)
      if (hit.source === 'municipios') {
        onSelectRef.current({ estado: hit.f.properties.cve_ent, municipio: hit.id })
      } else {
        onSelectRef.current({ estado: hit.id, municipio: null })
      }
    })

    return () => {
      marcador.current?.remove()
      map.remove()
    }
  }, [])

  // ---------- Datos de estados (con colores por región) ----------
  useEffect(() => {
    if (!listo || !estados) return
    indiceEst.current = crearIndice(estados)
    mapa.current.getSource('estados').setData({
      ...estados,
      features: estados.features.map((f) => {
        const base = colorEntidad(f.properties.cve_ent)
        return { ...f, properties: { ...f.properties, color: base, colorHover: mezclar(base, '#ffffff', 0.3) } }
      }),
    })
  }, [listo, estados])

  // ---------- Municipios del estado elegido ----------
  useEffect(() => {
    if (!listo) return
    const map = mapa.current
    if (!municipios || !seleccion.estado) {
      indiceMun.current = null
      map.getSource('municipios').setData(VACIO)
      return
    }
    indiceMun.current = crearIndice(municipios)
    const base = colorEntidad(seleccion.estado)
    map.getSource('municipios').setData({
      ...municipios,
      features: municipios.features.map((f) => {
        const i = (Number(f.properties.cve_mun) * 7) % TONOS.length
        const color = tono(base, i)
        return { ...f, properties: { ...f.properties, color, colorHover: mezclar(color, '#ffffff', 0.35) } }
      }),
    })
  }, [listo, municipios, seleccion.estado])

  // ---------- Estilo según el nivel (país / estado) ----------
  useEffect(() => {
    if (!listo) return
    const map = mapa.current
    const sel = seleccion.estado
    if (sel) {
      // Los demás estados en gris y bajos; el elegido se reemplaza por sus municipios
      map.setFilter('estados-3d', ['!=', ['get', 'cve_ent'], sel])
      map.setPaintProperty('estados-3d', 'fill-extrusion-color', [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        ['get', 'color'],
        GRIS,
      ])
      map.setPaintProperty('estados-3d', 'fill-extrusion-height', altura(conHover(8000, 3), conHover(1500, 3)))
    } else {
      map.setFilter('estados-3d', null)
      map.setPaintProperty('estados-3d', 'fill-extrusion-color', [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        ['get', 'colorHover'],
        ['get', 'color'],
      ])
      map.setPaintProperty('estados-3d', 'fill-extrusion-height', altura(conHover(28000, 2), conHover(5000, 2)))
    }
  }, [listo, seleccion.estado])

  // ---------- Municipio seleccionado (resaltado) ----------
  useEffect(() => {
    if (!listo || !seleccion.municipio) return
    const map = mapa.current
    const id = { source: 'municipios', id: seleccion.municipio }
    map.setFeatureState(id, { seleccionado: true })
    return () => {
      if (map.getSource('municipios')) map.setFeatureState(id, { seleccionado: false })
    }
  }, [listo, seleccion.municipio, municipios])

  // ---------- Cámara + pin ----------
  useEffect(() => {
    if (!listo || !estados) return
    const map = mapa.current
    const duration = reducirMovimiento() ? 0 : 1500
    const movil = map.getContainer().clientWidth < 640

    marcador.current?.remove()
    marcador.current = null

    const fEstado = seleccion.estado && estados.features.find((f) => f.properties.cve_ent === seleccion.estado)
    const fMun = seleccion.municipio && municipios?.features.find((f) => f.properties.cvegeo === seleccion.municipio)

    if (fMun) {
      map.fitBounds(bbox(fMun.geometry), { padding: movil ? 50 : 110, maxZoom: 10.5, pitch: 55, bearing: -18, duration })
      marcador.current = crearPin(`${fMun.properties.nombre}, ${nombreEntidad(seleccion.estado)}`)
        .setLngLat(puntoCentral(fMun.geometry))
        .addTo(map)
    } else if (fEstado) {
      map.fitBounds(bbox(fEstado.geometry), { padding: movil ? 30 : 60, pitch: 52, bearing: -14, duration })
    } else {
      // Con la cámara inclinada, el país queda pegado abajo: se acerca un poco y se sube en pantalla
      const cam = map.cameraForBounds(MEXICO, { padding: movil ? 8 : 20, bearing: -12 })
      const alto = map.getContainer().clientHeight
      map.easeTo({ center: cam.center, zoom: cam.zoom + 0.15, pitch: 48, bearing: -12, offset: [0, -alto * 0.12], duration })
    }
  }, [listo, estados, municipios, seleccion.estado, seleccion.municipio])

  return (
    <div className="relative h-full w-full overflow-hidden rounded-3xl bg-gradient-to-b from-celeste-soft via-slate-100 to-slate-200">
      {/* Cuadrícula decorativa de fondo */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(rgb(10 26 51 / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(10 26 51 / 0.05) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      {/* MapLibre fuerza position: relative en su contenedor, por eso el tamaño va explícito */}
      <div ref={contenedor} className="h-full w-full" />

      {tooltip && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] rounded-xl bg-navy px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-white shadow-lift"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.texto}
        </div>
      )}

      {!listo && (
        <div className="absolute inset-0 grid place-items-center text-sm font-medium text-slate-500">Cargando mapa 3D…</div>
      )}
    </div>
  )
}

/** Pin con etiqueta, como en la referencia ("Pachuca, Hidalgo"). */
function crearPin(texto) {
  const el = document.createElement('div')
  el.className = 'pointer-events-none flex flex-col items-center'
  el.innerHTML = `
    <div class="mb-1 flex items-center gap-1.5 rounded-xl bg-coral px-3 py-1.5 text-sm font-bold text-white shadow-lift ring-2 ring-white">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
      <span></span>
    </div>
    <div class="h-10 w-0.5 bg-gradient-to-b from-slate-500 to-slate-700"></div>
    <div class="-mt-1 size-3.5 rounded-full bg-sol ring-2 ring-white shadow"></div>`
  el.querySelector('span').textContent = texto
  return new Marker({ element: el, anchor: 'bottom' })
}

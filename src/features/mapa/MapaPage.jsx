import { useQuery } from '@tanstack/react-query'
import { ExternalLink, MapPin, Phone } from 'lucide-react'
import { useState } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { Card, DemoTag, inputClass, PageHeader, Spinner } from '@/components/ui'
import { CATEGORIAS, ESTADOS_MX } from '@/config/constants'
import { obtenerInstituciones } from './api'

const CENTRO_MX = [23.6345, -102.5528]

const TIPO_COLOR = {
  derechos_humanos: '#1fc8b4',
  justicia: '#0b1f3a',
  proteccion_infancia: '#5aa9e6',
  mediacion: '#f5a524',
  anticorrupcion: '#e5484d',
  apoyo_comunitario: '#8b5cf6',
}

/**
 * Módulo 4 · Red de apoyo (Pareja D)
 * Usa CircleMarker para evitar el problema de íconos de Leaflet con Vite.
 */
export default function MapaPage() {
  const [estado, setEstado] = useState('')
  const [tema, setTema] = useState('')

  const { data: lugares = [], isLoading, error } = useQuery({
    queryKey: ['instituciones', estado, tema],
    queryFn: () => obtenerInstituciones({ estado, tema }),
  })

  const conUbicacion = lugares.filter((l) => l.lat != null && l.lng != null)

  return (
    <div>
      <PageHeader icon={MapPin} accent="celeste" title="Red de apoyo" subtitle="Instituciones y espacios de mediación que pueden ayudarte." />

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <select value={estado} onChange={(e) => setEstado(e.target.value)} className={inputClass}>
          <option value="">Todo México</option>
          {ESTADOS_MX.map((e) => (
            <option key={e}>{e}</option>
          ))}
        </select>
        <select value={tema} onChange={(e) => setTema(e.target.value)} className={inputClass}>
          <option value="">Todos los temas</option>
          {CATEGORIAS.filter((c) => c.id !== 'sugerencia').map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="h-[420px] overflow-hidden rounded-2xl border border-slate-200 lg:h-[560px]">
          <MapContainer center={CENTRO_MX} zoom={5} className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {conUbicacion.map((l) => (
              <CircleMarker
                key={l.id}
                center={[l.lat, l.lng]}
                radius={9}
                pathOptions={{ color: '#fff', weight: 2, fillColor: TIPO_COLOR[l.tipo] ?? '#0b1f3a', fillOpacity: 0.9 }}
              >
                <Popup>
                  <b>{l.nombre}</b>
                  <br />
                  {l.direccion}
                  {l.telefono && (
                    <>
                      <br />
                      Tel. {l.telefono}
                    </>
                  )}
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>

        <div className="space-y-3 lg:max-h-[560px] lg:overflow-y-auto">
          {isLoading && <Spinner />}
          {error && <p className="text-sm text-alerta">{error.message}</p>}
          {!isLoading && lugares.length === 0 && <p className="text-sm text-slate-500">No hay lugares registrados con esos filtros.</p>}
          {lugares.map((l) => (
            <Card key={l.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-navy">{l.nombre}</h3>
                {l.es_demo && <DemoTag />}
              </div>
              <p className="text-xs text-slate-500">
                {l.municipio ? `${l.municipio}, ` : ''}
                {l.estado_mx}
              </p>
              {l.horario && <p className="mt-1 text-xs text-slate-600">{l.horario}</p>}
              <div className="mt-2 flex flex-wrap gap-3 text-sm">
                {l.telefono && (
                  <a href={`tel:${l.telefono.replaceAll(' ', '')}`} className="flex items-center gap-1 text-navy">
                    <Phone className="size-3.5" /> {l.telefono}
                  </a>
                )}
                {l.url && (
                  <a href={l.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-celeste hover:underline">
                    Sitio <ExternalLink className="size-3" />
                  </a>
                )}
              </div>
              {l.fuente && (
                <p className="mt-2 text-[11px] text-slate-400">
                  Fuente: {l.fuente}
                  {l.fecha_consulta && ` · consultado ${new Date(l.fecha_consulta).toLocaleDateString('es-MX')}`}
                </p>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

import { useQuery } from '@tanstack/react-query'
import { ExternalLink, Phone } from 'lucide-react'
import { DemoTag, Spinner } from '@/components/ui'
import { ENTIDADES, nombreEntidad } from '@/config/entidades'
import { obtenerInstituciones } from '../api'

/** Instituciones y espacios de apoyo del estado elegido (más las nacionales). */
export default function PanelRedApoyo({ cve }) {
  const estado = cve ? ENTIDADES[cve]?.estadoMx : undefined
  const { data: lugares = [], isLoading, error } = useQuery({
    queryKey: ['instituciones', estado ?? ''],
    queryFn: () => obtenerInstituciones({ estado }),
  })

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        {cve ? (
          <>
            Lugares que pueden ayudarte en <b className="text-navy">{nombreEntidad(cve)}</b>, además de las instituciones nacionales.
          </>
        ) : (
          'Instituciones y espacios de mediación. Elige un estado para ver los de tu zona.'
        )}
      </p>
      {isLoading && <Spinner />}
      {error && <p className="text-sm text-alerta">{error.message}</p>}
      {!isLoading && lugares.length === 0 && <p className="text-sm text-slate-500">Aún no hay lugares registrados aquí.</p>}
      {lugares.map((l) => (
        <div key={l.id} className="rounded-2xl border border-slate-200/80 bg-white p-4">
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
          {l.fuente && <p className="mt-2 text-[11px] text-slate-400">Fuente: {l.fuente}</p>}
        </div>
      ))}
    </div>
  )
}

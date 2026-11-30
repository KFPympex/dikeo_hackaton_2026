import { BadgeCheck, ExternalLink, Megaphone, TriangleAlert } from 'lucide-react'
import { Badge } from '@/components/ui'
import { fechaLarga } from '../electoral'

/**
 * "Rumbo a la elección" de un cargo:
 *   - Candidaturas oficiales (solo cuando la autoridad electoral las aprueba)
 *   - Si aún no hay: aspirantes, marcados como NO oficiales y con su fuente
 *   - Si no hay ninguno: se dice claramente
 * Datos en public/data/contendientes.json (captura del equipo con fuentes).
 */
export default function Contendientes({ cargo }) {
  const candidatos = cargo?.candidatos ?? []
  const aspirantes = cargo?.aspirantes ?? []

  return (
    <div className="space-y-2 rounded-xl border border-slate-200 p-3 text-xs">
      <p className="flex items-center gap-1.5 font-semibold text-navy">
        <Megaphone className="size-4 text-coral" /> Rumbo a la elección
        {cargo?.eleccion && <span className="font-normal text-slate-500">· {fechaLarga(cargo.eleccion)}</span>}
      </p>

      {candidatos.length > 0 ? (
        <>
          <p className="flex items-center gap-1 font-semibold text-turquesa-dark">
            <BadgeCheck className="size-3.5" /> Candidaturas oficiales
          </p>
          <ListaPersonas personas={candidatos} />
        </>
      ) : (
        <p className="text-slate-600">
          <b className="text-navy">Candidaturas oficiales:</b> aún no hay registro. Se publican cuando el{' '}
          <a href="https://www.ine.mx/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-semibold text-celeste hover:underline">
            INE <ExternalLink className="size-3" />
          </a>{' '}
          o el instituto electoral del estado las aprueba.
        </p>
      )}

      {candidatos.length === 0 && aspirantes.length > 0 && (
        <div className="space-y-1.5 rounded-lg bg-sol-soft/60 p-2">
          <p className="flex items-start gap-1 text-amber-800">
            <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
            <span>
              <b>Aspirantes (no oficial):</b> personas que buscan la candidatura en procesos internos de su partido, según medios.
              No son candidaturas registradas. Lista no exhaustiva.
            </span>
          </p>
          <ListaPersonas personas={aspirantes} />
        </div>
      )}

      {cargo?.nota && (
        <p className="text-slate-500">
          {cargo.nota}{' '}
          {cargo.nota_fuente_url && (
            <a href={cargo.nota_fuente_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-celeste hover:underline">
              Fuente <ExternalLink className="size-3" />
            </a>
          )}
        </p>
      )}

      {!cargo && <p className="text-slate-400">Aún no hay aspirantes ni candidaturas capturadas para este cargo.</p>}
    </div>
  )
}

function ListaPersonas({ personas }) {
  return (
    <ul className="space-y-1.5">
      {personas.map((p) => (
        <li key={p.nombre} className="rounded-lg bg-white p-2 ring-1 ring-slate-200">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-navy">{p.nombre}</span>
            {p.partido && <Badge>{p.partido}</Badge>}
          </div>
          {p.detalle && <p className="mt-0.5 text-slate-600">{p.detalle}</p>}
          {p.fuente_url && (
            <a href={p.fuente_url} target="_blank" rel="noreferrer" className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] text-celeste hover:underline">
              {p.fuente ?? 'Fuente'}
              {p.fecha && ` · ${p.fecha}`} <ExternalLink className="size-3" />
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}

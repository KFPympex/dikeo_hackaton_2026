import { CalendarClock, CircleCheck, ClipboardList, ExternalLink, Users } from 'lucide-react'
import { estatusElectoral, fechaLarga } from '../electoral'

/**
 * Estatus electoral de un cargo, solo con datos oficiales:
 *   1. En funciones (hasta cuándo)
 *   2. Próxima elección (o aviso de que ya se realizó)
 *   3. Candidaturas oficiales: se llenan solo cuando la autoridad electoral las aprueba
 * No se muestran aspirantes ni precandidaturas.
 */
export default function EstatusElectoral({ termino, estimado = false, sistemaIndigena = false, conCandidaturas = true }) {
  if (sistemaIndigena) {
    return (
      <div className="flex gap-2 rounded-xl bg-violeta-soft/60 p-3 text-xs text-navy">
        <Users className="mt-0.5 size-4 shrink-0 text-violeta" />
        <span>
          Este municipio elige a sus autoridades por <b>sistemas normativos indígenas</b> (usos y costumbres). La fecha y la
          forma de elección las define cada comunidad.
        </span>
      </div>
    )
  }

  const e = estatusElectoral(termino)
  if (!e) return null

  return (
    <ul className="space-y-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
      <li className="flex gap-2">
        <CircleCheck className="mt-0.5 size-4 shrink-0 text-turquesa-dark" />
        <span>
          <b className="text-navy">En funciones</b> · deja el cargo el {fechaLarga(e.termino)}
          {estimado && <span className="text-slate-400"> (estimado)</span>}
        </span>
      </li>
      <li className="flex gap-2">
        <CalendarClock className="mt-0.5 size-4 shrink-0 text-celeste" />
        {e.yaSeEligio ? (
          <span>
            <b className="text-navy">Ya se realizó la elección</b> ({fechaLarga(e.eleccion)}). Quien ganó toma posesión al terminar
            este periodo.
          </span>
        ) : (
          <span>
            <b className="text-navy">Próxima elección:</b> {fechaLarga(e.eleccion)}
            <span className="text-slate-400"> · primer domingo de junio; la fecha oficial la publica la autoridad electoral</span>
          </span>
        )}
      </li>
      {conCandidaturas && !e.yaSeEligio && (
        <li className="flex gap-2">
          <ClipboardList className="mt-0.5 size-4 shrink-0 text-slate-400" />
          <span>
            <b className="text-navy">Candidaturas oficiales:</b> aún no hay registro. Se publican cuando el{' '}
            <a href="https://www.ine.mx/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-semibold text-celeste hover:underline">
              INE <ExternalLink className="size-3" />
            </a>{' '}
            o el instituto electoral del estado las aprueba.
          </span>
        </li>
      )}
    </ul>
  )
}

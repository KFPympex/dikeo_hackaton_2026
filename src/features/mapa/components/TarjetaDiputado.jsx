import { ChevronDown, ExternalLink, Mail } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Badge, cx } from '@/components/ui'
import { enlacesSITL } from '../datos'

const iniciales = (nombre) =>
  nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()

/**
 * Tarjeta de un diputado federal. Muestra solo datos públicos institucionales
 * del SITL y enlaza a la ficha oficial. Estilo neutral para todos los partidos.
 */
export default function TarjetaDiputado({ diputado: d, destacado = false, abiertaInicial = false }) {
  const [abierta, setAbierta] = useState(abiertaInicial)
  const enlaces = enlacesSITL(d.id)
  const lugar = d.distrito ? `Distrito ${d.distrito}` : `Circunscripción ${d.circunscripcion}`

  return (
    <div className={cx('overflow-hidden rounded-2xl border bg-white transition', destacado ? 'border-turquesa shadow-soft' : 'border-slate-200/80')}>
      <button onClick={() => setAbierta((a) => !a)} className="flex w-full items-center gap-3 p-3 text-left hover:bg-slate-50" aria-expanded={abierta}>
        <div
          className={cx(
            'grid size-11 shrink-0 place-items-center rounded-full font-display text-sm font-bold',
            destacado ? 'bg-gradient-to-br from-turquesa to-celeste text-navy' : 'bg-slate-100 text-navy',
          )}
        >
          {iniciales(d.nombre)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-navy">{d.nombre}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
            <Badge>{d.partido}</Badge>
            <span className="text-xs text-slate-500">{lugar}</span>
          </div>
        </div>
        <ChevronDown className={cx('size-5 shrink-0 text-slate-400 transition', abierta && 'rotate-180')} />
      </button>

      <AnimatePresence initial={false}>
        {abierta && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="space-y-3 border-t border-slate-100 p-3 text-sm">
              <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
                <Dato titulo="Principio de elección" valor={d.principio} />
                <Dato titulo="Entidad" valor={d.entidad} />
                <Dato titulo={d.distrito ? 'Distrito' : 'Circunscripción'} valor={d.distrito ?? d.circunscripcion} />
                {d.curul && <Dato titulo="Curul" valor={d.curul} />}
                {d.suplente && <Dato titulo="Suplente" valor={d.suplente} className="col-span-2" />}
              </dl>

              {d.correo && (
                <a href={`mailto:${d.correo}`} className="flex items-center gap-1.5 font-medium break-all text-celeste hover:underline">
                  <Mail className="size-4 shrink-0" /> {d.correo}
                </a>
              )}

              {d.comisiones?.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-slate-500 uppercase">Comisiones</p>
                  <ul className="flex flex-wrap gap-1.5">
                    {d.comisiones.map((c) => (
                      <li key={c.nombre} className="rounded-lg bg-slate-50 px-2 py-1 text-xs text-slate-700 ring-1 ring-slate-200">
                        {c.nombre}
                        {c.cargo !== 'Integrante' && <b className="text-navy"> · {c.cargo}</b>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-500 uppercase">Trabajo legislativo (fuente oficial)</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    ['Ficha oficial', enlaces.ficha],
                    ['Iniciativas', enlaces.iniciativas],
                    ['Votaciones', enlaces.votaciones],
                    ['Asistencia', enlaces.asistencias],
                  ].map(([t, url]) => (
                    <a
                      key={t}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-1 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold text-navy hover:border-turquesa hover:bg-turquesa-soft"
                    >
                      {t} <ExternalLink className="size-3.5 text-slate-400" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Dato({ titulo, valor, className }) {
  return (
    <div className={className}>
      <dt className="text-[11px] font-semibold text-slate-400 uppercase">{titulo}</dt>
      <dd className="font-medium text-navy">{valor}</dd>
    </div>
  )
}

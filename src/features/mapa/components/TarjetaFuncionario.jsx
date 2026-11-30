import { ChevronDown, CircleHelp, ExternalLink } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Badge, cx } from '@/components/ui'

const iniciales = (nombre) =>
  nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()

/**
 * Tarjeta genérica para un cargo público (gobernador, presidencia municipal, diputación local).
 * Si `nombre` es null se muestra como "pendiente" con la explicación y un enlace oficial.
 *
 * props: cargo, nombre, partido, detalle, trayectoria[], fuente {texto, url}, enlaces [{texto, url}],
 *        pendiente (texto), destacado, abiertaInicial, children (p. ej. <EstatusElectoral/>)
 */
export default function TarjetaFuncionario({
  cargo,
  nombre,
  partido,
  detalle,
  trayectoria = [],
  fuente,
  enlaces = [],
  pendiente,
  destacado = false,
  abiertaInicial = false,
  children,
}) {
  const [abierta, setAbierta] = useState(abiertaInicial)

  return (
    <div className={cx('overflow-hidden rounded-2xl border bg-white', destacado ? 'border-turquesa shadow-soft' : 'border-slate-200/80')}>
      <button onClick={() => setAbierta((a) => !a)} className="flex w-full items-center gap-3 p-3 text-left hover:bg-slate-50" aria-expanded={abierta}>
        <div
          className={cx(
            'grid size-11 shrink-0 place-items-center rounded-full font-display text-sm font-bold',
            !nombre ? 'bg-slate-100 text-slate-400' : destacado ? 'bg-gradient-to-br from-turquesa to-celeste text-navy' : 'bg-slate-100 text-navy',
          )}
        >
          {nombre ? iniciales(nombre) : <CircleHelp className="size-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold text-slate-400 uppercase">{cargo}</p>
          <p className={cx('truncate font-semibold', nombre ? 'text-navy' : 'text-slate-400')}>{nombre ?? 'Dato pendiente de verificar'}</p>
          {(partido || detalle) && (
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              {partido && <Badge>{partido}</Badge>}
              {detalle && <span className="text-xs text-slate-500">{detalle}</span>}
            </div>
          )}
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
              {!nombre && pendiente && <p className="text-xs text-slate-500">{pendiente}</p>}

              {trayectoria.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-slate-500 uppercase">Trayectoria pública</p>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {trayectoria.map((t) => (
                      <li key={t} className="flex gap-1.5">
                        <span className="text-turquesa-dark">•</span> {t}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {children}

              {enlaces.length > 0 && (
                <div className="grid grid-cols-2 gap-1.5">
                  {enlaces.map(({ texto, url }) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-1 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold text-navy hover:border-turquesa hover:bg-turquesa-soft"
                    >
                      {texto} <ExternalLink className="size-3.5 shrink-0 text-slate-400" />
                    </a>
                  ))}
                </div>
              )}

              {fuente && (
                <p className="text-[11px] text-slate-400">
                  Fuente:{' '}
                  {fuente.url ? (
                    <a href={fuente.url} target="_blank" rel="noreferrer" className="underline hover:text-navy">
                      {fuente.texto}
                    </a>
                  ) : (
                    fuente.texto
                  )}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

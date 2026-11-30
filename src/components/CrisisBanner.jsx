import { Phone, TriangleAlert } from 'lucide-react'
import { LINEAS_EMERGENCIA } from '@/config/emergencia'

/**
 * Protocolo de crisis: se muestra cuando el orientador detecta riesgo
 * (violencia, abuso, autolesión). Debe aparecer ANTES que cualquier otra respuesta.
 */
export default function CrisisBanner() {
  return (
    <div role="alert" className="rounded-2xl border-2 border-alerta bg-red-50 p-4">
      <div className="flex items-center gap-2 font-bold text-alerta">
        <TriangleAlert className="size-5" />
        No estás solo/a. Si estás en peligro, pide ayuda ahora:
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {LINEAS_EMERGENCIA.map((linea) => (
          <li key={linea.telefono}>
            <a
              href={`tel:${linea.telefono.replaceAll(' ', '')}`}
              className="flex h-full flex-col rounded-xl bg-white p-3 shadow-sm hover:ring-2 hover:ring-alerta"
            >
              <span className="flex items-center gap-1.5 text-lg font-extrabold text-navy">
                <Phone className="size-4" /> {linea.telefono}
              </span>
              <span className="text-sm font-semibold">{linea.nombre}</span>
              <span className="text-xs text-slate-600">{linea.descripcion}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

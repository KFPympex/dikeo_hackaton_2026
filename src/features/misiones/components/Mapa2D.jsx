import { Lock, Medal } from 'lucide-react'
import { cx } from '@/components/ui'
import { ETIQUETA_ESTADO, ICONOS } from '../escena/iconos'
import { CAMINO, COLORES } from '../zonas'
import { Mascota } from '@/components/ui'

// Convierte coordenadas del mundo (x, z) a porcentaje dentro del recuadro
const MIN = -24
const MAX = 24
const pct = (v) => ((v - MIN) / (MAX - MIN)) * 100

/**
 * Alternativa 2D accesible: misma información y mismas acciones que el 3D,
 * para equipos sin WebGL o para quien prefiera una vista más sencilla.
 */
export default function Mapa2D({ zonas, actual, seleccion, onSeleccionar }) {
  const puntos = CAMINO.map(([x, z]) => `${pct(x)},${pct(z)}`).join(' ')
  const zonaActual = zonas[actual]

  return (
    <div className="absolute inset-0 overflow-clip bg-[#c4e7a0]">
      <div className="bg-dots absolute inset-0 opacity-30" />
      {/* Deja libres el encabezado de arriba y los controles de abajo */}
      <div className="absolute inset-x-6 top-[5.5rem] bottom-[9.5rem] mx-auto max-w-[640px]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
          {/* Río */}
          <rect x="-50" y={pct(-1)} width="200" height="6.6" fill="#6fc3ee" />
          <polyline points={puntos} fill="none" stroke="#fbf3e6" strokeWidth="16" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
          <polyline
            points={puntos}
            fill="none"
            stroke={COLORES.naranja}
            strokeWidth="9"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <ol className="absolute inset-0" aria-label="Zonas del mapa de misiones">
          {zonas.map((z) => {
            const Icono = ICONOS[z.icono]
            return (
              <li key={z.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${pct(z.pos[0])}%`, top: `${pct(z.pos[1])}%` }}>
                <button
                  type="button"
                  onClick={() => onSeleccionar(z.id)}
                  aria-pressed={seleccion === z.id}
                  className="group flex flex-col items-center gap-1 focus-visible:outline-none"
                >
                  <span
                    className={cx(
                      'relative grid size-14 place-items-center rounded-2xl text-white shadow-lift ring-4 transition group-hover:scale-105 group-focus-visible:ring-celeste',
                      z.estado === 'bloqueada' && 'bg-slate-400 ring-slate-200',
                      (z.estado === 'disponible' || z.estado === 'en_progreso') && 'pin-flota bg-dikeo-azul ring-dikeo-naranja',
                      z.estado === 'completada' && 'bg-gradient-to-br from-amber-300 to-amber-500 ring-white',
                      seleccion === z.id && 'scale-110',
                    )}
                  >
                    {z.estado === 'bloqueada' ? <Lock className="size-6" /> : z.estado === 'completada' ? <Medal className="size-7" /> : <Icono className="size-6" />}
                    <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-white text-xs font-extrabold text-dikeo-azul shadow">
                      {z.numero}
                    </span>
                  </span>
                  <span className="max-w-28 rounded-lg bg-white/95 px-2 py-0.5 text-center text-[11px] leading-tight font-bold text-navy shadow">
                    {z.nombre}
                    <span className="block text-[10px] font-semibold text-slate-500">
                      {ETIQUETA_ESTADO[z.estado]}
                      {z.estado === 'en_progreso' && ` · ${z.hechas}/${z.total}`}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        {/* DIKEO junto a la misión actual */}
        {zonaActual && (
          <div
            className="pointer-events-none absolute flex -translate-x-1/2 flex-col items-center transition-all duration-1000"
            style={{ left: `calc(${pct(zonaActual.puerta[0])}% - 3.2rem)`, top: `${pct(zonaActual.puerta[1])}%` }}
          >
            <Mascota pose="principal" className="size-14 drop-shadow-lg" />
          </div>
        )}
      </div>

    </div>
  )
}

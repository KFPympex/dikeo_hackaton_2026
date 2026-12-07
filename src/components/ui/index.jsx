/**
 * Componentes de interfaz compartidos. Úsenlos en vez de estilos sueltos
 * para que toda la app se vea igual de amigable.
 *
 *   import { Button, Card, Badge, PageHeader, Mascota, ACCENTS } from '@/components/ui'
 */
import { LoaderCircle } from 'lucide-react'
import Dikeo from '../Dikeo'

export const cx = (...classes) => classes.filter(Boolean).join(' ')

/**
 * Color de acento por módulo. Úsenlo para íconos, fondos suaves y bordes.
 *   orientador → turquesa · buzón → coral · juegos → violeta · mapa → celeste
 */
export const ACCENTS = {
  turquesa: { tile: 'from-turquesa to-celeste', soft: 'bg-turquesa-soft', text: 'text-turquesa-dark', ring: 'hover:border-turquesa' },
  coral: { tile: 'from-coral to-sol', soft: 'bg-coral-soft', text: 'text-coral', ring: 'hover:border-coral' },
  violeta: { tile: 'from-violeta to-celeste', soft: 'bg-violeta-soft', text: 'text-violeta', ring: 'hover:border-violeta' },
  celeste: { tile: 'from-celeste to-turquesa', soft: 'bg-celeste-soft', text: 'text-celeste', ring: 'hover:border-celeste' },
  sol: { tile: 'from-sol to-coral', soft: 'bg-sol-soft', text: 'text-amber-600', ring: 'hover:border-sol' },
}

// Botones "de juego": grandes, redondos y con una sombra que se hunde al tocarlos
const BUTTON_VARIANTS = {
  primary: 'btn-juego bg-dikeo-naranja text-white [--sombra:#9c4a1c]',
  secondary: 'btn-juego bg-dikeo-azul text-white [--sombra:#22356e]',
  outline: 'btn-juego border-2 border-dikeo-azul/15 bg-white text-dikeo-azul [--sombra:rgb(53_79_152/0.18)]',
  ghost: 'text-navy hover:bg-dikeo-azul/5',
  danger: 'btn-juego bg-coral text-white [--sombra:#c94535]',
  light: 'bg-white/15 text-white ring-2 ring-white/25 backdrop-blur hover:bg-white/25',
}

const BUTTON_SIZES = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-base',
  lg: 'px-7 py-4 text-lg',
}

export function Button({ variant = 'primary', size = 'md', loading = false, className, children, disabled, ...props }) {
  return (
    <button
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full font-display font-semibold tracking-wide',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-celeste',
        'disabled:pointer-events-none disabled:opacity-50',
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" />}
      {children}
    </button>
  )
}

export function Card({ className, children, ...props }) {
  return (
    <div className={cx('tarjeta p-5 sm:p-6', className)} {...props}>
      {children}
    </div>
  )
}

const BADGE_TONES = {
  default: 'bg-slate-100 text-slate-700',
  info: 'bg-celeste-soft text-navy',
  success: 'bg-turquesa-soft text-turquesa-dark',
  warning: 'bg-sol-soft text-amber-700',
  danger: 'bg-coral-soft text-coral',
  violeta: 'bg-violeta-soft text-violeta',
}

export function Badge({ tone = 'default', className, children }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', BADGE_TONES[tone], className)}>
      {children}
    </span>
  )
}

/** Encabezado de página con DIKEO asomándose. */
export function PageHeader({ title, subtitle, icon: Icon, accent = 'turquesa', pose = 'saluda', children }) {
  return (
    <header className={cx('relative mb-6 overflow-hidden rounded-[2rem] bg-gradient-to-br p-5 pr-28 text-white shadow-lift sm:p-7 sm:pr-40', ACCENTS[accent].tile)}>
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-60" />
      <Mascota pose={pose} className="absolute -right-2 -bottom-3 w-28 drop-shadow-xl sm:w-36" />
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {Icon && (
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/20 ring-2 ring-white/30 backdrop-blur [&>svg]:size-7">
              <Icon />
            </span>
          )}
          <div>
            <h1 className="text-3xl font-bold text-white drop-shadow-sm sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-1 max-w-xl text-white/90">{subtitle}</p>}
          </div>
        </div>
        {children}
      </div>
    </header>
  )
}

const POSES = {
  principal: '/img/dikeo-principal.webp',
  saluda: '/img/dikeo-saluda.webp',
  curioso: '/img/dikeo-curioso.webp',
  duerme: '/img/dikeo-duerme.webp',
}

/**
 * DIKEO. Poses: principal · saluda · curioso · duerme.
 * Se dibuja en SVG (nítido y animado); `imagen` usa las ilustraciones recortadas como respaldo.
 */
export function Mascota({ pose = 'principal', className, alt = '', imagen = false, animado = true }) {
  const clases = cx('pointer-events-none select-none', className)
  if (imagen) return <img src={POSES[pose] ?? POSES.principal} alt={alt} className={clases} draggable="false" />
  return <Dikeo pose={POSES[pose] ? pose : 'principal'} alt={alt} className={clases} animado={animado} />
}

/** Logo de DIKEO (letras y lupa con estrella). `light` usa letras blancas para fondos oscuros. */
export function Logo({ className, light = false }) {
  return (
    <img
      src={light ? '/img/dikeo-logo-blanco.webp' : '/img/dikeo-logo.webp'}
      alt="DIKEO"
      width="500"
      height="168"
      className={cx('h-10 w-auto select-none sm:h-11', className)}
      draggable="false"
    />
  )
}

export function Spinner({ label = 'Cargando…' }) {
  return (
    <div className="flex items-center gap-2 py-6 text-slate-500">
      <LoaderCircle className="size-5 animate-spin text-dikeo-naranja" />
      <span className="text-sm">{label}</span>
    </div>
  )
}

export function Field({ label, error, hint, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-navy">{label}</span>
      {children}
      {hint && !error && <span className="block text-xs text-slate-500">{hint}</span>}
      {error && <span className="block text-xs font-medium text-alerta">{error}</span>}
    </label>
  )
}

export const inputClass =
  'w-full rounded-2xl border-2 border-dikeo-azul/15 bg-white px-4 py-3 text-base font-semibold text-navy outline-none transition placeholder:text-slate-400 focus:border-dikeo-azul focus:ring-4 focus:ring-dikeo-azul/15'

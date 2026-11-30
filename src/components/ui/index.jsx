/**
 * Componentes de interfaz compartidos. Úsenlos en vez de estilos sueltos
 * para que los 4 módulos se vean como una sola app.
 *
 *   import { Button, Card, Badge, PageHeader, ACCENTS } from '@/components/ui'
 */
import { LoaderCircle, Scale } from 'lucide-react'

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

const BUTTON_VARIANTS = {
  primary: 'bg-turquesa text-navy shadow-glow hover:bg-turquesa-dark hover:-translate-y-0.5',
  secondary: 'bg-navy text-white hover:bg-navy-light hover:-translate-y-0.5',
  outline: 'border border-slate-200 bg-white text-navy shadow-soft hover:border-slate-300 hover:bg-slate-50',
  ghost: 'text-navy hover:bg-slate-100',
  danger: 'bg-coral text-white hover:brightness-95 hover:-translate-y-0.5',
  light: 'bg-white/10 text-white ring-1 ring-white/20 backdrop-blur hover:bg-white/20',
}

const BUTTON_SIZES = {
  sm: 'px-3.5 py-2 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
}

export function Button({ variant = 'primary', size = 'md', loading = false, className, children, disabled, ...props }) {
  return (
    <button
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celeste',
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
    <div className={cx('rounded-3xl border border-slate-200/70 bg-white p-5 shadow-soft sm:p-6', className)} {...props}>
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

/** Cuadro con degradado para íconos. */
export function IconTile({ icon: Icon, accent = 'turquesa', size = 'md', className }) {
  const sizes = { sm: 'size-9 rounded-xl [&>svg]:size-4', md: 'size-12 rounded-2xl [&>svg]:size-6', lg: 'size-14 rounded-2xl [&>svg]:size-7' }
  return (
    <div className={cx('grid shrink-0 place-items-center bg-gradient-to-br text-white shadow-soft', ACCENTS[accent].tile, sizes[size], className)}>
      <Icon />
    </div>
  )
}

export function PageHeader({ title, subtitle, icon, accent = 'turquesa', children }) {
  return (
    <header className={cx('relative mb-6 overflow-hidden rounded-3xl p-5 sm:p-7', ACCENTS[accent].soft)}>
      <div className={cx('pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-gradient-to-br opacity-20 blur-2xl', ACCENTS[accent].tile)} />
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {icon && <IconTile icon={icon} accent={accent} size="lg" />}
          <div>
            <h1 className="text-2xl font-extrabold text-navy sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-1 max-w-xl text-slate-600">{subtitle}</p>}
          </div>
        </div>
        {children}
      </div>
    </header>
  )
}

export function Logo({ className, light = false }) {
  return (
    <span className={cx('flex items-center gap-2.5', className)}>
      <span className="relative grid size-9 place-items-center rounded-xl bg-gradient-to-br from-turquesa to-celeste text-navy shadow-glow">
        <Scale className="size-5" strokeWidth={2.5} />
      </span>
      {/* Dikeo: de Diké (Δίκη), la justicia en la mitología griega */}
      <span className={cx('font-display text-2xl font-extrabold tracking-tight', light ? 'text-white' : 'text-navy')}>
        Dike<span className="text-gradient">o</span>
      </span>
    </span>
  )
}

/** Barras animadas tipo ondas de sonido (identidad de "alzar la voz"). */
export function SoundWave({ bars = 5, className }) {
  return (
    <span className={cx('inline-flex h-8 items-center gap-1', className)} aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className="h-full w-1.5 origin-center animate-wave rounded-full bg-gradient-to-t from-turquesa to-celeste"
          style={{ animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </span>
  )
}

/** Etiqueta para marcar funciones o datos demostrativos (no conectados a una fuente real). */
export function DemoTag({ children = 'Demostrativo' }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-dashed border-aviso px-2 py-0.5 text-[11px] font-semibold text-amber-700">
      {children}
    </span>
  )
}

export function Spinner({ label = 'Cargando…' }) {
  return (
    <div className="flex items-center gap-2 py-6 text-slate-500">
      <LoaderCircle className="size-5 animate-spin text-turquesa-dark" />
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
  'w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-turquesa focus:bg-white focus:ring-4 focus:ring-turquesa/15'

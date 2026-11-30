/**
 * Componentes de interfaz compartidos. Úsenlos en vez de estilos sueltos
 * para que los 4 módulos se vean como una sola app.
 *
 *   import { Button, Card, Badge, PageHeader } from '@/components/ui'
 */
import { LoaderCircle } from 'lucide-react'

const cx = (...classes) => classes.filter(Boolean).join(' ')

const BUTTON_VARIANTS = {
  primary: 'bg-turquesa text-navy hover:bg-turquesa-dark',
  secondary: 'bg-navy text-white hover:bg-navy-light',
  outline: 'border border-slate-300 bg-white text-navy hover:bg-slate-100',
  ghost: 'text-navy hover:bg-slate-100',
  danger: 'bg-alerta text-white hover:opacity-90',
}

export function Button({ variant = 'primary', loading = false, className, children, disabled, ...props }) {
  return (
    <button
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celeste',
        'disabled:cursor-not-allowed disabled:opacity-50',
        BUTTON_VARIANTS[variant],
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
    <div className={cx('rounded-2xl border border-slate-200 bg-white p-5 shadow-sm', className)} {...props}>
      {children}
    </div>
  )
}

const BADGE_TONES = {
  default: 'bg-slate-100 text-slate-700',
  info: 'bg-celeste-soft text-navy',
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-800',
  danger: 'bg-red-100 text-red-800',
}

export function Badge({ tone = 'default', className, children }) {
  return (
    <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', BADGE_TONES[tone], className)}>
      {children}
    </span>
  )
}

export function PageHeader({ title, subtitle, icon: Icon, children }) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        {Icon && (
          <div className="rounded-xl bg-navy p-2.5 text-turquesa">
            <Icon className="size-6" />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold text-navy">{title}</h1>
          {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
        </div>
      </div>
      {children}
    </header>
  )
}

/** Etiqueta para marcar funciones o datos demostrativos (no conectados a una fuente real). */
export function DemoTag({ children = 'Demostrativo' }) {
  return (
    <span className="inline-flex items-center rounded-full border border-dashed border-aviso px-2 py-0.5 text-xs font-medium text-amber-700">
      {children}
    </span>
  )
}

export function Spinner({ label = 'Cargando…' }) {
  return (
    <div className="flex items-center gap-2 text-slate-500">
      <LoaderCircle className="size-5 animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  )
}

export function Field({ label, error, hint, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-navy">{label}</span>
      {children}
      {hint && !error && <span className="block text-xs text-slate-500">{hint}</span>}
      {error && <span className="block text-xs text-alerta">{error}</span>}
    </label>
  )
}

export const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-celeste focus:ring-2 focus:ring-celeste/30'

import { Gamepad2, House, LogIn, LogOut, MapPin, Megaphone, MessageCircle, Phone, ShieldCheck, Sparkles } from 'lucide-react'
import { Suspense } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Logo, Spinner } from '@/components/ui'
import { AVISO_LEGAL } from '@/config/emergencia'
import { useAuth } from '@/context/AuthProvider'
import { isSupabaseConfigured } from '@/lib/supabase'

const NAV = [
  { to: '/', label: 'Inicio', icon: House, end: true },
  { to: '/orientador', label: 'Orientador', icon: MessageCircle },
  { to: '/buzon', label: 'Buzón', icon: Megaphone },
  { to: '/juegos', label: 'Juegos', icon: Gamepad2 },
  { to: '/mapa', label: 'Red de apoyo', icon: MapPin },
]

const desktopLink = ({ isActive }) =>
  `flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-navy text-white shadow-soft' : 'text-slate-600 hover:bg-slate-100 hover:text-navy'
  }`

export default function AppLayout() {
  const { user, role, profile, signOut } = useAuth()
  const canSeeAdmin = role === 'admin' || role === 'institucion'

  return (
    <div className="flex min-h-screen flex-col">
      {!isSupabaseConfigured && (
        <div className="bg-aviso px-4 py-2 text-center text-sm font-medium text-navy">
          Supabase no está configurado: copia <code>.env.example</code> a <code>.env.local</code> y reinicia.
        </div>
      )}

      {/* Barra superior translúcida */}
      <header className="sticky top-0 z-[1000] border-b border-slate-200/70 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" aria-label="Inicio">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={desktopLink}>
                <Icon className="size-4" /> {label}
              </NavLink>
            ))}
            {canSeeAdmin && (
              <NavLink to="/admin" className={desktopLink}>
                <ShieldCheck className="size-4" /> Admin
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2 text-sm">
            {user ? (
              <>
                <Link
                  to="/juegos"
                  className="flex items-center gap-1.5 rounded-full bg-violeta-soft px-3 py-1.5 font-semibold text-violeta"
                  title={profile?.alias ?? 'Tu progreso'}
                >
                  <Sparkles className="size-4" /> {profile?.xp ?? 0} XP
                </Link>
                {canSeeAdmin && (
                  <NavLink to="/admin" className="rounded-full p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Admin">
                    <ShieldCheck className="size-5" />
                  </NavLink>
                )}
                <button onClick={signOut} className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-navy" aria-label="Salir">
                  <LogOut className="size-5" />
                </button>
              </>
            ) : (
              <Link to="/login" className="flex items-center gap-1.5 rounded-full bg-navy px-4 py-2 font-semibold text-white hover:bg-navy-light">
                <LogIn className="size-4" /> Entrar
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 lg:pb-12">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="bg-navy pb-28 text-white/70 lg:pb-0">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-[1.5fr_1fr]">
          <div className="space-y-3">
            <Logo light />
            <p className="max-w-md text-sm">
              Una plataforma para que las juventudes conozcan sus derechos, sepan a quién acudir y participen en su
              comunidad. Alineada al ODS 16: Paz, Justicia e Instituciones Sólidas.
            </p>
            <p className="max-w-md text-xs text-white/50">{AVISO_LEGAL}</p>
          </div>
          <div className="space-y-2 rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
            <p className="font-display text-lg font-bold text-white">¿Estás en peligro?</p>
            <a href="tel:911" className="flex items-center gap-2 font-semibold text-turquesa hover:underline">
              <Phone className="size-4" /> Llama al 911
            </a>
            <a href="tel:089" className="flex items-center gap-2 text-sm hover:text-white">
              <Phone className="size-4" /> Denuncia anónima: 089
            </a>
          </div>
        </div>
      </footer>

      {/* Navegación inferior flotante (móvil) */}
      <nav className="fixed inset-x-3 bottom-3 z-[1000] grid grid-cols-5 rounded-3xl border border-white/60 bg-white/90 p-1.5 shadow-lift backdrop-blur-xl lg:hidden">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[10.5px] font-semibold transition ${
                isActive ? 'bg-navy text-white' : 'text-slate-500'
              }`
            }
          >
            <Icon className="size-5" />
            <span className="truncate">{label === 'Red de apoyo' ? 'Apoyo' : label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

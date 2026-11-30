import { Gamepad2, House, LogIn, LogOut, MapPin, Megaphone, MessageCircle, ShieldCheck } from 'lucide-react'
import { Suspense } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Spinner } from '@/components/ui'
import { APP_NAME } from '@/config/constants'
import { useAuth } from '@/context/AuthProvider'
import { isSupabaseConfigured } from '@/lib/supabase'

const NAV = [
  { to: '/', label: 'Inicio', icon: House, end: true },
  { to: '/orientador', label: 'Orientador', icon: MessageCircle },
  { to: '/buzon', label: 'Buzón', icon: Megaphone },
  { to: '/juegos', label: 'Juegos', icon: Gamepad2 },
  { to: '/mapa', label: 'Red de apoyo', icon: MapPin },
]

const linkClass = ({ isActive }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-white/10 text-turquesa' : 'text-white/80 hover:text-white'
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

      {/* Barra superior */}
      <header className="sticky top-0 z-[1000] bg-navy text-white shadow">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <span className="grid size-8 place-items-center rounded-lg bg-turquesa text-navy">📣</span>
            {APP_NAME}
          </NavLink>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={linkClass}>
                <Icon className="size-4" /> {label}
              </NavLink>
            ))}
            {canSeeAdmin && (
              <NavLink to="/admin" className={linkClass}>
                <ShieldCheck className="size-4" /> Admin
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-3 text-sm">
            {user ? (
              <>
                <span className="hidden text-white/80 sm:inline">
                  {profile?.alias ?? 'Tú'} · <b className="text-turquesa">{profile?.xp ?? 0} XP</b>
                </span>
                <button onClick={signOut} className="flex items-center gap-1 text-white/80 hover:text-white">
                  <LogOut className="size-4" /> Salir
                </button>
              </>
            ) : (
              <NavLink to="/login" className="flex items-center gap-1 text-white/80 hover:text-white">
                <LogIn className="size-4" /> Entrar
              </NavLink>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 md:pb-10">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>

      {/* Navegación inferior estilo app (solo móvil) */}
      <nav className="fixed inset-x-0 bottom-0 z-[1000] grid grid-cols-5 border-t border-slate-200 bg-white md:hidden">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? 'text-turquesa-dark' : 'text-slate-500'}`
            }
          >
            <Icon className="size-5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

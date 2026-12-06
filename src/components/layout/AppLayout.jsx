import { House, LogIn, LogOut, Map as MapIcon, Pause, Phone, ShieldCheck, Sparkles, Trophy } from 'lucide-react'
import { Suspense, useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useSearchParams } from 'react-router-dom'
import ChatDikeo from '@/components/ChatDikeo'
import { PreguntaEdad } from '@/components/SelectorEdad'
import { cx, Logo, Mascota, Spinner } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import { getJuego } from '@/features/juegos/catalogo'
import { useProgresoMisiones, useSincronizarInvitado } from '@/features/misiones/progreso'
import { ZONAS } from '@/features/misiones/zonas'
import { isSupabaseConfigured } from '@/lib/supabase'

const NAV = [
  { to: '/', label: 'Inicio', icon: House, end: true, color: 'bg-dikeo-azul' },
  { to: '/misiones', label: 'Misiones', icon: MapIcon, color: 'bg-dikeo-naranja' },
  { to: '/logros', label: 'Logros', icon: Trophy, color: 'bg-amber-500' },
]

export default function AppLayout() {
  const { user, signOut, esAdmin, pausada } = useAuth()
  const { xp } = useProgresoMisiones()
  useSincronizarInvitado()
  const { pathname } = useLocation()
  const [params] = useSearchParams()

  // Tema que se estudia (contexto para "Pregúntale a DIKEO")
  const juegoId = pathname.startsWith('/juegos/') ? pathname.split('/')[2] : null
  const juego = juegoId ? getJuego(juegoId) : null
  const zona = ZONAS.find((z) => z.id === (params.get('mision') ?? params.get('zona')))
  const tema = zona?.nombre ?? juego?.tema ?? null
  // El chat se oculta en el mapa 3D, en el login y en los juegos de pantalla amplia
  const enAdmin = pathname.startsWith('/admin')
  const mostrarChat = !pathname.startsWith('/misiones') && pathname !== '/login' && !enAdmin && juego?.ancho !== 'amplio' && !juego?.sinChat

  // Cada pantalla nueva empieza arriba
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      {!isSupabaseConfigured && (
        <div className="bg-aviso px-4 py-2 text-center text-sm font-bold text-navy">
          Supabase no está configurado: copia <code>.env.example</code> a <code>.env.local</code> y reinicia.
        </div>
      )}

      {/* Barra superior */}
      <header className="sticky top-0 z-[1000] border-b-2 border-white/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
          <Link to="/" aria-label="Inicio">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1.5 md:flex">
            {NAV.map(({ to, label, icon: Icon, end, color }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cx(
                    'flex items-center gap-2 rounded-full px-4 py-2 font-display text-base font-semibold transition',
                    isActive ? cx(color, 'text-white shadow-soft') : 'text-navy hover:bg-dikeo-azul/5',
                  )
                }
              >
                <Icon className="size-5" /> {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {esAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  cx(
                    'flex items-center gap-1.5 rounded-full px-3 py-1.5 font-display font-semibold ring-2 transition',
                    isActive ? 'bg-navy text-white ring-navy' : 'bg-white text-navy ring-navy/15 hover:bg-navy/5',
                  )
                }
                title="Panel de administración"
              >
                <ShieldCheck className="size-4" /> <span className="hidden sm:inline">Admin</span>
              </NavLink>
            )}
            <Link
              to="/logros"
              className="flex items-center gap-1.5 rounded-full bg-sol-soft px-3 py-1.5 font-display font-semibold text-amber-700 ring-2 ring-sol/30"
              title="Tu experiencia (XP)"
            >
              <Sparkles className="size-4" /> {xp} XP
            </Link>
            {user ? (
              <button onClick={signOut} className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-navy" aria-label="Salir">
                <LogOut className="size-5" />
              </button>
            ) : (
              <Link
                to="/login"
                className="btn-juego flex items-center gap-1.5 rounded-full bg-dikeo-azul px-4 py-2 font-display font-semibold text-white [--sombra:#22356e]"
              >
                <LogIn className="size-4" /> <span className="hidden sm:inline">Guardar progreso</span>
                <span className="sm:hidden">Entrar</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {pausada && (
        <div className="flex items-center justify-center gap-2 bg-slate-700 px-4 py-2 text-center text-sm font-semibold text-white">
          <Pause className="size-4 shrink-0" /> Tu cuenta está pausada: puedes jugar, pero no se guardan puntos. Pide ayuda a una persona adulta.
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-32 md:pb-12">
        <Suspense fallback={<Spinner label="Cargando…" />}>
          <Outlet />
        </Suspense>
      </main>

      {/* Pie: ayuda siempre visible */}
      <footer className="relative mt-6 overflow-hidden bg-dikeo-azul pb-32 text-white/80 md:pb-0">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 py-10 sm:grid-cols-[auto_1fr_auto]">
          <Mascota pose="duerme" className="hidden w-28 sm:block" />
          <div className="space-y-2">
            <Logo light />
            <p className="max-w-md text-sm">
              Un mundo de misiones para aprender tus derechos, a pedir ayuda y a construir la paz. Inspirado en el ODS 16:
              Paz, Justicia e Instituciones Sólidas.
            </p>
          </div>
          <div className="space-y-2 rounded-3xl bg-white/10 p-5 ring-2 ring-white/15">
            <p className="font-display text-xl font-semibold text-white">¿Necesitas ayuda ahora?</p>
            <p className="text-sm">Habla con una persona adulta de confianza o llama:</p>
            <a href="tel:911" className="flex items-center gap-2 font-display text-lg font-semibold text-sol hover:underline">
              <Phone className="size-4" /> 911 · Emergencias
            </a>
            <a href="tel:089" className="flex items-center gap-2 text-sm font-bold hover:text-white">
              <Phone className="size-4" /> 089 · Denuncia anónima
            </a>
          </div>
        </div>
      </footer>

      {/* Edad (la primera vez) y dudas con IA */}
      {pathname !== '/login' && !enAdmin && <PreguntaEdad />}
      {mostrarChat && <ChatDikeo tema={tema} />}

      {/* Navegación inferior (celular) */}
      <nav className="fixed inset-x-3 bottom-3 z-[1000] grid grid-cols-3 gap-1.5 rounded-[1.75rem] border-2 border-white bg-white/92 p-1.5 shadow-lift backdrop-blur-xl md:hidden">
        {NAV.map(({ to, label, icon: Icon, end, color }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cx(
                'flex flex-col items-center gap-0.5 rounded-[1.25rem] py-2 font-display text-sm font-semibold transition active:scale-95',
                isActive ? cx(color, 'text-white shadow-soft') : 'text-slate-500',
              )
            }
          >
            <Icon className="size-6" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

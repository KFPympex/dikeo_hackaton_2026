import { ChevronRight, Gamepad2, MapPin, Megaphone, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { APP_NAME, APP_SLOGAN } from '@/config/constants'
import { AVISO_LEGAL } from '@/config/emergencia'

const MODULOS = [
  {
    to: '/orientador',
    icon: MessageCircle,
    titulo: 'Orientador',
    texto: 'Cuéntanos qué te pasó, escribiendo o con tu voz. Te decimos qué derecho está en juego y qué hacer.',
  },
  {
    to: '/buzon',
    icon: Megaphone,
    titulo: 'Buzón ciudadano',
    texto: 'Reporta corrupción o problemas de tu comunidad, incluso de forma anónima, y sigue tu folio.',
  },
  {
    to: '/juegos',
    icon: Gamepad2,
    titulo: 'Juegos',
    texto: 'Aprende tus derechos y a resolver conflictos jugando. Gana XP e insignias.',
  },
  {
    to: '/mapa',
    icon: MapPin,
    titulo: 'Red de apoyo',
    texto: 'Encuentra instituciones y espacios de mediación cerca de ti.',
  },
]

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-navy-light to-celeste p-8 text-white md:p-12">
        <p className="text-sm font-semibold tracking-widest text-turquesa uppercase">{APP_SLOGAN}</p>
        <h1 className="mt-2 text-4xl font-extrabold md:text-5xl">{APP_NAME}</h1>
        <p className="mt-3 max-w-xl text-lg text-white/85">
          Conoce tus derechos, encuentra a quién acudir y participa en tu comunidad.
        </p>
        <Link
          to="/orientador"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-turquesa px-5 py-3 font-semibold text-navy hover:bg-turquesa-dark"
        >
          Me pasó algo injusto <ChevronRight className="size-4" />
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {MODULOS.map(({ to, icon: Icon, titulo, texto }) => (
          <Link
            key={to}
            to={to}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-turquesa hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-celeste-soft p-2.5 text-navy group-hover:bg-turquesa">
                <Icon className="size-6" />
              </div>
              <h2 className="text-lg font-bold text-navy">{titulo}</h2>
            </div>
            <p className="mt-3 text-sm text-slate-600">{texto}</p>
          </Link>
        ))}
      </section>

      <p className="text-center text-xs text-slate-500">{AVISO_LEGAL}</p>
    </div>
  )
}

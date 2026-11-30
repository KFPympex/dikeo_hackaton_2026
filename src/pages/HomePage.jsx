import { ArrowRight, BadgeCheck, CircleCheck, EyeOff, Gamepad2, Heart, MapPin, Megaphone, MessageCircle, Mic, Scale } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ACCENTS, cx, IconTile, SoundWave } from '@/components/ui'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08, ease: 'easeOut' } }),
}

const PASOS = [
  { n: '01', titulo: 'Conoce', texto: 'Entiende qué derecho está en juego, explicado sin palabras raras.', accent: 'turquesa' },
  { n: '02', titulo: 'Actúa', texto: 'Recibe tu ruta: a dónde ir, qué llevar y un escrito listo para presentar.', accent: 'coral' },
  { n: '03', titulo: 'Participa', texto: 'Reporta lo que pasa en tu comunidad y aprende jugando a construir paz.', accent: 'violeta' },
]

const MODULOS = [
  {
    to: '/orientador',
    icon: MessageCircle,
    accent: 'turquesa',
    titulo: 'Orientador con IA',
    texto: 'Cuéntale lo que pasó, escribiendo o con tu voz. Te dice qué derecho se violó y qué hacer.',
    visual: <VisualOrientador />,
  },
  {
    to: '/buzon',
    icon: Megaphone,
    accent: 'coral',
    titulo: 'Buzón ciudadano',
    texto: 'Reporta corrupción o problemas de tu colonia, de forma anónima si quieres, y sigue tu folio.',
    visual: <VisualBuzon />,
  },
  {
    to: '/juegos',
    icon: Gamepad2,
    accent: 'violeta',
    titulo: 'Juegos',
    texto: 'Aprende tus derechos y a resolver conflictos jugando. Gana XP e insignias.',
    visual: <VisualJuegos />,
  },
  {
    to: '/mapa',
    icon: MapPin,
    accent: 'celeste',
    titulo: 'Mapa 3D de tu comunidad',
    texto: 'Toca tu estado y tu municipio para conocer a tus diputados y encontrar apoyo cerca de ti.',
    visual: <VisualMapa />,
  },
]

export default function HomePage() {
  return (
    <div className="space-y-16 sm:space-y-20">
      {/* ---------- HERO ---------- */}
      <section className="relative overflow-hidden rounded-[2rem] bg-navy px-6 py-10 text-white sm:px-10 sm:py-14 lg:py-16">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-24 -left-24 size-80 rounded-full bg-turquesa/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 -bottom-32 size-96 rounded-full bg-violeta/30 blur-3xl" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <motion.div initial="hidden" animate="show" className="space-y-6">
            <motion.span
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-turquesa ring-1 ring-white/15"
            >
              <Scale className="size-3.5" /> ODS 16 · Paz, Justicia e Instituciones Sólidas
            </motion.span>

            <motion.h1 variants={fadeUp} custom={1} className="text-4xl leading-[1.05] font-extrabold sm:text-5xl lg:text-6xl">
              Tu voz <span className="text-gradient">cambia las cosas.</span>
            </motion.h1>

            <motion.p variants={fadeUp} custom={2} className="max-w-lg text-lg text-white/75">
              Conoce tus derechos, descubre a quién acudir y participa en tu comunidad. Sin rodeos, sin miedo y gratis.
            </motion.p>

            <motion.div variants={fadeUp} custom={3} className="flex flex-wrap gap-3">
              <Link
                to="/orientador"
                className="group inline-flex items-center gap-2 rounded-full bg-turquesa px-6 py-3.5 font-semibold text-navy shadow-glow transition hover:-translate-y-0.5 hover:bg-turquesa-dark"
              >
                Me pasó algo injusto <ArrowRight className="size-4 transition group-hover:translate-x-1" />
              </Link>
              <Link
                to="/juegos"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3.5 font-semibold text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20"
              >
                <Gamepad2 className="size-4" /> Aprender jugando
              </Link>
            </motion.div>

            <motion.ul variants={fadeUp} custom={4} className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/70">
              <li className="flex items-center gap-1.5">
                <EyeOff className="size-4 text-turquesa" /> Anónimo si quieres
              </li>
              <li className="flex items-center gap-1.5">
                <BadgeCheck className="size-4 text-turquesa" /> Basado en leyes mexicanas
              </li>
              <li className="flex items-center gap-1.5">
                <Heart className="size-4 text-turquesa" /> Gratis para jóvenes
              </li>
            </motion.ul>
          </motion.div>

          <HeroPreview />
        </div>
      </section>

      {/* ---------- CONOCE · ACTÚA · PARTICIPA ---------- */}
      <section>
        <SectionTitle kicker="Cómo funciona" title="Conoce. Actúa. Participa." />
        <div className="grid gap-4 md:grid-cols-3">
          {PASOS.map((p, i) => (
            <motion.div
              key={p.n}
              variants={fadeUp}
              custom={i}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white p-6 shadow-soft"
            >
              <span className={cx('font-display text-6xl font-extrabold opacity-15', ACCENTS[p.accent].text)}>{p.n}</span>
              <h3 className="-mt-6 text-2xl font-extrabold text-navy">{p.titulo}</h3>
              <p className="mt-2 text-slate-600">{p.texto}</p>
              <div className={cx('absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r', ACCENTS[p.accent].tile)} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------- MÓDULOS ---------- */}
      <section>
        <SectionTitle kicker="Todo en un solo lugar" title="Herramientas para alzar la voz" />
        <div className="grid gap-4 sm:grid-cols-2">
          {MODULOS.map((m, i) => (
            <motion.div key={m.to} variants={fadeUp} custom={i} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}>
              <Link
                to={m.to}
                className={cx(
                  'group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift',
                  ACCENTS[m.accent].ring,
                )}
              >
                <div className={cx('relative h-40 overflow-hidden', ACCENTS[m.accent].soft)}>{m.visual}</div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-3">
                    <IconTile icon={m.icon} accent={m.accent} size="sm" />
                    <h3 className="text-xl font-extrabold text-navy">{m.titulo}</h3>
                  </div>
                  <p className="mt-3 flex-1 text-slate-600">{m.texto}</p>
                  <span className={cx('mt-4 inline-flex items-center gap-1 text-sm font-bold', ACCENTS[m.accent].text)}>
                    Entrar <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------- CTA FINAL ---------- */}
      <motion.section
        variants={fadeUp}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-turquesa via-celeste to-violeta p-8 text-navy sm:p-12"
      >
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold sm:text-4xl">¿Viste algo que no está bien?</h2>
            <p className="mt-2 text-lg text-navy/80">Repórtalo en menos de 2 minutos. Tú decides si das tus datos.</p>
          </div>
          <Link
            to="/buzon"
            className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-navy-light"
          >
            <Megaphone className="size-4" /> Hacer un reporte
          </Link>
        </div>
      </motion.section>
    </div>
  )
}

function SectionTitle({ kicker, title }) {
  return (
    <div className="mb-6 text-center sm:mb-8">
      <p className="text-sm font-bold tracking-widest text-turquesa-dark uppercase">{kicker}</p>
      <h2 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">{title}</h2>
    </div>
  )
}

/* ---------- Vista previa animada del orientador (hero) ---------- */
function HeroPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: 2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.7, delay: 0.3, ease: 'easeOut' }}
      className="relative mx-auto w-full max-w-md"
    >
      <div className="animate-float space-y-3 rounded-[1.75rem] bg-white/95 p-4 text-navy shadow-2xl ring-1 ring-white/40 sm:p-5">
        <div className="flex items-center gap-3 rounded-2xl bg-navy px-4 py-3 text-white">
          <div className="grid size-9 place-items-center rounded-full bg-coral">
            <Mic className="size-4" />
          </div>
          <SoundWave bars={7} className="h-6" />
          <span className="ml-auto text-xs text-white/60">0:12</span>
        </div>
        <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-celeste-soft px-4 py-2.5 text-sm">
          Un policía me pidió dinero para no llevarme 😟
        </p>
        <div className="rounded-2xl border border-turquesa/40 bg-turquesa-soft/60 p-4">
          <p className="font-display text-sm font-bold">Tu ruta de acción</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            {['Eso se llama cohecho y es ilegal', 'Anota hora, lugar y número de patrulla', 'Puedes denunciarlo, incluso anónimo'].map((t) => (
              <li key={t} className="flex items-start gap-2">
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-turquesa-dark" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="absolute -top-4 -right-3 rotate-6 rounded-2xl bg-sol px-3 py-1.5 text-xs font-bold text-navy shadow-lift">+80 XP 🏆</div>
      <div className="absolute -bottom-4 -left-3 -rotate-3 rounded-2xl bg-white px-3 py-1.5 font-mono text-xs font-bold text-navy shadow-lift">
        Folio ALV-2026-00042
      </div>
    </motion.div>
  )
}

/* ---------- Mini ilustraciones de cada módulo ---------- */
function VisualOrientador() {
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2 px-6">
      <div className="ml-auto flex items-center gap-2 rounded-2xl rounded-br-md bg-white px-3 py-2 shadow-soft">
        <Mic className="size-4 text-coral" />
        <SoundWave bars={6} className="h-4" />
      </div>
      <div className="w-4/5 rounded-2xl rounded-bl-md bg-white px-3 py-2 text-xs text-slate-600 shadow-soft">
        Tienes derecho a no ser molestado sin motivo legal. Esto puedes hacer…
      </div>
    </div>
  )
}

function VisualBuzon() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="w-56 rotate-[-4deg] rounded-2xl bg-white p-4 shadow-lift transition duration-300 group-hover:rotate-0">
        <p className="text-[11px] font-semibold text-slate-400 uppercase">Tu folio</p>
        <p className="font-mono text-lg font-bold text-navy">ALV-2026-00042</p>
        <div className="mt-2 grid grid-cols-5 gap-1">
          {[1, 1, 1, 0, 0].map((on, i) => (
            <span key={i} className={cx('h-1.5 rounded-full', on ? 'bg-coral' : 'bg-slate-200')} />
          ))}
        </div>
        <p className="mt-1.5 text-[11px] font-semibold text-coral">Canalizado</p>
      </div>
    </div>
  )
}

function VisualJuegos() {
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-3">
      {['⚖️', '🧭', '🕊️'].map((e, i) => (
        <div
          key={e}
          className={cx(
            'grid size-16 place-items-center rounded-2xl bg-white text-3xl shadow-lift transition duration-300',
            i === 1 ? '-translate-y-2 group-hover:-translate-y-4' : 'group-hover:-translate-y-1',
          )}
        >
          {e}
        </div>
      ))}
      <div className="absolute right-5 bottom-4 left-5 h-2 overflow-hidden rounded-full bg-white">
        <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-violeta to-celeste" />
      </div>
    </div>
  )
}

function VisualMapa() {
  const pins = [
    ['22%', '35%'],
    ['48%', '58%'],
    ['70%', '30%'],
    ['82%', '64%'],
    ['35%', '72%'],
  ]
  return (
    <div className="absolute inset-0">
      <svg className="absolute inset-0 size-full text-celeste/25" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
        <path d="M0 70 Q 25 40 50 60 T 100 45" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M0 30 Q 30 55 60 30 T 100 70" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      {pins.map(([left, top], i) => (
        <span key={i} className="absolute -translate-x-1/2 -translate-y-full" style={{ left, top }}>
          <MapPin
            className={cx('size-7 drop-shadow transition duration-300 group-hover:-translate-y-1', i % 2 ? 'text-turquesa-dark' : 'text-navy')}
            fill="white"
          />
        </span>
      ))}
    </div>
  )
}

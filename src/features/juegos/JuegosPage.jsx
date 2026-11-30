import { ArrowRight, Gamepad2, Lock, Sparkles, Trophy } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ACCENTS, Badge, cx, PageHeader } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import { INSIGNIAS, JUEGOS } from './catalogo'

const ESTADO_BADGE = {
  listo: null,
  en_construccion: <Badge tone="warning">En construcción</Badge>,
  extra: (
    <Badge tone="violeta">
      <Sparkles className="size-3" /> Con IA
    </Badge>
  ),
}

/**
 * Módulo 3 · Juegos (Pareja C)
 */
export default function JuegosPage() {
  const { user, profile } = useAuth()
  const xp = profile?.xp ?? 0
  const siguiente = INSIGNIAS.find((i) => i.xp > xp)
  const anterior = [...INSIGNIAS].reverse().find((i) => i.xp <= xp)
  const base = anterior?.xp ?? 0
  const progreso = siguiente ? Math.round(((xp - base) / (siguiente.xp - base)) * 100) : 100

  return (
    <div>
      <PageHeader icon={Gamepad2} accent="violeta" title="Juegos" subtitle="Aprende tus derechos y a resolver conflictos jugando." />

      {/* Tarjeta de progreso */}
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-7">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -top-20 -right-10 size-64 rounded-full bg-violeta/40 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-[auto_1fr]">
          <div className="flex items-center gap-4">
            <div className="grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-sol to-coral shadow-lift">
              <Trophy className="size-8 text-white" />
            </div>
            <div>
              <p className="font-display text-4xl font-extrabold">
                {xp} <span className="text-xl text-white/60">XP</span>
              </p>
              <p className="text-sm text-white/70">
                {user ? (anterior ? `${anterior.emoji} ${anterior.nombre}` : 'Juega para ganar tu primera insignia') : (
                  <Link to="/login" className="font-semibold text-turquesa hover:underline">
                    Inicia sesión para guardar tu XP
                  </Link>
                )}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {siguiente && (
              <div>
                <div className="mb-1.5 flex justify-between text-sm text-white/70">
                  <span>
                    Siguiente: {siguiente.emoji} <b className="text-white">{siguiente.nombre}</b>
                  </span>
                  <span>{siguiente.xp} XP</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-turquesa via-celeste to-violeta"
                    initial={{ width: 0 }}
                    animate={{ width: `${progreso}%` }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                  />
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {INSIGNIAS.map((ins) => {
                const ganada = xp >= ins.xp
                return (
                  <span
                    key={ins.nombre}
                    title={`${ins.nombre} · ${ins.xp} XP`}
                    className={cx(
                      'flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold',
                      ganada ? 'bg-white text-navy' : 'bg-white/5 text-white/40 ring-1 ring-white/10',
                    )}
                  >
                    {ganada ? ins.emoji : <Lock className="size-3" />} {ins.nombre}
                  </span>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Juegos */}
      <div className="grid gap-5 sm:grid-cols-2">
        {JUEGOS.map((j, i) => {
          const a = ACCENTS[j.accent ?? 'violeta']
          return (
            <motion.div
              key={j.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.4 }}
            >
              <Link
                to={`/juegos/${j.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <div className={cx('relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br', a.tile)}>
                  <div className="bg-dots absolute inset-0 opacity-40" />
                  <span className="relative text-6xl drop-shadow-lg transition duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    {j.emoji}
                  </span>
                  <div className="absolute top-3 right-3">{ESTADO_BADGE[j.estado]}</div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className={cx('text-xs font-bold tracking-wide uppercase', a.text)}>{j.tema}</p>
                  <h2 className="mt-1 text-xl font-extrabold text-navy">{j.titulo}</h2>
                  <p className="mt-1 flex-1 text-sm text-slate-600">{j.descripcion}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="flex items-center gap-1 rounded-full bg-sol-soft px-2.5 py-1 text-xs font-bold text-amber-700">
                      <Sparkles className="size-3" /> hasta {j.xpMax} XP
                    </span>
                    <span className="flex items-center gap-1 text-sm font-bold text-navy">
                      Jugar <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

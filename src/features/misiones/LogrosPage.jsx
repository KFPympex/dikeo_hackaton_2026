import { Check, Gamepad2, Lock, Medal, Play, RotateCcw, Sparkles, Star, Trophy } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ACCENTS, cx, Mascota, PageHeader } from '@/components/ui'
import { BotonesEdad } from '@/components/SelectorEdad'
import { useAuth } from '@/context/AuthProvider'
import { INSIGNIAS } from '@/features/juegos/catalogo'
import { ICONOS } from './escena/iconos'
import { useProgresoMisiones } from './progreso'
import { NIVELES, nivelPorXp } from './zonas'
import { IconoDato } from '@/components/Icono'

/** Estrellas de una misión según su mejor resultado. */
function estrellas(r) {
  if (!r) return 0
  const p = r.score / r.total
  return p >= 0.9 ? 3 : p >= 0.75 ? 2 : p >= 0.6 ? 1 : 0
}

/** Logros: nivel, medallas de zona, insignias y el resultado de cada misión. */
export default function LogrosPage() {
  const { user, edad, setEdad } = useAuth()
  const { zonas, xp, completadas, misionesHechas, misionesTotales, resultados } = useProgresoMisiones()
  const nivel = nivelPorXp(xp)
  const totalEstrellas = zonas.flatMap((z) => z.misiones).reduce((s, m) => s + estrellas(resultados[m.id]), 0)

  return (
    <div className="space-y-6">
      <PageHeader icon={Trophy} accent="sol" pose="principal" title="Mis logros" subtitle="Todo lo que has conseguido en la ciudad de DIKEO." />

      {/* ---------- Nivel ---------- */}
      <section className="tarjeta relative overflow-hidden p-5 sm:p-7">
        <div className="grid items-center gap-5 sm:grid-cols-[auto_1fr]">
          <div className="relative mx-auto grid size-32 place-items-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
              <circle cx="50" cy="50" r="44" fill="none" stroke="#eef1f8" strokeWidth="10" />
              <motion.circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="url(#gradNivel)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 44}
                initial={{ strokeDashoffset: 2 * Math.PI * 44 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 44 * (1 - Math.max(nivel.avance, 0.02)) }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
              />
              <defs>
                <linearGradient id="gradNivel" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ffb83d" />
                  <stop offset="1" stopColor="#ce6d33" />
                </linearGradient>
              </defs>
            </svg>
            <div className="text-center">
              <p className="font-display text-xs font-semibold tracking-wide text-slate-400 uppercase">Nivel</p>
              <p className="font-display text-5xl leading-none font-bold text-dikeo-azul">{nivel.numero}</p>
            </div>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-navy">{nivel.titulo}</p>
            <p className="mt-1 flex items-center gap-1.5 font-display text-xl font-semibold whitespace-nowrap text-amber-600">
              <Sparkles className="size-5" /> {xp} XP
            </p>
            {nivel.siguiente && (
              <p className="text-sm font-bold text-slate-400">
                Te faltan {nivel.siguiente.xp - xp} XP para ser «{nivel.siguiente.titulo}»
              </p>
            )}
            <ol className="mt-4 flex flex-wrap gap-1.5">
              {NIVELES.map((n, i) => (
                <li
                  key={n.titulo}
                  className={cx(
                    'rounded-full px-3 py-1 font-display text-xs font-semibold',
                    i < nivel.numero ? 'bg-dikeo-azul text-white' : 'bg-slate-100 text-slate-400',
                  )}
                >
                  {i + 1}. {n.titulo}
                </li>
              ))}
            </ol>
            {!user && (
              <p className="mt-4 rounded-2xl bg-dikeo-naranja-soft px-4 py-3 text-sm text-navy">
                Tus logros se guardan en este dispositivo.{' '}
                <Link to="/login" className="font-bold text-dikeo-naranja hover:underline">
                  Guárdalos en una cuenta
                </Link>{' '}
                (pide ayuda a una persona adulta).
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Edad ---------- */}
      <section className="tarjeta p-5 sm:p-6">
        <h2 className="text-2xl font-bold text-navy">Mi edad</h2>
        <p className="mb-3 text-sm">DIKEO usa tu edad para adaptar las preguntas y sus respuestas. Puedes cambiarla cuando quieras.</p>
        <BotonesEdad valor={edad} onElegir={setEdad} />
      </section>

      {/* ---------- Números ---------- */}
      <section className="grid grid-cols-3 gap-3">
        {[
          { valor: `${completadas}/${zonas.length}`, etiqueta: 'Medallas', icono: Medal, tono: 'bg-amber-400' },
          { valor: `${misionesHechas}/${misionesTotales}`, etiqueta: 'Misiones', icono: Check, tono: 'bg-turquesa' },
          { valor: totalEstrellas, etiqueta: 'Estrellas', icono: Star, tono: 'bg-dikeo-naranja' },
        ].map(({ valor, etiqueta, icono: Icono, tono }) => (
          <div key={etiqueta} className="tarjeta flex flex-col items-center gap-1 p-3 text-center">
            <span className={cx('grid size-11 place-items-center rounded-2xl text-white shadow-soft', tono)}>
              <Icono className="size-5" />
            </span>
            <span className="font-display text-2xl leading-none font-bold text-navy">{valor}</span>
            <span className="text-xs font-bold text-slate-500">{etiqueta}</span>
          </div>
        ))}
      </section>

      {/* ---------- Medallas de zona ---------- */}
      <section>
        <h2 className="mb-3 text-2xl font-bold text-navy">Medallas de la ciudad</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {zonas.map((z, i) => {
            const Icono = ICONOS[z.icono]
            const ganada = z.estado === 'completada'
            return (
              <motion.li
                key={z.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.06 }}
                className={cx('flex flex-col items-center rounded-[1.75rem] p-4 text-center', ganada ? 'tarjeta' : 'bg-slate-100')}
              >
                <span className="relative">
                  <span
                    className={cx(
                      'grid size-20 place-items-center rounded-full ring-6',
                      ganada ? 'bg-gradient-to-br from-amber-300 to-amber-500 text-white ring-amber-100' : 'bg-slate-200 text-slate-400 ring-slate-50',
                    )}
                  >
                    {ganada ? <Icono className="size-9 drop-shadow" /> : <Lock className="size-7" />}
                  </span>
                  {ganada && (
                    <span className="absolute -top-1 -right-1 grid size-8 place-items-center rounded-full bg-white text-amber-500 shadow-soft">
                      <Medal className="size-5" />
                    </span>
                  )}
                </span>
                <span className={cx('mt-3 font-display text-base leading-tight font-semibold', ganada ? 'text-navy' : 'text-slate-400')}>{z.nombre}</span>
                <span className="text-xs font-bold text-slate-400">{ganada ? '¡Conseguida!' : `${z.hechas}/${z.total} misiones`}</span>
              </motion.li>
            )
          })}
        </ul>
      </section>

      {/* ---------- Insignias por XP ---------- */}
      <section className="tarjeta p-5 sm:p-6">
        <h2 className="mb-3 text-2xl font-bold text-navy">Insignias</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {INSIGNIAS.map((ins) => {
            const ganada = xp >= ins.xp
            return (
              <li
                key={ins.nombre}
                className={cx('flex items-center gap-3 rounded-3xl p-3', ganada ? 'bg-sol-soft ring-2 ring-sol/40' : 'bg-slate-50 ring-2 ring-slate-100')}
              >
                <span className={cx('grid size-12 shrink-0 place-items-center rounded-full text-2xl', ganada ? 'bg-white shadow-soft' : 'bg-slate-200')}>
                  {ganada ? <IconoDato n={ins.icono} className="size-6 text-amber-500" /> : <Lock className="size-5 text-slate-400" />}
                </span>
                <span>
                  <span className={cx('block font-display leading-tight font-semibold', ganada ? 'text-navy' : 'text-slate-400')}>{ins.nombre}</span>
                  <span className="text-xs font-bold text-slate-400">{ganada ? '¡Ganada!' : `${ins.xp} XP`}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </section>

      {/* ---------- Misiones ---------- */}
      <section>
        <h2 className="mb-3 text-2xl font-bold text-navy">Todas las misiones</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {zonas.map((z) => {
            const a = ACCENTS[z.acento]
            const Icono = ICONOS[z.icono]
            const bloqueada = z.estado === 'bloqueada'
            return (
              <div key={z.id} className={cx('overflow-hidden rounded-[1.75rem]', bloqueada ? 'bg-slate-100' : 'tarjeta')}>
                <div className={cx('flex items-center gap-3 px-5 py-3 text-white', bloqueada ? 'bg-slate-300' : cx('bg-gradient-to-r', a.tile))}>
                  {bloqueada ? <Lock className="size-5" /> : <Icono className="size-5" />}
                  <p className="font-display text-lg font-semibold">
                    Zona {z.numero} · {z.nombre}
                  </p>
                </div>
                <ul className="divide-y-2 divide-slate-100 px-2">
                  {z.juegoPendiente && (
                    <li className="flex items-center gap-3 px-3 py-3 text-slate-400">
                      <Gamepad2 className="size-6 shrink-0" />
                      <span className="font-display font-semibold">Juego de la lección · ¡muy pronto!</span>
                    </li>
                  )}
                  {z.misiones.map((m) => {
                    const r = resultados[m.id]
                    const n = estrellas(r)
                    return (
                      <li key={m.id} className="flex items-center gap-3 px-3 py-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100"><IconoDato n={m.icono} className={cx('size-5', bloqueada ? 'text-slate-300' : 'text-dikeo-azul')} /></span>
                        <span className="min-w-0 flex-1">
                          <span className={cx('block truncate font-display font-semibold', bloqueada ? 'text-slate-400' : 'text-navy')}>
                            {m.principal && (
                              <span className="mr-1.5 rounded-full bg-dikeo-azul px-2 py-0.5 align-middle text-[10px] text-white">JUEGO</span>
                            )}
                            {m.titulo}
                          </span>
                          <span className="flex items-center gap-0.5" aria-label={`${n} de 3 estrellas`}>
                            {[1, 2, 3].map((k) => (
                              <Star key={k} className={cx('size-4', k <= n ? 'fill-sol text-sol' : 'text-slate-300')} />
                            ))}
                            {r && <span className="ml-1.5 text-xs font-bold text-slate-400">mejor: {r.score}/{r.total}</span>}
                          </span>
                        </span>
                        {m.bloqueada && !bloqueada && <Lock className="size-5 shrink-0 text-slate-300" aria-label="Bloqueada" />}
                        {!m.bloqueada && (
                          <Link
                            to={`/juegos/${m.id}?mision=${z.id}`}
                            className={cx(
                              'btn-juego grid size-11 shrink-0 place-items-center rounded-full text-white',
                              m.hecha ? 'bg-dikeo-azul [--sombra:#22356e]' : 'bg-dikeo-naranja [--sombra:#9c4a1c]',
                            )}
                            aria-label={m.hecha ? `Repetir ${m.titulo}` : `Jugar ${m.titulo}`}
                          >
                            {m.hecha ? <RotateCcw className="size-5" /> : <Play className="size-5 fill-white" />}
                          </Link>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
      </section>

      <div className="flex justify-center pt-2">
        <Mascota pose="saluda" className="w-28" />
      </div>
    </div>
  )
}

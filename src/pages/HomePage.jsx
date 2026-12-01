import { ArrowRight, Check, Lock, Map as MapIcon, Medal, Phone, Play, Sparkles, Star } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ACCENTS, cx, Mascota } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import { INSIGNIAS } from '@/features/juegos/catalogo'
import { ICONOS } from '@/features/misiones/escena/iconos'
import { useProgresoMisiones } from '@/features/misiones/progreso'
import { CONSEJOS, nivelPorXp } from '@/features/misiones/zonas'
import { IconoDato } from '@/components/Icono'

const aparecer = (i = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: i * 0.08, duration: 0.45, ease: 'easeOut' },
})

/** Inicio: tu progreso, la misión que sigue, zonas, insignias y un consejo. */
export default function HomePage() {
  const { profile } = useAuth()
  const { zonas, actual, completadas, todoCompleto, xp, misionesHechas, misionesTotales, cargando } = useProgresoMisiones()
  const nivel = nivelPorXp(xp)
  const zona = zonas[actual]
  const empezando = misionesHechas === 0
  const consejo = CONSEJOS[new Date().getDate() % CONSEJOS.length]
  const nombre = profile?.alias && profile.alias !== 'Anónimo' ? profile.alias : null

  return (
    <div className="space-y-6">
      {/* ---------- Bienvenida ---------- */}
      <motion.section
        {...aparecer()}
        className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-[#4f6fd0] via-dikeo-azul to-[#2a3f86] px-5 pt-6 pb-6 text-white shadow-lift sm:px-9 sm:py-10"
      >
        <Decoracion />
        <div className="relative grid items-center gap-4 md:grid-cols-[1.2fr_1fr]">
          <div className="order-2 md:order-1">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-display text-sm font-semibold ring-2 ring-white/20">
              <Star className="size-4 fill-sol text-sol" /> Nivel {nivel.numero} · {nivel.titulo}
            </p>
            <h1 className="mt-3 text-4xl leading-[1.05] font-bold sm:text-5xl lg:text-6xl">
              {empezando ? '¡Hola' : '¡Qué bueno verte'}
              {nombre ? `, ${nombre}` : ''}!
            </h1>
            <p className="mt-3 max-w-md text-lg text-white/90">
              {todoCompleto
                ? '¡Completaste todas las misiones! Eres un verdadero Guardián/a de DIKEO.'
                : empezando
                  ? 'Soy DIKEO. Acompáñame por la ciudad: completa misiones, gana XP y aprende tus derechos jugando.'
                  : `Vas en la zona ${zona?.numero}: ${zona?.nombre}. ¡Sigamos!`}
            </p>

            {/* Barra de nivel */}
            <div className="mt-5 max-w-md">
              <div className="mb-1.5 flex justify-between font-display text-sm">
                <span className="flex items-center gap-1">
                  <Sparkles className="size-4 text-sol" /> {xp} XP
                </span>
                <span className="text-white/75">{nivel.siguiente ? `Nivel ${nivel.numero + 1}: ${nivel.siguiente.xp} XP` : '¡Nivel máximo!'}</span>
              </div>
              <div className="h-4 overflow-hidden rounded-full bg-white/15 p-0.5 ring-2 ring-white/20">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-sol to-dikeo-naranja"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(nivel.avance * 100, 4)}%` }}
                  transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={zona && !todoCompleto ? `/misiones?zona=${zona.id}` : '/misiones'}
                className="btn-juego inline-flex items-center gap-2 rounded-full bg-dikeo-naranja px-7 py-4 font-display text-xl font-semibold text-white [--sombra:#9c4a1c]"
              >
                <Play className="size-5 fill-white" />
                {todoCompleto ? 'Volver a jugar' : empezando ? '¡Empezar aventura!' : 'Continuar misión'}
              </Link>
              <Link
                to="/misiones"
                className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-4 font-display text-lg font-semibold ring-2 ring-white/25 transition hover:bg-white/25"
              >
                <MapIcon className="size-5" /> Ver mapa
              </Link>
            </div>
          </div>

          <div className="relative order-1 mx-auto w-44 sm:w-56 md:order-2 md:w-72">
            <div className="absolute inset-x-6 bottom-1 h-6 rounded-[50%] bg-black/25 blur-md" />
            <Mascota pose={todoCompleto ? 'saluda' : 'principal'} alt="DIKEO, la mascota" className="animate-rebote relative w-full drop-shadow-2xl" />
            <Globo className="absolute -top-2 -left-10 sm:-left-16">{todoCompleto ? '¡Lo lograste!' : empezando ? '¡Vamos juntos!' : '¡Tú puedes!'}</Globo>
          </div>
        </div>
      </motion.section>

      {/* ---------- Resumen ---------- */}
      <motion.section {...aparecer(1)} className="grid grid-cols-3 gap-3">
        <Dato icono={MapIcon} valor={`${completadas}/${zonas.length}`} etiqueta="Zonas" tono="bg-dikeo-azul" />
        <Dato icono={Check} valor={`${misionesHechas}/${misionesTotales}`} etiqueta="Misiones" tono="bg-turquesa" />
        <Dato icono={Sparkles} valor={xp} etiqueta="XP" tono="bg-sol" />
      </motion.section>

      {/* ---------- Tu viaje ---------- */}
      <motion.section {...aparecer(2)}>
        <Titulo accion={{ to: '/misiones', texto: 'Ir al mapa' }}>Tu viaje por la ciudad</Titulo>
        <ol className="sin-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pt-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0">
          {(cargando ? [] : zonas).map((z) => (
            <li key={z.id} className="w-40 shrink-0 snap-start sm:w-auto">
              <TarjetaZona zona={z} actual={z.numero === actual + 1} />
            </li>
          ))}
        </ol>
      </motion.section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* ---------- Insignias ---------- */}
        <motion.section {...aparecer(3)} className="tarjeta p-5 sm:p-6">
          <Titulo accion={{ to: '/logros', texto: 'Ver logros' }}>Tus insignias</Titulo>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {INSIGNIAS.map((ins) => {
              const ganada = xp >= ins.xp
              return (
                <li
                  key={ins.nombre}
                  className={cx(
                    'flex flex-col items-center gap-1.5 rounded-3xl p-3 text-center',
                    ganada ? 'bg-gradient-to-b from-sol-soft to-white ring-2 ring-sol/40' : 'bg-slate-50 ring-2 ring-slate-100',
                  )}
                >
                  <span className={cx('grid size-14 place-items-center rounded-full text-3xl', ganada ? 'bg-white shadow-soft' : 'bg-slate-200 grayscale')}>
                    {ganada ? <IconoDato n={ins.icono} className="size-7 text-amber-500" /> : <Lock className="size-6 text-slate-400" />}
                  </span>
                  <span className={cx('font-display text-sm leading-tight font-semibold', ganada ? 'text-navy' : 'text-slate-400')}>{ins.nombre}</span>
                  <span className="text-[11px] font-bold text-slate-400">{ins.xp} XP</span>
                </li>
              )
            })}
          </ul>
        </motion.section>

        <div className="space-y-6">
          {/* ---------- Consejo del día ---------- */}
          <motion.section {...aparecer(4)} className="tarjeta relative overflow-hidden bg-gradient-to-br from-turquesa-soft to-white p-5 pr-28">
            <Mascota pose="curioso" className="absolute -right-1 -bottom-2 w-28" />
            <p className="font-display text-sm font-semibold tracking-wide text-turquesa-dark uppercase">Consejo de DIKEO</p>
            <p className="mt-1 font-display text-xl leading-snug font-semibold text-navy">{consejo}</p>
          </motion.section>

          {/* ---------- Ayuda ---------- */}
          <motion.section {...aparecer(5)} className="tarjeta border-coral/20 bg-coral-soft p-5">
            <p className="font-display text-lg font-semibold text-navy">¿Algo te preocupa ahora mismo?</p>
            <p className="mt-1 text-sm">Cuéntale a una persona adulta de confianza. Si estás en peligro:</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href="tel:911" className="btn-juego inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 font-display font-semibold text-white [--sombra:#c94535]">
                <Phone className="size-4" /> 911
              </a>
              <a
                href="tel:089"
                className="btn-juego inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-display font-semibold text-coral [--sombra:rgb(255_107_91/0.25)]"
              >
                <Phone className="size-4" /> 089 anónimo
              </a>
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  )
}

function TarjetaZona({ zona, actual }) {
  const Icono = ICONOS[zona.icono]
  const a = ACCENTS[zona.acento]
  const bloqueada = zona.estado === 'bloqueada'
  const completada = zona.estado === 'completada'
  return (
    <Link
      to={`/misiones?zona=${zona.id}`}
      className={cx(
        'group relative flex h-full flex-col items-center rounded-[1.75rem] p-4 text-center transition hover:-translate-y-1',
        bloqueada ? 'bg-slate-100 text-slate-400' : 'tarjeta',
        actual && !completada && 'ring-4 ring-dikeo-naranja/60',
      )}
    >
      {actual && !completada && (
        <span className="absolute -top-2.5 rounded-full bg-dikeo-naranja px-2.5 py-0.5 font-display text-xs font-semibold text-white shadow">¡Aquí vas!</span>
      )}
      <span
        className={cx(
          'relative grid size-16 place-items-center rounded-2xl text-white shadow-soft transition group-hover:scale-105 group-hover:-rotate-3',
          bloqueada ? 'bg-slate-300' : cx('bg-gradient-to-br', a.tile),
        )}
      >
        {bloqueada ? <Lock className="size-7" /> : <Icono className="size-8" />}
        {completada && (
          <span className="absolute -right-2 -bottom-2 grid size-7 place-items-center rounded-full bg-amber-400 ring-3 ring-white">
            <Medal className="size-4 text-white" />
          </span>
        )}
      </span>
      <span className="mt-3 font-display text-xs font-semibold tracking-wide uppercase opacity-70">Zona {zona.numero}</span>
      <span className={cx('font-display text-base leading-tight font-semibold', bloqueada ? 'text-slate-400' : 'text-navy')}>{zona.nombre}</span>
      <span className="mt-2 flex gap-1" aria-label={`${zona.hechas} de ${zona.total} misiones`}>
        {zona.misiones.map((m) => (
          <span key={m.id} className={cx('size-2.5 rounded-full', m.hecha ? 'bg-dikeo-naranja' : 'bg-slate-200')} />
        ))}
      </span>
    </Link>
  )
}

function Dato({ icono: Icono, valor, etiqueta, tono }) {
  return (
    <div className="tarjeta flex flex-col items-center gap-1 p-3 sm:flex-row sm:gap-3 sm:p-4">
      <span className={cx('grid size-11 shrink-0 place-items-center rounded-2xl text-white shadow-soft', tono)}>
        <Icono className="size-5" />
      </span>
      <span className="text-center sm:text-left">
        <span className="block font-display text-2xl leading-none font-bold text-navy">{valor}</span>
        <span className="text-xs font-bold text-slate-500">{etiqueta}</span>
      </span>
    </div>
  )
}

function Titulo({ children, accion }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-2">
      <h2 className="text-2xl font-bold text-navy">{children}</h2>
      {accion && (
        <Link to={accion.to} className="flex items-center gap-1 font-display text-sm font-semibold text-dikeo-naranja hover:underline">
          {accion.texto} <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  )
}

function Globo({ children, className }) {
  return (
    <span className={cx('rounded-2xl rounded-br-sm bg-white px-3 py-2 font-display text-sm font-semibold whitespace-nowrap text-dikeo-azul shadow-lift', className)}>
      {children}
    </span>
  )
}

/** Nubes, estrellas y brillos del fondo de la bienvenida. */
function Decoracion() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="bg-dots absolute inset-0 opacity-40" />
      <div className="absolute -top-24 -right-16 size-72 rounded-full bg-sol/30 blur-3xl" />
      <div className="absolute -bottom-28 -left-10 size-72 rounded-full bg-turquesa/30 blur-3xl" />
      {[
        ['top-6 left-[46%]', 'size-3'],
        ['top-[30%] right-[8%]', 'size-2'],
        ['bottom-10 left-[38%]', 'size-2.5'],
        ['top-[12%] left-[8%]', 'size-2'],
      ].map(([pos, size], i) => (
        <Sparkles key={pos} className={cx('animate-brillo absolute text-sol', pos, size === 'size-3' ? 'size-6' : 'size-4')} style={{ animationDelay: `${i * 0.5}s` }} />
      ))}
      <Nube className="absolute top-8 -right-6 w-32 opacity-25" />
      <Nube className="absolute bottom-6 left-[42%] w-24 opacity-15" />
    </div>
  )
}

function Nube({ className }) {
  return (
    <svg viewBox="0 0 120 60" className={className} fill="#fff">
      <circle cx="35" cy="38" r="20" />
      <circle cx="60" cy="28" r="26" />
      <circle cx="88" cy="38" r="20" />
      <rect x="30" y="38" width="62" height="20" rx="10" />
    </svg>
  )
}

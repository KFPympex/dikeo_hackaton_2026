import { Activity, ChartColumn, Gamepad2, History, Lock, Medal, RefreshCw, ShieldCheck, UserRoundPlus, Users, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Button, cx, Mascota, Spinner } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import { ROLES } from '@/lib/cuentas'
import { useBitacora, useResumen, useUsuarios } from './api'
import UsuariosLista from './Usuarios'

const PESTANAS = [
  { id: 'resumen', titulo: 'Resumen', icono: ChartColumn },
  { id: 'usuarios', titulo: 'Usuarios', icono: Users },
  { id: 'bitacora', titulo: 'Bitácora', icono: History },
]

/**
 * Panel de administración: registro y gestión de cuentas, avance del grupo
 * y bitácora de cambios. Solo para cuentas con rol "admin" (la base de datos
 * vuelve a revisarlo en cada consulta).
 */
export default function AdminPage() {
  const { user, profile, loading, cargandoPerfil, errorPerfil, refreshProfile, esAdmin } = useAuth()
  const [pestana, setPestana] = useState('resumen')

  if (loading || cargandoPerfil) return <Spinner label="Revisando permisos…" />
  if (!user) return <Navigate to="/login" replace state={{ desde: '/admin' }} />
  if (errorPerfil) {
    return (
      <div className="tarjeta mx-auto max-w-md p-8 text-center">
        <Mascota pose="curioso" className="mx-auto w-28" />
        <h1 className="mt-3 text-2xl font-bold text-navy">No pude leer tu perfil</h1>
        <p className="mt-2 text-sm text-slate-600">{errorPerfil}</p>
        <Button className="mt-4" onClick={refreshProfile}>
          <RefreshCw className="size-4" /> Intentar de nuevo
        </Button>
      </div>
    )
  }
  if (!esAdmin) {
    return (
      <div className="tarjeta mx-auto max-w-md p-8 text-center">
        <Mascota pose="curioso" className="mx-auto w-28" />
        <h1 className="mt-3 flex items-center justify-center gap-2 text-2xl font-bold text-navy">
          <Lock className="size-6" /> Solo administración
        </h1>
        <p className="mt-2 text-slate-600">Esta sección es para el personal que administra DIKEO. Si necesitas acceso, pídelo a quien administra tu escuela.</p>
        <p className="mt-3 rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
          Tu cuenta ({profile?.alias}) tiene el rol <b className="text-navy">{ROLES[profile?.rol] ?? profile?.rol ?? 'sin rol'}</b>
          {profile?.activo === false && ' y está pausada'}.
        </p>
        <Button variant="outline" size="sm" className="mt-3" onClick={refreshProfile}>
          <RefreshCw className="size-4" /> Ya me dieron acceso, revisar otra vez
        </Button>
        <Link to="/" className="mt-4 inline-block font-display font-semibold text-dikeo-naranja hover:underline">
          Volver al inicio
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <header className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy to-dikeo-azul p-6 text-white shadow-lift">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="grid size-14 place-items-center rounded-2xl bg-white/15 ring-2 ring-white/25">
              <ShieldCheck className="size-7" />
            </span>
            <div>
              <h1 className="text-3xl font-bold">Administración</h1>
              <p className="text-white/80">Hola, {profile.alias}. Aquí registras cuentas y ves cómo avanza el grupo.</p>
            </div>
          </div>
          <nav className="grid w-full grid-cols-3 gap-1 rounded-full bg-white/10 p-1 ring-2 ring-white/15 sm:flex sm:w-auto" aria-label="Secciones del panel">
            {PESTANAS.map(({ id, titulo, icono: Icono }) => (
              <button
                key={id}
                onClick={() => setPestana(id)}
                aria-current={pestana === id ? 'page' : undefined}
                className={cx(
                  'flex items-center justify-center gap-1.5 rounded-full px-2 py-2 font-display text-sm font-semibold transition sm:px-4 sm:text-base',
                  pestana === id ? 'bg-white text-dikeo-azul shadow-soft' : 'text-white/85 hover:bg-white/10',
                )}
              >
                <Icono className="size-4" /> {titulo}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {pestana === 'resumen' && <Resumen irAUsuarios={() => setPestana('usuarios')} />}
      {pestana === 'usuarios' && <UsuariosLista />}
      {pestana === 'bitacora' && <Bitacora />}
    </div>
  )
}

function Dato({ icono: Icono, titulo, valor, detalle, tono }) {
  return (
    <div className="tarjeta flex items-center gap-4 p-4">
      <span className={cx('grid size-12 shrink-0 place-items-center rounded-2xl', tono)}>
        <Icono className="size-6" />
      </span>
      <span className="min-w-0">
        <span className="block font-display text-3xl leading-none font-bold text-navy tabular-nums">{valor}</span>
        <span className="mt-1 block text-sm font-semibold text-slate-600">{titulo}</span>
        {detalle && <span className="block text-xs text-slate-400">{detalle}</span>}
      </span>
    </div>
  )
}

function Resumen({ irAUsuarios }) {
  const { data: r, isLoading, error, refetch, isFetching } = useResumen()

  if (isLoading) return <Spinner label="Calculando resumen…" />
  if (error) return <AvisoError mensaje={error.message} />

  const maxRegistros = Math.max(1, ...r.registros.map((d) => d.n))
  const totalEdad = Math.max(1, ...Object.values(r.por_edad))
  const conEdad = Object.entries(r.por_edad)

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Dato icono={UsersRound} titulo="Cuentas registradas" valor={r.usuarios} detalle={`${r.nuevos_7d} nuevas esta semana`} tono="bg-celeste-soft text-dikeo-azul" />
        <Dato icono={Activity} titulo="Activas en 7 días" valor={r.activos_7d} detalle={r.pausados ? `${r.pausados} pausadas` : 'Ninguna pausada'} tono="bg-turquesa-soft text-turquesa-dark" />
        <Dato icono={Gamepad2} titulo="Partidas jugadas" valor={r.partidas} detalle={`${r.partidas_7d} esta semana`} tono="bg-violeta-soft text-violeta" />
        <Dato icono={Medal} titulo="Misiones aprobadas" valor={r.aprobadas} detalle={`${r.xp_total} XP en total`} tono="bg-sol-soft text-amber-600" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        {/* Registros por día */}
        <section className="tarjeta p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-navy">Registros de los últimos 14 días</h2>
            <button onClick={() => refetch()} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" aria-label="Actualizar">
              <RefreshCw className={cx('size-4', isFetching && 'animate-spin')} />
            </button>
          </div>
          <div className="flex h-40 items-end gap-1.5">
            {r.registros.map((d) => (
              <div key={d.dia} className="group flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[10px] font-bold text-slate-500 opacity-0 transition group-hover:opacity-100">{d.n}</span>
                <span
                  className={cx('w-full rounded-t-lg transition', d.n ? 'bg-gradient-to-t from-dikeo-azul to-celeste' : 'bg-slate-100')}
                  style={{ height: `${Math.max(4, (d.n / maxRegistros) * 100)}%` }}
                  title={`${d.n} registro(s) el ${d.dia}`}
                />
                <span className="text-[10px] text-slate-400">{Number(d.dia.slice(8, 10))}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Edades y roles */}
        <section className="tarjeta space-y-4 p-5">
          <h2 className="font-display text-lg font-semibold text-navy">Edades</h2>
          <ul className="space-y-2">
            {conEdad.map(([grupo, n]) => (
              <li key={grupo} className="grid grid-cols-[5rem_1fr_2rem] items-center gap-2 text-sm">
                <span className="font-semibold text-slate-600">{grupo}</span>
                <span className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <span className="block h-full rounded-full bg-dikeo-naranja" style={{ width: `${(n / totalEdad) * 100}%` }} />
                </span>
                <span className="text-right font-bold text-navy tabular-nums">{n}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2 border-t-2 border-slate-100 pt-3">
            {Object.entries(ROLES).map(([k, t]) => (
              <span key={k} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                {t}: {r.por_rol[k] ?? 0}
              </span>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Avance por zona */}
        <section className="tarjeta p-5">
          <h2 className="mb-1 font-display text-lg font-semibold text-navy">Avance por lección</h2>
          <p className="mb-4 text-xs text-slate-500">Cuántas cuentas empezaron cada zona y cuántas aprobaron su juego final.</p>
          <ul className="space-y-3">
            {r.zonas.map((z) => (
              <li key={z.id}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-semibold text-navy">
                    {z.numero}. {z.nombre}
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {z.terminaron}/{z.iniciaron}
                  </span>
                </div>
                <span className="relative block h-3 overflow-hidden rounded-full bg-slate-100">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-celeste/40" style={{ width: `${r.usuarios ? (z.iniciaron / r.usuarios) * 100 : 0}%` }} />
                  <span className="absolute inset-y-0 left-0 rounded-full bg-turquesa" style={{ width: `${r.usuarios ? (z.terminaron / r.usuarios) * 100 : 0}%` }} />
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <span className="size-2.5 rounded-full bg-celeste/40" /> Empezaron
            </span>
            <span className="flex items-center gap-1">
              <span className="size-2.5 rounded-full bg-turquesa" /> Terminaron
            </span>
          </p>
        </section>

        {/* Misiones más jugadas */}
        <section className="tarjeta p-5">
          <h2 className="mb-4 font-display text-lg font-semibold text-navy">Misiones más jugadas</h2>
          {r.misiones_top.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Todavía no hay partidas.</p>
          ) : (
            <ol className="space-y-2">
              {r.misiones_top.map((m, i) => (
                <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 px-3 py-2">
                  <span className="grid size-7 place-items-center rounded-full bg-white font-display text-sm font-bold text-dikeo-azul shadow-soft">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-navy">{m.titulo}</span>
                  <span className="text-xs text-slate-500 tabular-nums">{m.partidas} partidas</span>
                  <span className={cx('w-12 text-right text-sm font-bold tabular-nums', m.promedio >= 60 ? 'text-turquesa-dark' : 'text-amber-600')}>{m.promedio}%</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <div className="tarjeta flex flex-wrap items-center justify-between gap-3 p-5">
        <p className="text-slate-600">¿Llegó un grupo nuevo? Registra sus cuentas con nombre de usuario, sin necesidad de correo.</p>
        <Button onClick={irAUsuarios}>
          <UserRoundPlus className="size-5" /> Ir a usuarios
        </Button>
      </div>
    </div>
  )
}

const ACCIONES = {
  crear_usuario: { texto: 'registró a', tono: 'bg-turquesa-soft text-turquesa-dark' },
  editar_usuario: { texto: 'editó a', tono: 'bg-celeste-soft text-dikeo-azul' },
  eliminar_usuario: { texto: 'eliminó a', tono: 'bg-coral-soft text-coral' },
}

/** Describe qué cambió en una edición ("rol: estudiante → docente"). */
function cambios(detalle) {
  const { antes, despues } = detalle ?? {}
  if (!antes || !despues) return null
  const nombres = { alias: 'apodo', edad: 'edad', rol: 'rol', activo: 'estado' }
  const fmt = (k, v) => (k === 'activo' ? (v ? 'activa' : 'pausada') : k === 'rol' ? (ROLES[v] ?? v) : (v ?? '—'))
  const lista = Object.keys(nombres)
    .filter((k) => antes[k] !== despues[k])
    .map((k) => `${nombres[k]}: ${fmt(k, antes[k])} → ${fmt(k, despues[k])}`)
  return lista.length ? lista.join(' · ') : 'sin cambios'
}

function Bitacora() {
  const { data, isLoading, error } = useBitacora()
  const { data: usuarios } = useUsuarios()
  const nombre = (id) => usuarios?.find((u) => u.id === id)?.alias

  if (isLoading) return <Spinner label="Cargando bitácora…" />
  if (error) return <AvisoError mensaje={error.message} />

  return (
    <section className="tarjeta p-5">
      <h2 className="font-display text-lg font-semibold text-navy">Últimos cambios</h2>
      <p className="mb-4 text-xs text-slate-500">Cada registro, edición o baja de una cuenta queda anotado aquí.</p>
      {data.length === 0 ? (
        <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Todavía no hay cambios.</p>
      ) : (
        <ol className="space-y-2">
          {data.map((b) => {
            const a = ACCIONES[b.accion] ?? { texto: b.accion, tono: 'bg-slate-100 text-slate-600' }
            const objetivo = b.detalle?.alias ?? nombre(b.usuario_id) ?? 'una cuenta'
            return (
              <li key={b.id} className="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                <span className={cx('rounded-full px-2.5 py-0.5 text-xs font-bold', a.tono)}>{b.accion.replace('_usuario', '')}</span>
                <span className="min-w-0 flex-1">
                  <b className="text-navy">{nombre(b.admin_id) ?? 'Admin'}</b> {a.texto} <b className="text-navy">{objetivo}</b>
                  {b.accion === 'editar_usuario' && <span className="block text-xs text-slate-500">{cambios(b.detalle)}</span>}
                  {b.accion === 'crear_usuario' && b.detalle?.rol && (
                    <span className="block text-xs text-slate-500">
                      {ROLES[b.detalle.rol] ?? b.detalle.rol}
                      {b.detalle.edad ? ` · ${b.detalle.edad} años` : ''}
                      {b.detalle.usuario ? ` · @${b.detalle.usuario}` : ''}
                    </span>
                  )}
                </span>
                <time className="text-xs text-slate-400" dateTime={b.created_at}>
                  {new Date(b.created_at).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}
                </time>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

function AvisoError({ mensaje }) {
  return (
    <div className="tarjeta flex items-center gap-4 p-5">
      <Mascota pose="curioso" className="w-20" />
      <div>
        <p className="font-display text-lg font-semibold text-navy">No se pudieron cargar los datos</p>
        <p className="text-sm text-slate-600">{mensaje}</p>
      </div>
    </div>
  )
}

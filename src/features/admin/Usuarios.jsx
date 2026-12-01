import { CircleCheck, Download, Pause, Search, Trash2, UserRoundPlus, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Button, cx, Field, inputClass, Spinner } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import { ROLES } from '@/lib/cuentas'
import { descargarCSV, useActualizarUsuario, useEliminarUsuario, useProgresoUsuario, useUsuarios } from './api'
import RegistrarUsuario from './RegistrarUsuario'
import { useEscape } from './useEscape'

const fecha = (iso) => (iso ? new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')
const haceCuanto = (iso) => {
  if (!iso) return 'Nunca'
  const dias = Math.floor((Date.now() - new Date(iso)) / 86400000)
  return dias <= 0 ? 'Hoy' : dias === 1 ? 'Ayer' : dias < 30 ? `Hace ${dias} días` : fecha(iso)
}
const TONO_ROL = { estudiante: 'bg-celeste-soft text-dikeo-azul', docente: 'bg-violeta-soft text-violeta', admin: 'bg-dikeo-naranja-soft text-dikeo-naranja' }
const GRUPOS = { todos: 'Todas las edades', '6-9': '6 a 9 años', '10-13': '10 a 13 años', '14-17': '14 a 17 años', sin: 'Sin edad' }
// Los filtros no ocupan todo el ancho como los campos de formulario
const claseFiltro = inputClass.replace('w-full', 'w-auto') + ' py-2.5'
const enGrupo = (edad, g) =>
  g === 'todos' || (g === 'sin' ? edad == null : edad != null && edad >= Number(g.split('-')[0]) && edad <= Number(g.split('-')[1]))

export function Iniciales({ alias, className }) {
  const letras = (alias ?? '?').trim().slice(0, 2).toUpperCase()
  return <span className={cx('grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-celeste to-dikeo-azul font-display font-bold text-white', className)}>{letras}</span>
}

/** Lista de cuentas registradas: buscar, filtrar, exportar, registrar y editar. */
export default function Usuarios() {
  const { data: usuarios, isLoading, error } = useUsuarios()
  const [busqueda, setBusqueda] = useState('')
  const [rol, setRol] = useState('todos')
  const [grupo, setGrupo] = useState('todos')
  const [estado, setEstado] = useState('todos')
  const [seleccionado, setSeleccionado] = useState(null)
  const [registrando, setRegistrando] = useState(false)

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return (usuarios ?? []).filter(
      (u) =>
        (!q || [u.alias, u.usuario, u.email].some((v) => v?.toLowerCase().includes(q))) &&
        (rol === 'todos' || u.rol === rol) &&
        enGrupo(u.edad, grupo) &&
        (estado === 'todos' || (estado === 'activas' ? u.activo : !u.activo)),
    )
  }, [usuarios, busqueda, rol, grupo, estado])

  const elegido = usuarios?.find((u) => u.id === seleccionado)

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
          <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por apodo, usuario o correo" className={cx(inputClass, 'pl-10')} aria-label="Buscar usuarios" />
        </label>
        <select value={rol} onChange={(e) => setRol(e.target.value)} className={claseFiltro} aria-label="Filtrar por rol">
          <option value="todos">Todos los roles</option>
          {Object.entries(ROLES).map(([k, t]) => (
            <option key={k} value={k}>
              {t}
            </option>
          ))}
        </select>
        <select value={grupo} onChange={(e) => setGrupo(e.target.value)} className={claseFiltro} aria-label="Filtrar por edad">
          {Object.entries(GRUPOS).map(([k, t]) => (
            <option key={k} value={k}>
              {t}
            </option>
          ))}
        </select>
        <select value={estado} onChange={(e) => setEstado(e.target.value)} className={claseFiltro} aria-label="Filtrar por estado">
          <option value="todos">Activas y pausadas</option>
          <option value="activas">Activas</option>
          <option value="pausadas">Pausadas</option>
        </select>
        <Button variant="outline" size="sm" onClick={() => descargarCSV(filtrados)} disabled={!filtrados.length}>
          <Download className="size-4" /> CSV
        </Button>
        <Button size="sm" onClick={() => setRegistrando(true)}>
          <UserRoundPlus className="size-4" /> Registrar
        </Button>
      </div>

      {isLoading && <Spinner label="Cargando usuarios…" />}
      {error && <p className="rounded-3xl bg-coral-soft p-4 text-sm font-semibold text-coral">{error.message}</p>}

      {usuarios && (
        <div className="tarjeta overflow-hidden p-0">
          <div className="flex items-center justify-between border-b-2 border-slate-100 px-4 py-3 text-sm text-slate-500">
            <span>
              <b className="text-navy">{filtrados.length}</b> de {usuarios.length} cuentas
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-2.5 font-bold">Cuenta</th>
                  <th className="px-3 py-2.5 font-bold">Edad</th>
                  <th className="px-3 py-2.5 font-bold">Rol</th>
                  <th className="px-3 py-2.5 text-right font-bold">XP</th>
                  <th className="px-3 py-2.5 text-right font-bold">Misiones</th>
                  <th className="px-3 py-2.5 font-bold">Registro</th>
                  <th className="px-3 py-2.5 font-bold">Último acceso</th>
                  <th className="px-4 py-2.5 font-bold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtrados.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => setSeleccionado(u.id)}
                    onKeyDown={(e) => e.key === 'Enter' && setSeleccionado(u.id)}
                    tabIndex={0}
                    className="cursor-pointer transition hover:bg-celeste-soft/60 focus:bg-celeste-soft/60 focus:outline-none"
                  >
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-3">
                        <Iniciales alias={u.alias} className="size-9 text-sm" />
                        <span className="min-w-0">
                          <span className="block truncate font-display font-semibold text-navy">{u.alias}</span>
                          <span className="block truncate text-xs text-slate-500">{u.usuario ? `@${u.usuario}` : (u.email ?? '—')}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{u.edad ? `${u.edad} años` : '—'}</td>
                    <td className="px-3 py-2.5">
                      <span className={cx('rounded-full px-2.5 py-1 text-xs font-bold', TONO_ROL[u.rol])}>{ROLES[u.rol] ?? u.rol}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-navy tabular-nums">{u.xp}</td>
                    <td className="px-3 py-2.5 text-right text-slate-600 tabular-nums">{u.misiones_aprobadas}</td>
                    <td className="px-3 py-2.5 text-slate-600">{fecha(u.created_at)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{haceCuanto(u.ultimo_acceso)}</td>
                    <td className="px-4 py-2.5">
                      {u.activo ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-turquesa-dark">
                          <CircleCheck className="size-4" /> Activa
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400">
                          <Pause className="size-4" /> Pausada
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {!filtrados.length && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                      No hay cuentas con esos filtros.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {elegido && <DetalleUsuario key={elegido.id} usuario={elegido} onCerrar={() => setSeleccionado(null)} />}
      {registrando && <RegistrarUsuario onCerrar={() => setRegistrando(false)} />}
    </section>
  )
}

/** Panel lateral: datos editables, avance por misión y eliminar cuenta. */
function DetalleUsuario({ usuario, onCerrar }) {
  const { user } = useAuth()
  const esYo = user?.id === usuario.id
  const progreso = useProgresoUsuario(usuario.id)
  const actualizar = useActualizarUsuario()
  const eliminar = useEliminarUsuario()
  const [alias, setAlias] = useState(usuario.alias)
  const [edad, setEdad] = useState(usuario.edad ?? '')
  const [rol, setRol] = useState(usuario.rol)
  const [activo, setActivo] = useState(usuario.activo)
  const [confirmando, setConfirmando] = useState(false)
  useEscape(onCerrar)
  const cambio = alias !== usuario.alias || String(edad) !== String(usuario.edad ?? '') || rol !== usuario.rol || activo !== usuario.activo

  async function guardar(e) {
    e.preventDefault()
    try {
      await actualizar.mutateAsync({ id: usuario.id, alias, edad: edad === '' ? null : Number(edad), rol, activo })
      toast.success('Cambios guardados')
    } catch (error) {
      toast.error(error.message)
    }
  }

  async function borrar() {
    try {
      await eliminar.mutateAsync(usuario.id)
      toast.success(`Se eliminó la cuenta de ${usuario.alias}`)
      onCerrar()
    } catch (error) {
      toast.error(error.message)
    }
  }

  // Agrupa el avance por zona
  const porZona = useMemo(() => {
    const grupos = new Map()
    for (const p of progreso.data ?? []) {
      const clave = p.zona_numero ? `Zona ${p.zona_numero} · ${p.zona_nombre}` : 'Otras misiones'
      if (!grupos.has(clave)) grupos.set(clave, [])
      grupos.get(clave).push(p)
    }
    return [...grupos]
  }, [progreso.data])

  return (
    <div className="fixed inset-0 z-[1100] flex justify-end bg-navy/30 backdrop-blur-[2px]" onClick={onCerrar} role="dialog" aria-modal="true" aria-labelledby="titulo-detalle">
      <aside className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-lift" onClick={(e) => e.stopPropagation()}>
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b-2 border-slate-100 bg-white/95 px-5 py-4 backdrop-blur">
          <Iniciales alias={usuario.alias} className="size-12 text-lg" />
          <div className="min-w-0 flex-1">
            <h2 id="titulo-detalle" className="truncate text-xl font-bold text-navy">
              {usuario.alias}
            </h2>
            <p className="truncate text-sm text-slate-500">{usuario.usuario ? `@${usuario.usuario}` : (usuario.email ?? 'Sin correo visible')}</p>
          </div>
          <button onClick={onCerrar} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" aria-label="Cerrar">
            <X className="size-5" />
          </button>
        </header>

        <div className="space-y-6 p-5">
          <dl className="grid grid-cols-3 gap-2 text-center">
            {[
              ['XP', usuario.xp],
              ['Misiones', usuario.misiones_aprobadas],
              ['Partidas', usuario.partidas],
            ].map(([t, v]) => (
              <div key={t} className="rounded-2xl bg-slate-50 py-3">
                <dd className="font-display text-2xl font-bold text-navy">{v}</dd>
                <dt className="text-xs font-bold text-slate-500">{t}</dt>
              </div>
            ))}
          </dl>
          <p className="-mt-3 text-xs text-slate-500">
            Registro: {fecha(usuario.created_at)} · Último acceso: {haceCuanto(usuario.ultimo_acceso)} · Consentimiento de adulto: {usuario.consentimiento_tutor ? 'sí' : 'no registrado'}
          </p>

          <form onSubmit={guardar} className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-navy">Datos de la cuenta</h3>
            <Field label="Apodo">
              <input required maxLength={30} value={alias} onChange={(e) => setAlias(e.target.value)} className={inputClass} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Edad">
                <select value={edad} onChange={(e) => setEdad(e.target.value)} className={inputClass}>
                  <option value="">Sin edad</option>
                  {Array.from({ length: 12 }, (_, i) => i + 6).map((n) => (
                    <option key={n} value={n}>
                      {n} años
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Rol">
                <select value={rol} onChange={(e) => setRol(e.target.value)} className={inputClass} disabled={esYo}>
                  {Object.entries(ROLES).map(([k, t]) => (
                    <option key={k} value={k}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <label className={cx('flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3', esYo && 'opacity-50')}>
              <span>
                <span className="block font-semibold text-navy">Cuenta activa</span>
                <span className="block text-xs text-slate-500">Si la pausas, puede entrar pero no gana XP ni guarda partidas.</span>
              </span>
              <input type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} disabled={esYo} className="size-5 accent-dikeo-azul" />
            </label>
            <Button type="submit" variant="secondary" className="w-full" disabled={!cambio} loading={actualizar.isPending}>
              Guardar cambios
            </Button>
          </form>

          <section>
            <h3 className="mb-2 font-display text-lg font-semibold text-navy">Avance</h3>
            {progreso.isLoading && <Spinner label="Cargando avance…" />}
            {progreso.error && <p className="text-sm text-coral">{progreso.error.message}</p>}
            {progreso.data?.length === 0 && <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Todavía no juega ninguna misión.</p>}
            <div className="space-y-4">
              {porZona.map(([zona, misiones]) => (
                <div key={zona}>
                  <p className="mb-1 text-xs font-bold tracking-wide text-slate-500 uppercase">{zona}</p>
                  <ul className="space-y-1.5">
                    {misiones.map((m) => (
                      <li key={m.game_id} className="flex items-center gap-3 rounded-2xl bg-slate-50 px-3 py-2">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-navy">
                            {m.es_juego_final && <span className="mr-1 rounded-full bg-dikeo-naranja px-1.5 py-0.5 text-[10px] font-bold text-white">JUEGO</span>}
                            {m.titulo}
                          </span>
                          <span className="block text-xs text-slate-500">
                            {m.intentos} {m.intentos === 1 ? 'intento' : 'intentos'} · {haceCuanto(m.ultima_vez)}
                          </span>
                        </span>
                        <span className="w-20">
                          <span className="block h-2 overflow-hidden rounded-full bg-slate-200">
                            <span className={cx('block h-full rounded-full', m.aprobada ? 'bg-turquesa' : 'bg-aviso')} style={{ width: `${m.mejor_porcentaje}%` }} />
                          </span>
                          <span className="mt-0.5 block text-right text-xs font-bold text-slate-600 tabular-nums">{m.mejor_porcentaje}%</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {!esYo && (
            <section className="rounded-3xl border-2 border-coral/30 p-4">
              <h3 className="font-display text-lg font-semibold text-coral">Eliminar cuenta</h3>
              <p className="mt-1 text-sm text-slate-600">Borra la cuenta y todo su avance. No se puede deshacer. Si solo quieres detenerla, mejor páusala.</p>
              {confirmando ? (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={() => setConfirmando(false)}>
                    Cancelar
                  </Button>
                  <button
                    onClick={borrar}
                    disabled={eliminar.isPending}
                    className="btn-juego inline-flex items-center justify-center gap-1.5 rounded-full bg-alerta px-4 py-2 font-display text-sm font-semibold text-white [--sombra:#a3272b] disabled:opacity-50"
                  >
                    <Trash2 className="size-4" /> Sí, eliminar
                  </button>
                </div>
              ) : (
                <Button variant="outline" size="sm" className="mt-3" onClick={() => setConfirmando(true)}>
                  <Trash2 className="size-4" /> Eliminar cuenta
                </Button>
              )}
            </section>
          )}
        </div>
      </aside>
    </div>
  )
}

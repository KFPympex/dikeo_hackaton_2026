import { AtSign, Copy, RefreshCw, UserRoundPlus, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button, cx, Field, inputClass } from '@/components/ui'
import { ROLES } from '@/lib/cuentas'
import { useCrearUsuario } from './api'
import { useEscape } from './useEscape'

const EDADES = Array.from({ length: 12 }, (_, i) => i + 6)

/** Contraseña fácil de dictar: palabra + número (p. ej. "Lunar-4827"). */
function generarPassword() {
  const palabras = ['Lunar', 'Cometa', 'Jaguar', 'Volcan', 'Colibri', 'Nopal', 'Ajolote', 'Quetzal', 'Brujula', 'Faro']
  const n = new Uint32Array(2)
  crypto.getRandomValues(n)
  return `${palabras[n[0] % palabras.length]}-${1000 + (n[1] % 9000)}`
}

/** "Luna Pérez" → "luna.perez" */
const sugerirUsuario = (alias) =>
  alias
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 20)

/**
 * Ventana para registrar una cuenta. Pensada para escuelas: la mayoría de
 * alumnos pequeños no tienen correo, así que se puede usar un nombre de usuario.
 */
export default function RegistrarUsuario({ onCerrar }) {
  const crear = useCrearUsuario()
  const [tipo, setTipo] = useState('usuario') // 'usuario' | 'correo'
  const [alias, setAlias] = useState('')
  const [usuario, setUsuario] = useState('')
  const [correo, setCorreo] = useState('')
  const [edad, setEdad] = useState('')
  const [rol, setRol] = useState('estudiante')
  const [password, setPassword] = useState(generarPassword)
  const [creado, setCreado] = useState(null)
  useEscape(onCerrar)

  async function enviar(e) {
    e.preventDefault()
    try {
      const r = await crear.mutateAsync({
        alias,
        edad: edad ? Number(edad) : null,
        rol,
        password,
        ...(tipo === 'usuario' ? { usuario } : { correo }),
      })
      setCreado({ ...r, password })
      toast.success('Cuenta registrada')
    } catch (error) {
      toast.error(error.message)
    }
  }

  const acceso = creado ? (creado.usuario ?? creado.correo) : ''

  return (
    <div className="fixed inset-0 z-[1100] grid place-items-center bg-navy/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="titulo-registrar">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-white p-6 shadow-lift">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="titulo-registrar" className="flex items-center gap-2 text-2xl font-bold text-navy">
            <UserRoundPlus className="size-6 text-dikeo-azul" /> Registrar usuario
          </h2>
          <button onClick={onCerrar} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" aria-label="Cerrar">
            <X className="size-5" />
          </button>
        </div>

        {creado ? (
          <div className="space-y-4">
            <p className="rounded-3xl bg-turquesa-soft p-4 text-turquesa-dark">
              La cuenta de <b>{creado.alias}</b> está lista. Entrega estos datos a la persona (la contraseña no se vuelve a mostrar):
            </p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-3xl bg-slate-50 p-4 font-mono text-sm">
              <dt className="font-sans font-bold text-slate-500">{creado.usuario ? 'Usuario' : 'Correo'}</dt>
              <dd className="font-bold text-navy">{acceso}</dd>
              <dt className="font-sans font-bold text-slate-500">Contraseña</dt>
              <dd className="font-bold text-navy">{creado.password}</dd>
            </dl>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={() =>
                  navigator.clipboard
                    .writeText(`DIKEO\n${creado.usuario ? 'Usuario' : 'Correo'}: ${acceso}\nContraseña: ${creado.password}\n${window.location.origin}/login`)
                    .then(() => toast.success('Copiado'))
                }
              >
                <Copy className="size-4" /> Copiar datos
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setCreado(null)
                  setAlias('')
                  setUsuario('')
                  setCorreo('')
                  setPassword(generarPassword())
                }}
              >
                Registrar otro
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={enviar} className="space-y-4">
            <Field label="Apodo" hint="Así lo saluda DIKEO. Mejor no usar el nombre completo.">
              <input
                required
                value={alias}
                maxLength={30}
                onChange={(e) => {
                  const nuevo = e.target.value
                  if (!usuario || usuario === sugerirUsuario(alias)) setUsuario(sugerirUsuario(nuevo))
                  setAlias(nuevo)
                }}
                className={inputClass}
                autoFocus
              />
            </Field>

            <div className="space-y-1.5">
              <span className="text-sm font-semibold text-navy">¿Cómo va a entrar?</span>
              <div className="grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1">
                {[
                  ['usuario', 'Nombre de usuario'],
                  ['correo', 'Correo'],
                ].map(([t, texto]) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTipo(t)}
                    className={cx('rounded-full py-1.5 text-sm font-bold transition', tipo === t ? 'bg-white text-dikeo-azul shadow-soft' : 'text-slate-500')}
                  >
                    {texto}
                  </button>
                ))}
              </div>
            </div>

            {tipo === 'usuario' ? (
              <Field label="Nombre de usuario" hint="3 a 20 letras minúsculas, números, punto o guion bajo. Ideal si no tiene correo.">
                <span className="relative block">
                  <AtSign className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    value={usuario}
                    onChange={(e) => setUsuario(e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, '').slice(0, 20))}
                    pattern="[a-z0-9_.]{3,20}"
                    className={cx(inputClass, 'pl-9')}
                    autoCapitalize="none"
                  />
                </span>
              </Field>
            ) : (
              <Field label="Correo">
                <input type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} className={inputClass} />
              </Field>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Field label="Edad">
                <select value={edad} onChange={(e) => setEdad(e.target.value)} className={inputClass} required={rol === 'estudiante'}>
                  <option value="">{rol === 'estudiante' ? 'Elige…' : 'No aplica'}</option>
                  {EDADES.map((n) => (
                    <option key={n} value={n}>
                      {n} años
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Rol">
                <select value={rol} onChange={(e) => setRol(e.target.value)} className={inputClass}>
                  {Object.entries(ROLES).map(([k, t]) => (
                    <option key={k} value={k}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Contraseña inicial" hint="Fácil de dictar. Puedes cambiarla.">
              <span className="flex gap-2">
                <input required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className={cx(inputClass, 'font-mono')} />
                <button
                  type="button"
                  onClick={() => setPassword(generarPassword())}
                  className="grid w-12 shrink-0 place-items-center rounded-2xl border-2 border-dikeo-azul/15 text-dikeo-azul hover:bg-dikeo-azul/5"
                  aria-label="Generar otra contraseña"
                >
                  <RefreshCw className="size-5" />
                </button>
              </span>
            </Field>

            <p className="rounded-2xl bg-sol-soft p-3 text-xs text-amber-900">
              Al registrar a una niña, niño o adolescente confirmas que su madre, padre o tutor está de acuerdo (por ejemplo, con la autorización de la escuela).
            </p>

            <Button type="submit" loading={crear.isPending} className="w-full">
              <UserRoundPlus className="size-5" /> Registrar
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}

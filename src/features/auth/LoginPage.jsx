import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, KeyRound, LogIn, ShieldCheck, UserRound, UserRoundPlus, Users } from 'lucide-react'
import { useRef, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Card, cx, Field, inputClass, Logo, Mascota, Spinner } from '@/components/ui'
import { BotonesEdad } from '@/components/SelectorEdad'
import { useAuth } from '@/context/AuthProvider'
import { correoDeAcceso, fuerzaPassword } from '@/lib/cuentas'
import { supabase } from '@/lib/supabase'
import DikeoInteractivo from './DikeoInteractivo'

const PASOS = [
  { titulo: 'Sobre ti', icono: UserRound },
  { titulo: 'Tu cuenta', icono: KeyRound },
  { titulo: 'Persona adulta', icono: ShieldCheck },
]

const MENSAJES = {
  'Invalid login credentials': 'El correo, el usuario o la contraseña no coinciden.',
  'Email not confirmed': 'Confirma tu correo: te mandamos un enlace al registrarte.',
  'User already registered': 'Ese correo ya tiene cuenta. Intenta entrar.',
}
const traducir = (m) => MENSAJES[m] ?? m

/** Campo de contraseña con botón para verla. */
function CampoPassword({ value, onChange, autoComplete, invalido }) {
  const [ver, setVer] = useState(false)
  const campo = useRef(null)
  return (
    <span className="relative block">
      <input
        ref={campo}
        data-look="password"
        type={ver ? 'text' : 'password'}
        required
        minLength={8}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className={cx(inputClass, 'pr-12', invalido && 'border-alerta')}
      />
      <button
        type="button"
        // No le quita el foco al campo: así DIKEO sigue tapándose (o espiando) los ojos
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          setVer((v) => !v)
          campo.current?.focus()
        }}
        className="absolute inset-y-0 right-2 grid w-9 place-items-center text-slate-400 hover:text-navy"
        aria-label={ver ? 'Ocultar contraseña' : 'Ver contraseña'}
      >
        {ver ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
      </button>
    </span>
  )
}

/**
 * Entrar o crear cuenta (Supabase Auth). Es opcional: sin cuenta, el progreso
 * se guarda en el dispositivo y se sube a la cuenta en cuanto se inicia sesión.
 *
 * Registro en 3 pasos: edad y apodo → correo y contraseña → aviso para la
 * persona adulta (consentimiento). Las cuentas que registra la escuela desde
 * el panel de administración entran con su nombre de usuario.
 */
export default function LoginPage() {
  const { user, edad: edadGuardada, setEdad, esAdmin, cargandoPerfil } = useAuth()
  const location = useLocation()
  const [modo, setModo] = useState('entrar') // 'entrar' | 'registro' | 'recuperar'
  const [paso, setPaso] = useState(0)
  const [acceso, setAcceso] = useState('') // correo o usuario
  const [password, setPassword] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [alias, setAlias] = useState('')
  const [edad, setEdadForm] = useState(edadGuardada)
  const [acepto, setAcepto] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [reaccion, setReaccion] = useState(null) // DIKEO salta de gusto o se preocupa

  // Ya con sesión: se espera a saber el rol. Admin → panel; si venía de otra página, regresa ahí.
  if (user) {
    if (cargandoPerfil) return <Spinner label="Entrando…" />
    const desde = location.state?.desde
    return <Navigate to={desde ?? (esAdmin ? '/admin' : '/')} replace />
  }

  const fallo = (texto) => {
    toast.error(texto)
    setReaccion({ tipo: 'error', id: Date.now() })
  }
  const festeja = () => setReaccion({ tipo: 'feliz', id: Date.now() })

  // Lo que dice DIKEO en cada momento
  const mensajeDikeo =
    modo === 'recuperar'
      ? enviado
        ? '¡Listo! Revisa tu correo.'
        : 'Te ayudo a recuperar tu cuenta.'
      : modo === 'entrar'
        ? '¡Hola! Soy DIKEO. ¿Entramos?'
        : enviado
          ? '¡Revisa tu correo para confirmar!'
          : paso === 0
            ? alias.trim()
              ? `¡Mucho gusto, ${alias.trim().slice(0, 16)}!`
              : edad
                ? `¡${edad} años! Ahora inventa un apodo.`
                : '¿Cuántos años tienes?'
            : paso === 1
              ? 'Tu correo y una contraseña secreta.'
              : 'Pídele a una persona adulta que lea esto.'

  const fuerza = fuerzaPassword(password)
  const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(acceso.trim())
  const coinciden = password === confirmar

  function cambiarModo(m) {
    setModo(m)
    setPaso(0)
    setEnviado(false)
    setPassword('')
    setConfirmar('')
  }

  function siguiente() {
    if (paso === 0) {
      if (!edad) return fallo('Elige tu edad para que DIKEO te hable con las palabras correctas.')
      if (!alias.trim()) return fallo('Escribe un apodo. Puede ser inventado.')
    }
    if (paso === 1) {
      if (!correoValido) return fallo('Escribe un correo válido.')
      if (password.length < 8) return fallo('La contraseña necesita al menos 8 caracteres.')
      if (!coinciden) return fallo('Las contraseñas no coinciden.')
    }
    festeja()
    setPaso((p) => p + 1)
  }

  async function entrar(e) {
    e.preventDefault()
    setCargando(true)
    const { error } = await supabase.auth.signInWithPassword({ email: correoDeAcceso(acceso), password })
    setCargando(false)
    if (error) fallo(traducir(error.message))
    else festeja()
  }

  async function registrar(e) {
    e.preventDefault()
    if (paso < PASOS.length - 1) return siguiente()
    if (!acepto) return fallo('Pide a una persona adulta que lea el aviso y marque la casilla.')
    setCargando(true)
    const { data, error } = await supabase.auth.signUp({
      email: acceso.trim().toLowerCase(),
      password,
      options: {
        data: { alias: alias.trim() || 'Anónimo', edad, consentimiento: true },
        // El correo de confirmación regresa a donde corre la app (localhost o Vercel).
        // Esta URL debe estar en Supabase > Authentication > URL Configuration > Redirect URLs.
        emailRedirectTo: window.location.origin,
      },
    })
    setCargando(false)
    if (error) return fallo(traducir(error.message))
    festeja()
    setEdad(edad) // también queda guardada en este dispositivo
    if (!data.session) setEnviado(true)
    else toast.success('¡Cuenta creada! Bienvenida, bienvenido a DIKEO.')
  }

  async function recuperar(e) {
    e.preventDefault()
    if (!correoValido) return fallo('Escribe el correo de tu cuenta. Si entras con usuario, pide ayuda a tu escuela.')
    setCargando(true)
    const { error } = await supabase.auth.resetPasswordForEmail(acceso.trim(), { redirectTo: window.location.origin })
    setCargando(false)
    if (error) return fallo(traducir(error.message))
    festeja()
    setEnviado(true)
  }

  return (
    <div className="mx-auto grid max-w-4xl md:grid-cols-[1fr_1.1fr] md:items-stretch md:gap-6">
      {/* DIKEO interactivo: arriba en celular, a la izquierda en computadora */}
      <section className="relative flex flex-col items-center overflow-hidden rounded-t-[2rem] bg-[radial-gradient(120%_90%_at_50%_0%,#ffe28a_0%,#ffc94d_55%,#ffb52e_100%)] px-6 pt-5 md:justify-between md:rounded-[2rem] md:pt-8 md:shadow-soft">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-25" />
        <Logo className="relative h-10 md:h-14" />
        <div className="relative mt-4 hidden text-center md:block">
          <h1 className="text-3xl leading-tight font-bold text-navy">{modo === 'registro' ? 'Únete a las misiones' : '¡Qué gusto verte!'}</h1>
          <ul className="mt-3 inline-block space-y-1.5 text-left text-sm font-semibold text-navy/80">
            {['Guarda tus misiones, XP y medallas', 'Sigue jugando en cualquier dispositivo', 'DIKEO te habla con palabras para tu edad'].map((texto) => (
              <li key={texto} className="flex items-center gap-2">
                <span className="grid size-5 place-items-center rounded-full bg-white text-dikeo-naranja">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                {texto}
              </li>
            ))}
          </ul>
        </div>
        <DikeoInteractivo mensaje={mensajeDikeo} reaccion={reaccion} className="relative mt-3 -mb-10 w-[min(58vw,220px)] md:mt-6 md:-mb-12 md:w-[270px]" />
      </section>

      <Card className="relative z-10 -mt-6 md:mt-0">
        {/* Pestañas */}
        {modo !== 'recuperar' && (
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1">
            {[
              ['entrar', 'Entrar', LogIn],
              ['registro', 'Crear cuenta', UserRoundPlus],
            ].map(([m, texto, Icono]) => (
              <button
                key={m}
                type="button"
                onClick={() => cambiarModo(m)}
                className={cx(
                  'flex items-center justify-center gap-1.5 rounded-full py-2 font-display font-semibold transition',
                  modo === m ? 'bg-white text-dikeo-azul shadow-soft' : 'text-slate-500 hover:text-navy',
                )}
              >
                <Icono className="size-4" /> {texto}
              </button>
            ))}
          </div>
        )}

        {/* Entrar */}
        {modo === 'entrar' && (
          <form onSubmit={entrar} className="space-y-4">
            <Field label="Correo o nombre de usuario" hint="Si tu escuela te registró, usa el usuario que te dieron.">
              <input data-look="texto" required value={acceso} onChange={(e) => setAcceso(e.target.value)} autoComplete="username" autoCapitalize="none" className={inputClass} />
            </Field>
            <Field label="Contraseña">
              <CampoPassword value={password} onChange={setPassword} autoComplete="current-password" />
            </Field>
            <Button type="submit" loading={cargando} className="w-full">
              <LogIn className="size-5" /> Entrar
            </Button>
            <button type="button" onClick={() => cambiarModo('recuperar')} className="w-full text-center text-sm font-semibold text-slate-500 hover:text-navy hover:underline">
              Olvidé mi contraseña
            </button>
          </form>
        )}

        {/* Recuperar contraseña */}
        {modo === 'recuperar' && (
          <form onSubmit={recuperar} className="space-y-4">
            <h2 className="text-2xl font-bold text-navy">Recuperar contraseña</h2>
            {enviado ? (
              <p className="rounded-3xl bg-turquesa-soft p-4 text-turquesa-dark">Listo. Revisa tu correo: te mandamos un enlace para crear una contraseña nueva.</p>
            ) : (
              <>
                <Field label="Correo de tu cuenta" hint="Si entras con nombre de usuario, tu escuela puede ayudarte.">
                  <input data-look="texto" type="email" required value={acceso} onChange={(e) => setAcceso(e.target.value)} className={inputClass} />
                </Field>
                <Button type="submit" loading={cargando} className="w-full">
                  Mandar enlace
                </Button>
              </>
            )}
            <button type="button" onClick={() => cambiarModo('entrar')} className="flex w-full items-center justify-center gap-1 text-sm font-semibold text-dikeo-naranja hover:underline">
              <ArrowLeft className="size-4" /> Volver a entrar
            </button>
          </form>
        )}

        {/* Crear cuenta */}
        {modo === 'registro' &&
          (enviado ? (
            <div className="space-y-3 text-center">
              <Mascota pose="saluda" className="mx-auto w-28" />
              <h2 className="text-2xl font-bold text-navy">¡Casi listo!</h2>
              <p className="text-slate-600">
                Mandamos un correo a <b>{acceso}</b>. Abre el enlace para confirmar la cuenta y después entra.
              </p>
              <Button variant="outline" onClick={() => cambiarModo('entrar')}>
                Ir a entrar
              </Button>
            </div>
          ) : (
            <form onSubmit={registrar} className="space-y-4">
              {/* Avance */}
              <ol className="flex items-center gap-1.5">
                {PASOS.map(({ titulo, icono: Icono }, i) => (
                  <li key={titulo} className="flex flex-1 items-center gap-1.5">
                    <span
                      className={cx(
                        'grid size-8 shrink-0 place-items-center rounded-full transition',
                        i < paso ? 'bg-turquesa text-white' : i === paso ? 'bg-dikeo-azul text-white' : 'bg-slate-100 text-slate-400',
                      )}
                    >
                      {i < paso ? <Check className="size-4" strokeWidth={3} /> : <Icono className="size-4" />}
                    </span>
                    <span className={cx('hidden text-xs font-bold sm:block', i === paso ? 'text-navy' : 'text-slate-400')}>{titulo}</span>
                    {i < PASOS.length - 1 && <span className={cx('h-1 flex-1 rounded-full', i < paso ? 'bg-turquesa' : 'bg-slate-100')} />}
                  </li>
                ))}
              </ol>

              {paso === 0 && (
                <>
                  <div className="space-y-2">
                    <span className="text-sm font-semibold text-navy">¿Cuántos años tienes?</span>
                    <BotonesEdad valor={edad} onElegir={setEdadForm} />
                    <span className="block text-xs text-slate-500">La IA de DIKEO adapta las preguntas y respuestas a tu edad.</span>
                  </div>
                  <Field label="Apodo" hint="No uses tu nombre real. Así te saludará DIKEO.">
                    <input data-look="texto" value={alias} onChange={(e) => setAlias(e.target.value)} className={inputClass} maxLength={30} autoFocus />
                  </Field>
                </>
              )}

              {paso === 1 && (
                <>
                  <Field label="Correo" hint={edad && edad < 13 ? 'Puede ser el correo de tu mamá, papá o tutor.' : undefined}>
                    <input data-look="texto" type="email" required value={acceso} onChange={(e) => setAcceso(e.target.value)} autoComplete="email" className={inputClass} autoFocus />
                  </Field>
                  <Field label="Contraseña" hint="Al menos 8 caracteres. Mezcla letras y números.">
                    <CampoPassword value={password} onChange={setPassword} autoComplete="new-password" />
                  </Field>
                  {password && (
                    <div className="-mt-2 flex items-center gap-2" aria-live="polite">
                      <span className="flex flex-1 gap-1">
                        {[0, 1, 2, 3].map((n) => (
                          <span
                            key={n}
                            className={cx(
                              'h-1.5 flex-1 rounded-full',
                              n < fuerza.nivel ? (fuerza.nivel <= 1 ? 'bg-alerta' : fuerza.nivel === 2 ? 'bg-aviso' : 'bg-turquesa') : 'bg-slate-100',
                            )}
                          />
                        ))}
                      </span>
                      <span className="text-xs font-bold text-slate-500">{fuerza.texto}</span>
                    </div>
                  )}
                  <Field label="Repite la contraseña" error={confirmar && !coinciden ? 'No coincide' : undefined}>
                    <CampoPassword value={confirmar} onChange={setConfirmar} autoComplete="new-password" invalido={confirmar && !coinciden} />
                  </Field>
                </>
              )}

              {paso === 2 && (
                <>
                  <div className="space-y-2 rounded-3xl bg-sol-soft p-4 text-sm text-amber-950 ring-2 ring-sol/30">
                    <p className="flex items-center gap-2 font-display text-base font-semibold">
                      <Users className="size-5" /> Para la persona adulta
                    </p>
                    <p>DIKEO es una app educativa para niñas, niños y adolescentes. Para crear la cuenta guardamos solo:</p>
                    <ul className="list-disc space-y-0.5 pl-5">
                      <li>un apodo (no el nombre real) y la edad,</li>
                      <li>el correo y la contraseña para entrar,</li>
                      <li>el avance en las misiones (puntos y resultados).</li>
                    </ul>
                    <p>No pedimos dirección, teléfono ni fotos, y no mostramos anuncios.</p>
                  </div>
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl p-2 hover:bg-slate-50">
                    <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} className="mt-1 size-5 accent-dikeo-azul" />
                    <span className="text-sm font-semibold text-navy">Soy una persona adulta (madre, padre, tutor o docente), leí el aviso y estoy de acuerdo con crear esta cuenta.</span>
                  </label>
                </>
              )}

              <div className="flex gap-2">
                {paso > 0 && (
                  <Button type="button" variant="outline" onClick={() => setPaso((p) => p - 1)} aria-label="Paso anterior">
                    <ArrowLeft className="size-5" />
                  </Button>
                )}
                <Button type="submit" loading={cargando} className="flex-1">
                  {paso < PASOS.length - 1 ? (
                    <>
                      Siguiente <ArrowRight className="size-5" />
                    </>
                  ) : (
                    <>
                      <UserRoundPlus className="size-5" /> Crear cuenta
                    </>
                  )}
                </Button>
              </div>
            </form>
          ))}
      </Card>
    </div>
  )
}

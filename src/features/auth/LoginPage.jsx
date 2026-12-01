import { LogIn } from 'lucide-react'
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Card, Field, inputClass, PageHeader } from '@/components/ui'
import { BotonesEdad } from '@/components/SelectorEdad'
import { useAuth } from '@/context/AuthProvider'
import { supabase } from '@/lib/supabase'

/**
 * Registro e inicio de sesión con correo y contraseña (Supabase Auth).
 * Es opcional: sin cuenta, el progreso se guarda en el dispositivo y se sube
 * a la cuenta en cuanto se inicia sesión.
 */
export default function LoginPage() {
  const { user, edad: edadGuardada, setEdad } = useAuth()
  const [modo, setModo] = useState('entrar') // 'entrar' | 'registro'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [alias, setAlias] = useState('')
  const [edad, setEdadForm] = useState(edadGuardada)
  const [cargando, setCargando] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function onSubmit(e) {
    e.preventDefault()
    if (modo === 'registro' && !edad) return toast.error('Elige tu edad para que DIKEO te hable con las palabras correctas.')
    setCargando(true)
    const { error } =
      modo === 'entrar'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { alias: alias || 'Anónimo', edad },
              // El correo de confirmación regresa a donde corre la app (localhost:5173 o Vercel).
              // Esta URL debe estar en Supabase > Authentication > URL Configuration > Redirect URLs.
              emailRedirectTo: window.location.origin,
            },
          })
    setCargando(false)
    if (error) return toast.error(error.message)
    if (modo === 'registro') {
      setEdad(edad) // también queda guardada en este dispositivo
      toast.success('¡Cuenta creada! Revisa tu correo si te pide confirmarlo.')
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeader
        icon={LogIn}
        accent="celeste"
        pose="saluda"
        title={modo === 'entrar' ? '¡Hola de nuevo!' : 'Crea tu cuenta'}
        subtitle="Guarda tus misiones, XP y medallas para no perderlas."
      />
      <p className="mb-4 rounded-3xl bg-sol-soft px-4 py-3 text-sm text-amber-900 ring-2 ring-sol/30">
        👨‍👩‍👧 Si eres menor de edad, pide a una persona adulta que te ayude a crear tu cuenta.
      </p>
      <Card>
        <form onSubmit={onSubmit} className="space-y-4">
          {modo === 'registro' && (
            <div className="space-y-2">
              <span className="text-sm font-semibold text-navy">¿Cuántos años tienes?</span>
              <BotonesEdad valor={edad} onElegir={setEdadForm} />
              <span className="block text-xs text-slate-500">La IA de DIKEO adapta las preguntas y respuestas a tu edad.</span>
            </div>
          )}
          {modo === 'registro' && (
            <Field label="Apodo" hint="No uses tu nombre real. Así te saludará DIKEO.">
              <input value={alias} onChange={(e) => setAlias(e.target.value)} className={inputClass} maxLength={30} />
            </Field>
          )}
          <Field label="Correo">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Contraseña">
            <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
          </Field>
          <Button type="submit" loading={cargando} className="w-full">
            {modo === 'entrar' ? 'Entrar' : 'Crear cuenta'}
          </Button>
        </form>
        <button
          onClick={() => setModo((m) => (m === 'entrar' ? 'registro' : 'entrar'))}
          className="mt-4 w-full text-center font-display font-semibold text-dikeo-naranja hover:underline"
        >
          {modo === 'entrar' ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Entra'}
        </button>
      </Card>
    </div>
  )
}

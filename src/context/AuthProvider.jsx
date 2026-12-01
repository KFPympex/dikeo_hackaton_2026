import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

const AuthContext = createContext(null)
const LS_EDAD = 'dikeo:edad'

const leerEdadLocal = () => {
  try {
    const n = Number(localStorage.getItem(LS_EDAD))
    return n >= 6 && n <= 17 ? n : null
  } catch {
    return null
  }
}

const COLUMNAS_PERFIL = 'id, alias, xp, edad, rol, activo, usuario'

/**
 * Lee el perfil (alias, xp, edad, rol, activo) y le pregunta a la base si la
 * cuenta es admin con la misma regla que usan los permisos (`es_admin()`).
 * Si alguna columna aún no existe, se lee sin ella.
 */
async function leerPerfil(userId) {
  let { data, error } = await supabase.from('profiles').select(COLUMNAS_PERFIL).eq('id', userId).maybeSingle()
  if (error) ({ data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle())
  if (error) throw new Error(error.message)
  if (!data) throw new Error('Tu cuenta no tiene perfil todavía.')
  const rol = String(data.rol ?? 'estudiante').trim().toLowerCase()
  const { data: admin, error: errAdmin } = await supabase.rpc('es_admin')
  return { ...data, rol, es_admin: errAdmin ? rol === 'admin' && data.activo !== false : admin === true }
}

/**
 * Expone la sesión, el perfil (alias, xp) y la edad a toda la app.
 * Uso: const { user, profile, edad, setEdad, esAdmin, signOut } = useAuth()
 *
 * La edad (6 a 17) adapta la IA. Con cuenta se guarda en el perfil; sin
 * cuenta, en este dispositivo.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [errorPerfil, setErrorPerfil] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [edadLocal, setEdadLocal] = useState(leerEdadLocal)

  useEffect(() => {
    if (!isSupabaseConfigured) return

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id

  const cargarPerfil = useCallback(async (id) => {
    try {
      const p = await leerPerfil(id)
      setProfile(p)
      setErrorPerfil(null)
    } catch (error) {
      console.warn('[DIKEO] No se pudo leer el perfil:', error.message)
      setErrorPerfil({ id, mensaje: error.message })
    }
  }, [])

  useEffect(() => {
    if (!userId) return
    cargarPerfil(userId)
    // Última vez que abrió la app (para el panel de administración)
    supabase.rpc('marcar_acceso').then(() => {})
    // Si cambian su rol o estado en Supabase, se aplica al volver a la pestaña
    const alVolver = () => document.visibilityState === 'visible' && cargarPerfil(userId)
    document.addEventListener('visibilitychange', alVolver)
    return () => document.removeEventListener('visibilitychange', alVolver)
  }, [userId, cargarPerfil])

  // Ignora un perfil viejo si la sesión cambió (p. ej. al cerrar sesión)
  const perfilActual = profile?.id === userId ? profile : null

  // Si la cuenta aún no tiene edad pero el dispositivo sí, se sube al perfil
  useEffect(() => {
    if (perfilActual && perfilActual.edad == null && edadLocal && 'edad' in perfilActual) {
      supabase
        .from('profiles')
        .update({ edad: edadLocal })
        .eq('id', perfilActual.id)
        .then(({ error }) => !error && setProfile((p) => (p ? { ...p, edad: edadLocal } : p)))
    }
  }, [perfilActual, edadLocal])

  const setEdad = useCallback(
    async (n) => {
      const edad = Math.min(17, Math.max(6, Math.round(n)))
      try {
        localStorage.setItem(LS_EDAD, String(edad))
      } catch {
        /* sin almacenamiento: solo en memoria */
      }
      setEdadLocal(edad)
      if (userId) {
        const { error } = await supabase.from('profiles').update({ edad }).eq('id', userId)
        if (!error) setProfile((p) => (p ? { ...p, edad } : p))
      }
    },
    [userId],
  )

  const refreshProfile = useCallback(() => (userId ? cargarPerfil(userId) : Promise.resolve()), [userId, cargarPerfil])

  const fallo = errorPerfil && userId && errorPerfil.id === userId ? errorPerfil.mensaje : null

  const value = {
    session,
    user: session?.user ?? null,
    profile: perfilActual,
    loading,
    // true mientras hay sesión pero el perfil (y el rol) todavía no llega
    cargandoPerfil: Boolean(userId) && !perfilActual && !fallo,
    errorPerfil: fallo,
    edad: perfilActual?.edad ?? edadLocal ?? null,
    rol: perfilActual?.rol ?? 'estudiante',
    esAdmin: perfilActual?.es_admin === true,
    pausada: perfilActual?.activo === false,
    setEdad,
    refreshProfile,
    signOut: () => supabase.auth.signOut(),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}

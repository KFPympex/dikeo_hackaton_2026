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

/** Lee el perfil completo (alias, xp, edad, rol, activo…). Las columnas que aún no existan simplemente no vienen. */
async function leerPerfil(userId) {
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).single()
  return data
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

  useEffect(() => {
    if (!userId) return
    leerPerfil(userId).then(setProfile)
    // Última vez que abrió la app (para el panel de administración)
    supabase.rpc('marcar_acceso').then(() => {})
  }, [userId])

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

  const refreshProfile = useCallback(async () => {
    if (!userId) return
    setProfile(await leerPerfil(userId))
  }, [userId])

  const value = {
    session,
    user: session?.user ?? null,
    profile: perfilActual,
    loading,
    edad: perfilActual?.edad ?? edadLocal ?? null,
    rol: perfilActual?.rol ?? 'estudiante',
    esAdmin: perfilActual?.rol === 'admin' && perfilActual?.activo !== false,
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

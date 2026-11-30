import { createContext, useContext, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

const AuthContext = createContext(null)

/**
 * Expone la sesión y el perfil (rol, alias, xp) a toda la app.
 * Uso: const { user, profile, signOut } = useAuth()
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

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
    supabase
      .from('profiles')
      .select('id, alias, role, xp')
      .eq('id', userId)
      .single()
      .then(({ data }) => setProfile(data))
  }, [userId])

  // Ignora un perfil viejo si la sesión cambió (p. ej. al cerrar sesión)
  const perfilActual = profile?.id === userId ? profile : null

  const value = {
    session,
    user: session?.user ?? null,
    profile: perfilActual,
    role: perfilActual?.role ?? 'ciudadano',
    loading,
    refreshProfile: async () => {
      if (!userId) return
      const { data } = await supabase.from('profiles').select('id, alias, role, xp').eq('id', userId).single()
      setProfile(data)
    },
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

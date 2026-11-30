import { Navigate } from 'react-router-dom'
import { Card, Spinner } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'

/**
 * Protege una ruta por rol. Ojo: esto solo oculta la pantalla;
 * la seguridad real está en las políticas RLS de Supabase.
 */
export default function RequireRole({ roles, children }) {
  const { user, role, profile, loading } = useAuth()

  if (loading || (user && !profile)) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(role)) {
    return (
      <Card>
        <h2 className="font-semibold text-navy">Sin acceso</h2>
        <p className="mt-1 text-sm text-slate-600">Tu cuenta no tiene permisos para ver esta sección.</p>
      </Card>
    )
  }
  return children
}

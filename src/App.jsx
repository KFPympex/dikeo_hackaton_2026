import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import RequireRole from '@/components/layout/RequireRole'
import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'

// Cada módulo se carga solo cuando se visita (más rápido en celular)
const OrientadorPage = lazy(() => import('@/features/orientador/OrientadorPage'))
const BuzonPage = lazy(() => import('@/features/buzon/BuzonPage'))
const SeguimientoPage = lazy(() => import('@/features/buzon/SeguimientoPage'))
const JuegosPage = lazy(() => import('@/features/juegos/JuegosPage'))
const GamePage = lazy(() => import('@/features/juegos/GamePage'))
const MapaPage = lazy(() => import('@/features/mapa/MapaPage'))
const AdminPage = lazy(() => import('@/features/admin/AdminPage'))
const LoginPage = lazy(() => import('@/features/auth/LoginPage'))

/**
 * Mapa de rutas de la app. Cada módulo vive en src/features/<modulo>.
 * Si agregan una pantalla nueva, regístrenla aquí.
 */
export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />

        {/* Módulo 1 · Pareja A */}
        <Route path="orientador" element={<OrientadorPage />} />

        {/* Módulo 2 · Pareja B */}
        <Route path="buzon" element={<BuzonPage />} />
        <Route path="buzon/seguimiento" element={<SeguimientoPage />} />

        {/* Módulo 3 · Pareja C */}
        <Route path="juegos" element={<JuegosPage />} />
        <Route path="juegos/:gameId" element={<GamePage />} />

        {/* Módulo 4 · Pareja D */}
        <Route path="mapa" element={<MapaPage />} />

        <Route path="login" element={<LoginPage />} />

        <Route
          path="admin"
          element={
            <RequireRole roles={['admin', 'institucion']}>
              <AdminPage />
            </RequireRole>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

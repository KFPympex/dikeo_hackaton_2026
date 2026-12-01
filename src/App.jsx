import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'

// Cada pantalla se descarga solo cuando se visita (más rápido en celular)
const MisionesPage = lazy(() => import('@/features/misiones/MisionesPage'))
const LogrosPage = lazy(() => import('@/features/misiones/LogrosPage'))
const GamePage = lazy(() => import('@/features/juegos/GamePage'))
const LoginPage = lazy(() => import('@/features/auth/LoginPage'))

/**
 * Rutas de DIKEO. La app gira alrededor del Mapa de Misiones:
 *   /            → inicio (tu progreso y la misión que sigue)
 *   /misiones    → mapa 3D con las cinco zonas
 *   /juegos/:id  → una misión (juego o quiz)
 *   /logros      → nivel, medallas e insignias
 */
export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="misiones" element={<MisionesPage />} />
        <Route path="juegos/:gameId" element={<GamePage />} />
        <Route path="logros" element={<LogrosPage />} />
        <Route path="login" element={<LoginPage />} />

        {/* Rutas de la versión anterior: llevan al mapa */}
        <Route path="juegos" element={<Navigate to="/misiones" replace />} />
        <Route path="mapa" element={<Navigate to="/misiones" replace />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

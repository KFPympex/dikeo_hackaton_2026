import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { registerSW } from 'virtual:pwa-register'
import App from './App.jsx'
import { AuthProvider } from './context/AuthProvider.jsx'
import './index.css'

// Si se publicó una versión nueva mientras la app estaba abierta, una pantalla
// puede pedir un archivo que ya no existe: se recarga para traer la versión nueva.
window.addEventListener('vite:preloadError', () => window.location.reload())

// Versión instalada (PWA): en cuanto se publica una versión nueva, se instala y
// la página se recarga sola. Sin esto, el navegador seguía mostrando la versión
// guardada (por ejemplo, sin el panel de administración) hasta recargar dos veces.
registerSW({
  immediate: true,
  onRegisteredSW(_url, registro) {
    if (!registro) return
    const revisar = () => registro.update().catch(() => {})
    setInterval(revisar, 15 * 60 * 1000)
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && revisar())
  },
})

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <App />
          <Toaster richColors position="top-center" />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)

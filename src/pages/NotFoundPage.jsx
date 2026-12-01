import { Link } from 'react-router-dom'
import { Mascota } from '@/components/ui'

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <Mascota pose="curioso" className="w-40" />
      <h1 className="mt-4 text-3xl font-bold text-navy">¡Uy! DIKEO no encuentra este lugar</h1>
      <p className="mt-1 text-lg">Parece que este camino no existe en la ciudad.</p>
      <Link
        to="/"
        className="btn-juego mt-6 inline-flex rounded-full bg-dikeo-naranja px-7 py-3.5 font-display text-lg font-semibold text-white [--sombra:#9c4a1c]"
      >
        Volver al inicio
      </Link>
    </div>
  )
}

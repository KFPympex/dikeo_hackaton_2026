import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="py-20 text-center">
      <p className="text-6xl">🧭</p>
      <h1 className="mt-4 text-2xl font-bold text-navy">Esta página no existe</h1>
      <Link to="/" className="mt-4 inline-block font-semibold text-turquesa-dark hover:underline">
        Volver al inicio
      </Link>
    </div>
  )
}

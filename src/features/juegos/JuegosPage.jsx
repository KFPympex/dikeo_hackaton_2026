import { Gamepad2, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Card, PageHeader } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import { INSIGNIAS, JUEGOS } from './catalogo'

const ESTADO_BADGE = {
  listo: null,
  en_construccion: <Badge tone="warning">En construcción</Badge>,
  extra: <Badge tone="info">Con IA</Badge>,
}

/**
 * Módulo 3 · Juegos (Pareja C)
 */
export default function JuegosPage() {
  const { user, profile } = useAuth()
  const xp = profile?.xp ?? 0
  const siguiente = INSIGNIAS.find((i) => i.xp > xp)
  const anterior = [...INSIGNIAS].reverse().find((i) => i.xp <= xp)
  const progreso = siguiente ? Math.round(((xp - (anterior?.xp ?? 0)) / (siguiente.xp - (anterior?.xp ?? 0))) * 100) : 100

  return (
    <div>
      <PageHeader icon={Gamepad2} title="Juegos" subtitle="Aprende tus derechos y a resolver conflictos jugando." />

      <Card className="mb-6 flex flex-wrap items-center gap-6 bg-navy text-white">
        <div className="flex items-center gap-3">
          <Trophy className="size-10 text-turquesa" />
          <div>
            <p className="text-3xl font-extrabold">{xp} XP</p>
            <p className="text-sm text-white/70">{user ? (anterior ? `${anterior.emoji} ${anterior.nombre}` : 'Juega para ganar tu primera insignia') : 'Inicia sesión para guardar tu XP'}</p>
          </div>
        </div>
        {siguiente && (
          <div className="min-w-48 flex-1">
            <p className="mb-1 text-sm text-white/70">
              Siguiente: {siguiente.emoji} {siguiente.nombre} ({siguiente.xp} XP)
            </p>
            <div className="h-3 rounded-full bg-white/15">
              <div className="h-3 rounded-full bg-turquesa transition-all" style={{ width: `${progreso}%` }} />
            </div>
          </div>
        )}
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        {JUEGOS.map((j) => (
          <Link
            key={j.id}
            to={`/juegos/${j.id}`}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-turquesa hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-4xl">{j.emoji}</span>
              {ESTADO_BADGE[j.estado]}
            </div>
            <h2 className="mt-3 text-lg font-bold text-navy">{j.titulo}</h2>
            <p className="mt-1 text-sm text-slate-600">{j.descripcion}</p>
            <p className="mt-3 text-xs font-medium text-turquesa-dark">
              {j.tema} · hasta {j.xpMax} XP
            </p>
          </Link>
        ))}
      </div>
    </div>
  )
}

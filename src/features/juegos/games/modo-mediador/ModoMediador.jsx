import { Send } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button, Card, inputClass } from '@/components/ui'
import { turnoMediador } from '../../api'

/**
 * Modo Mediador (EXTRA, con IA). La Edge Function `mediador` interpreta a dos
 * compañeros en conflicto; el jugador media. Al final la IA evalúa (0–10).
 * El escenario y sus personajes se definen en supabase/functions/mediador/index.ts
 */
const ESCENARIO = {
  id: 'proyecto-equipo',
  intro:
    'Sofía y Mateo tienen que entregar un proyecto en equipo mañana. Sofía dice que Mateo no hizo nada; Mateo dice que Sofía nunca lo dejó opinar. Están muy enojados. Tú eres quien media.',
}

const COLORES = { Sofía: 'bg-pink-50 border-pink-200', Mateo: 'bg-amber-50 border-amber-200', Narrador: 'bg-slate-50 border-slate-200' }

export default function ModoMediador({ onFinish }) {
  const [mensajes, setMensajes] = useState([]) // { personaje, texto }
  const [texto, setTexto] = useState('')
  const [cargando, setCargando] = useState(false)
  const [evaluacion, setEvaluacion] = useState(null)

  async function enviar(e) {
    e.preventDefault()
    if (!texto.trim() || cargando) return
    const nuevo = { personaje: 'Tú', texto: texto.trim() }
    const historial = [...mensajes, nuevo]
    setMensajes(historial)
    setTexto('')
    setCargando(true)
    try {
      const data = await turnoMediador({ escenarioId: ESCENARIO.id, historial, mensaje: nuevo.texto })
      setMensajes((prev) => [...prev, ...data.respuestas])
      if (data.terminado) setEvaluacion(data.evaluacion)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card className="bg-celeste-soft text-navy">{ESCENARIO.intro}</Card>

      <div className="space-y-2">
        {mensajes.map((m, idx) => (
          <div
            key={idx}
            className={`max-w-[85%] rounded-2xl border px-4 py-2 text-sm ${m.personaje === 'Tú' ? 'ml-auto border-navy bg-navy text-white' : COLORES[m.personaje] ?? COLORES.Narrador}`}
          >
            <b>{m.personaje}:</b> {m.texto}
          </div>
        ))}
        {cargando && <p className="text-sm text-slate-500">Sofía y Mateo están pensando…</p>}
      </div>

      {evaluacion ? (
        <Card className="space-y-3">
          <h3 className="font-bold text-navy">Evaluación: {evaluacion.puntaje}/10</h3>
          <p className="text-sm text-slate-600">{evaluacion.comentario}</p>
          <Button onClick={() => onFinish({ score: evaluacion.puntaje, total: 10 })}>Ver resultado</Button>
        </Card>
      ) : (
        <form onSubmit={enviar} className="flex gap-2">
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="¿Qué les dices?" className={inputClass} />
          <Button type="submit" loading={cargando} aria-label="Enviar">
            <Send className="size-4" />
          </Button>
        </form>
      )}
    </div>
  )
}

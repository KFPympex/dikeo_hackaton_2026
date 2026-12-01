import { CircleCheck, CircleX, Lightbulb, PencilLine, Send, Sparkles } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Button, cx, Mascota } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import { evaluarRespuesta } from '@/lib/ia'
import { ABIERTAS } from './bancos'

/** Quita acentos, mayúsculas y espacios extra para comparar respuestas. */
const normalizar = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ]/g, '')

/**
 * Preguntas para escribir: completar espacios y respuestas abiertas.
 * Las abiertas las revisa la IA con palabras para tu edad.
 */
export default function Abiertas({ banco, onFinish }) {
  const { edad } = useAuth()
  const preguntas = ABIERTAS[banco] ?? []
  const [idx, setIdx] = useState(0)
  const [valores, setValores] = useState([])
  const [texto, setTexto] = useState('')
  const [revision, setRevision] = useState(null) // { correcta, retro, conIA? }
  const [revisando, setRevisando] = useState(false)
  const [aciertos, setAciertos] = useState(0)
  const [pista, setPista] = useState(false)

  const actual = preguntas[idx]
  if (!actual) return <p>No hay preguntas para esta misión.</p>
  const partes = actual.tipo === 'completar' ? actual.frase.split('___') : []
  const espacios = partes.length - 1

  async function revisar() {
    if (revision || revisando) return
    let r
    if (actual.tipo === 'completar') {
      const bien = actual.respuestas.every((validas, i) => validas.some((v) => normalizar(v) === normalizar(valores[i])))
      r = { correcta: bien, retro: bien ? '¡Exacto! Lo escribiste muy bien.' : 'Casi. Revisa la respuesta correcta abajo.' }
    } else {
      setRevisando(true)
      r = await evaluarRespuesta({ pregunta: actual.pregunta, ideaClave: actual.ideaClave, respuesta: texto, edad })
      setRevisando(false)
    }
    setRevision(r)
    if (r.correcta) setAciertos((a) => a + 1)
  }

  function siguiente() {
    if (idx + 1 >= preguntas.length) {
      onFinish({ score: aciertos, total: preguntas.length })
      return
    }
    setIdx(idx + 1)
    setValores([])
    setTexto('')
    setRevision(null)
    setPista(false)
  }

  const listo = actual.tipo === 'completar' ? Array.from({ length: espacios }, (_, i) => (valores[i] ?? '').trim()).every(Boolean) : texto.trim().length > 0

  return (
    <div className="space-y-5">
      {/* Avance */}
      <div className="flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-turquesa to-dikeo-azul" animate={{ width: `${((idx + (revision ? 1 : 0)) / preguntas.length) * 100}%` }} />
        </div>
        <span className="rounded-full bg-dikeo-azul/10 px-3 py-1 font-display font-semibold text-dikeo-azul">
          {idx + 1}/{preguntas.length}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-4">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-violeta-soft px-3 py-1 text-xs font-bold text-violeta">
            <PencilLine className="size-3.5" /> {actual.tipo === 'completar' ? 'Completa los espacios' : 'Responde con tus palabras'}
          </p>

          {actual.tipo === 'completar' ? (
            <p className="text-2xl leading-[2.4] font-bold text-navy sm:text-3xl">
              {partes.map((parte, i) => (
                <span key={i}>
                  {parte}
                  {i < espacios && (
                    <input
                      value={valores[i] ?? ''}
                      onChange={(e) => setValores((v) => Object.assign([...v], { [i]: e.target.value }))}
                      onKeyDown={(e) => e.key === 'Enter' && listo && revisar()}
                      disabled={!!revision}
                      aria-label={`Espacio ${i + 1}`}
                      autoComplete="off"
                      className={cx(
                        'mx-1 inline-block w-32 border-b-4 bg-dikeo-naranja-soft px-2 py-0.5 text-center align-baseline outline-none sm:w-40',
                        'rounded-t-xl font-display text-dikeo-naranja focus:bg-white',
                        revision && (revision.correcta ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-rose-400 bg-rose-50 text-rose-700'),
                        !revision && 'border-dikeo-naranja',
                      )}
                    />
                  )}
                </span>
              ))}
            </p>
          ) : (
            <>
              <h2 className="text-2xl leading-snug font-bold text-navy sm:text-3xl">{actual.pregunta}</h2>
              <textarea
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                disabled={!!revision || revisando}
                rows={4}
                maxLength={600}
                placeholder="Escribe aquí tu respuesta…"
                className="w-full resize-none rounded-3xl border-2 border-dikeo-azul/15 bg-white p-4 text-lg font-semibold text-navy outline-none focus:border-dikeo-azul focus:ring-4 focus:ring-dikeo-azul/15"
              />
              <p className="text-xs text-slate-400">No escribas tu nombre, dirección ni datos de otras personas.</p>
            </>
          )}

          {!revision && actual.pista && (
            <button type="button" onClick={() => setPista(true)} className="flex items-center gap-1 text-sm font-bold text-amber-600 hover:underline">
              <Lightbulb className="size-4" /> {pista ? actual.pista : 'Ver una pista'}
            </button>
          )}

          {revision && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cx('relative overflow-hidden rounded-3xl p-4 pr-24', revision.correcta ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900')}
              role="status"
            >
              <Mascota pose={revision.correcta ? 'saluda' : 'curioso'} className="absolute -right-1 -bottom-2 w-24" />
              <p className="flex items-center gap-1.5 font-display text-lg font-semibold">
                {revision.correcta ? <CircleCheck className="size-5" /> : <CircleX className="size-5" />}
                {revision.correcta ? '¡Muy bien!' : '¡Casi!'}
                {revision.conIA && <Sparkles className="size-4 text-violeta" aria-label="Revisado por la IA" />}
              </p>
              <p className="mt-1">{revision.retro}</p>
              {actual.tipo === 'completar' ? (
                !revision.correcta && (
                  <p className="mt-2 text-sm">
                    <b>Respuesta:</b> {actual.respuestas.map((r) => r[0]).join(' · ')}
                  </p>
                )
              ) : (
                <p className="mt-2 text-sm">
                  <b>Un ejemplo de respuesta:</b> {actual.ejemplo}
                </p>
              )}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      {revision ? (
        <Button size="lg" className="w-full" onClick={siguiente}>
          {idx + 1 >= preguntas.length ? 'Ver resultado' : 'Siguiente'}
        </Button>
      ) : (
        <Button size="lg" className="w-full" onClick={revisar} disabled={!listo} loading={revisando}>
          <Send className="size-5" /> {revisando ? 'DIKEO está leyendo…' : 'Revisar'}
        </Button>
      )}
    </div>
  )
}

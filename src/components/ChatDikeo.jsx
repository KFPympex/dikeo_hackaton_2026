import { Lock, LogIn, MessageCircleQuestion, Phone, Send, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { cx, Mascota } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import { grupoEdad, preguntarDuda } from '@/lib/ia'

/** Sugerencias según la edad. */
const SUGERENCIAS = {
  peques: ['¿Qué son los derechos?', '¿Qué hago si alguien me molesta?', '¿Qué es ser justo?'],
  medianos: ['¿Qué es la discriminación?', '¿Cómo decido bien si mis amigos me presionan?', '¿Qué hago si veo bullying?'],
  grandes: ['¿Qué diferencia hay entre igualdad y equidad?', '¿Cómo denuncio algo de forma anónima?', '¿Qué hago si me acosan en redes?'],
}

/**
 * "Pregúntale a DIKEO": chat con IA que responde dudas con palabras para la
 * edad elegida. Botón flotante; `tema` da contexto de lo que se estudia.
 * Solo para cuentas registradas (el servidor también lo revisa); sin cuenta
 * se invita a crear una.
 */
export default function ChatDikeo({ tema }) {
  const { edad, user } = useAuth()
  const grupo = grupoEdad(edad)
  const [abierto, setAbierto] = useState(false)
  const [mensajes, setMensajes] = useState([]) // { role, content, crisis? }
  const [texto, setTexto] = useState('')
  const [pensando, setPensando] = useState(false)
  const fin = useRef(null)

  useEffect(() => {
    fin.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes, pensando])

  async function enviar(contenido) {
    const mensaje = contenido.trim()
    if (!mensaje || pensando) return
    const historial = mensajes.map(({ role, content }) => ({ role, content }))
    setMensajes((m) => [...m, { role: 'user', content: mensaje }])
    setTexto('')
    setPensando(true)
    try {
      const r = await preguntarDuda({ mensaje, historial, edad, tema })
      setMensajes((m) => [...m, { role: 'assistant', content: r.respuesta, crisis: r.crisis }])
    } catch {
      setMensajes((m) => [
        ...m,
        { role: 'assistant', content: 'Uy, ahorita no puedo pensar bien. Intenta otra vez en un ratito. Si necesitas ayuda urgente, llama al 911.' },
      ])
    } finally {
      setPensando(false)
    }
  }

  return (
    <>
      {/* Botón flotante */}
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        className="btn-juego fixed right-4 bottom-28 z-[1100] flex items-center gap-2 rounded-full bg-dikeo-azul py-2 pr-4 pl-2 font-display font-semibold text-white [--sombra:#22356e] md:bottom-6"
      >
        <Mascota pose="curioso" className="size-10 -my-2" />
        <span className="hidden sm:inline">Pregúntale a DIKEO</span>
        {user ? <MessageCircleQuestion className="size-5 sm:hidden" /> : <Lock className="size-4" aria-label="Necesitas cuenta" />}
      </button>

      <AnimatePresence>
        {abierto && (
          <motion.section
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            aria-label="Pregúntale a DIKEO"
            className="fixed inset-x-3 bottom-28 z-[1200] flex max-h-[70dvh] flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-lift ring-2 ring-dikeo-azul/10 md:inset-x-auto md:right-6 md:bottom-6 md:w-[380px]"
          >
            <header className="flex items-center gap-2 bg-gradient-to-r from-dikeo-azul to-[#4f6fd0] p-3 text-white">
              <Mascota pose="saluda" className="size-12 -my-2" />
              <div className="flex-1 leading-tight">
                <p className="font-display text-lg font-semibold">Pregúntale a DIKEO</p>
                <p className="text-xs text-white/80">{grupo ? `Respuestas para ${edad} años` : 'Resuelve tus dudas'}</p>
              </div>
              <button type="button" onClick={() => setAbierto(false)} className="grid size-9 place-items-center rounded-full bg-white/15" aria-label="Cerrar">
                <X className="size-5" />
              </button>
            </header>

            {!user ? (
              <div className="space-y-3 p-5 text-center">
                <Mascota pose="curioso" className="mx-auto w-28" />
                <p className="font-display text-xl font-semibold text-navy">Crea tu cuenta para hablar con DIKEO</p>
                <p className="text-sm text-slate-600">
                  El chat con inteligencia artificial es para quienes tienen cuenta. Así DIKEO te contesta con palabras para tu edad y tu
                  progreso queda guardado.
                </p>
                <Link
                  to="/login"
                  onClick={() => setAbierto(false)}
                  className="btn-juego inline-flex items-center gap-2 rounded-full bg-dikeo-naranja px-6 py-3 font-display text-lg font-semibold text-white [--sombra:#9c4a1c]"
                >
                  <LogIn className="size-5" /> Crear cuenta o entrar
                </Link>
                <p className="flex items-center justify-center gap-3 text-xs font-bold text-slate-500">
                  ¿Necesitas ayuda ahora?
                  <a href="tel:911" className="inline-flex items-center gap-1 text-coral hover:underline">
                    <Phone className="size-3.5" /> 911
                  </a>
                  <a href="tel:089" className="inline-flex items-center gap-1 text-coral hover:underline">
                    <Phone className="size-3.5" /> 089
                  </a>
                </p>
              </div>
            ) : (
            <>
            <div className="flex-1 space-y-3 overflow-y-auto p-3" aria-live="polite">
              {mensajes.length === 0 && (
                <div className="space-y-2">
                  <p className="rounded-2xl rounded-tl-sm bg-celeste-soft p-3 text-sm text-navy">
                    ¡Hola! Pregúntame lo que quieras sobre tus derechos, cómo decidir bien o cómo resolver un problema sin pelear.
                  </p>
                  {(SUGERENCIAS[grupo?.id] ?? SUGERENCIAS.medianos).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => enviar(s)}
                      className="block w-full rounded-2xl border-2 border-dikeo-azul/15 px-3 py-2 text-left text-sm font-bold text-dikeo-azul hover:bg-dikeo-azul/5"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {mensajes.map((m, i) => (
                <div key={i} className={cx('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                  <div
                    className={cx(
                      'max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap',
                      m.role === 'user' ? 'rounded-br-sm bg-dikeo-naranja text-white' : 'rounded-tl-sm bg-celeste-soft text-navy',
                    )}
                  >
                    {m.content}
                    {m.crisis && (
                      <span className="mt-2 flex flex-wrap gap-2">
                        <a href="tel:911" className="inline-flex items-center gap-1 rounded-full bg-coral px-3 py-1 font-bold text-white">
                          <Phone className="size-3.5" /> 911
                        </a>
                        <a href="tel:089" className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 font-bold text-coral">
                          <Phone className="size-3.5" /> 089
                        </a>
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {pensando && (
                <div className="flex items-center gap-1 rounded-2xl bg-celeste-soft px-3 py-2 text-sm text-slate-500 w-fit">
                  DIKEO está pensando
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-1.5 animate-bounce rounded-full bg-dikeo-azul" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              )}
              <div ref={fin} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                enviar(texto)
              }}
              className="flex gap-2 border-t-2 border-slate-100 p-2"
            >
              <input
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                maxLength={500}
                placeholder="Escribe tu duda…"
                className="min-w-0 flex-1 rounded-full bg-slate-100 px-4 text-sm font-semibold text-navy outline-none focus:ring-2 focus:ring-dikeo-azul/30"
              />
              <button
                type="submit"
                disabled={!texto.trim() || pensando}
                className="btn-juego grid size-11 shrink-0 place-items-center rounded-full bg-dikeo-naranja text-white [--sombra:#9c4a1c] disabled:opacity-40"
                aria-label="Enviar"
              >
                <Send className="size-5" />
              </button>
            </form>
            <p className="px-3 pb-2 text-center text-[11px] text-slate-400">No escribas tu nombre, dirección ni datos de otras personas.</p>
            </>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}

import { MessageCircle, Send, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import CrisisBanner from '@/components/CrisisBanner'
import { Button, Card, PageHeader } from '@/components/ui'
import { AVISO_LEGAL } from '@/config/emergencia'
import { useSpeech } from '@/hooks/useSpeech'
import { consultarOrientador } from './api'
import RutaCard from './components/RutaCard'
import VoiceButton from './components/VoiceButton'

const EJEMPLOS = [
  'Un policía me pidió dinero para no llevarme',
  'En la escuela me molestan todos los días y los maestros no hacen nada',
  'No me dejaron entrar a un lugar por mi forma de vestir',
]

/**
 * Módulo 1 · Orientador con IA (Pareja A)
 * Flujo: el usuario escribe o habla → Edge Function `orientador` → respuesta + ruta de acción.
 */
export default function OrientadorPage() {
  const [mensajes, setMensajes] = useState([]) // { role, content, data? }
  const [texto, setTexto] = useState('')
  const [cargando, setCargando] = useState(false)
  const { speak, cancel, speaking, supported: ttsSupported } = useSpeech()
  const finRef = useRef(null)

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes, cargando])

  async function enviar(contenido) {
    const mensaje = contenido.trim()
    if (!mensaje || cargando) return

    const historial = mensajes.map(({ role, content }) => ({ role, content }))
    setMensajes((prev) => [...prev, { role: 'user', content: mensaje }])
    setTexto('')
    setCargando(true)

    try {
      const data = await consultarOrientador({ mensaje, historial })
      setMensajes((prev) => [...prev, { role: 'assistant', content: data.respuesta, data }])
    } catch (err) {
      toast.error(err.message || 'El orientador no está disponible. Intenta de nuevo.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        icon={MessageCircle}
        title="Orientador"
        subtitle="Cuéntanos qué pasó, con tus palabras o con tu voz. Te ayudamos a entender tus derechos y qué hacer."
      />

      <div className="space-y-4">
        {mensajes.length === 0 && (
          <Card>
            <p className="text-sm text-slate-600">Prueba con un ejemplo:</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {EJEMPLOS.map((ej) => (
                <button
                  key={ej}
                  onClick={() => enviar(ej)}
                  className="rounded-full bg-celeste-soft px-3 py-1.5 text-left text-sm text-navy hover:bg-turquesa"
                >
                  {ej}
                </button>
              ))}
            </div>
          </Card>
        )}

        {mensajes.map((m, idx) =>
          m.role === 'user' ? (
            <div key={idx} className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-navy px-4 py-3 text-white">
              {m.content}
            </div>
          ) : (
            <div key={idx} className="space-y-3">
              {m.data?.crisis && <CrisisBanner />}
              <div className="max-w-[90%] rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm">
                <p className="whitespace-pre-wrap">{m.content}</p>
                {ttsSupported && (
                  <button
                    onClick={() => (speaking ? cancel() : speak(m.content))}
                    className="mt-2 flex items-center gap-1 text-xs text-slate-500 hover:text-navy"
                  >
                    {speaking ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
                    {speaking ? 'Detener' : 'Escuchar'}
                  </button>
                )}
              </div>
              <RutaCard ruta={m.data?.ruta} categoria={m.data?.categoria} />
            </div>
          ),
        )}

        {cargando && <div className="w-fit rounded-2xl bg-white px-4 py-3 text-slate-500 shadow-sm">Analizando tu caso…</div>}
        <div ref={finRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          enviar(texto)
        }}
        className="sticky bottom-20 mt-6 flex items-end gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg md:bottom-4"
      >
        <VoiceButton onText={(t) => setTexto((prev) => (prev ? `${prev} ${t}` : t))} disabled={cargando} />
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              enviar(texto)
            }
          }}
          rows={1}
          placeholder="Escribe lo que pasó…"
          className="max-h-40 min-h-11 flex-1 resize-none rounded-xl px-3 py-2.5 text-sm outline-none"
        />
        <Button type="submit" loading={cargando} disabled={!texto.trim()} aria-label="Enviar">
          <Send className="size-4" />
        </Button>
      </form>
      <p className="mt-2 text-center text-xs text-slate-500">
        No compartas tu nombre completo, dirección ni datos de otras personas. {AVISO_LEGAL}
      </p>
    </div>
  )
}

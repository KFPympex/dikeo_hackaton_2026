import { LoaderCircle, Mic, Square } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder'
import { transcribirAudio } from '../api'

/** Botón de micrófono: graba, transcribe con Whisper y entrega el texto. */
export default function VoiceButton({ onText, disabled }) {
  const { recording, start, stop, supported } = useVoiceRecorder()
  const [transcribing, setTranscribing] = useState(false)

  if (!supported) return null

  async function handleClick() {
    try {
      if (!recording) {
        await start()
        return
      }
      const blob = await stop()
      setTranscribing(true)
      const texto = await transcribirAudio(blob)
      onText(texto)
    } catch (err) {
      toast.error(err.name === 'NotAllowedError' ? 'Necesitamos permiso para usar tu micrófono.' : err.message)
    } finally {
      setTranscribing(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || transcribing}
      aria-label={recording ? 'Detener grabación' : 'Hablar'}
      className={`grid size-11 shrink-0 place-items-center rounded-full transition ${
        recording ? 'animate-pulse bg-coral text-white ring-4 ring-coral/25' : 'bg-turquesa-soft text-turquesa-dark hover:bg-turquesa hover:text-navy'
      } disabled:opacity-50`}
    >
      {transcribing ? (
        <LoaderCircle className="size-5 animate-spin" />
      ) : recording ? (
        <Square className="size-5" />
      ) : (
        <Mic className="size-5" />
      )}
    </button>
  )
}

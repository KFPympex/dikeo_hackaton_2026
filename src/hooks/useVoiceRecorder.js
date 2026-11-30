import { useCallback, useRef, useState } from 'react'

/**
 * Graba audio del micrófono con MediaRecorder.
 *   const { recording, start, stop, supported } = useVoiceRecorder()
 *   const blob = await stop()
 */
export function useVoiceRecorder() {
  const [recording, setRecording] = useState(false)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])

  const supported = typeof window !== 'undefined' && 'MediaRecorder' in window && !!navigator.mediaDevices

  const start = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const recorder = new MediaRecorder(stream)
    chunksRef.current = []
    recorder.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data)
    recorder.start()
    recorderRef.current = recorder
    setRecording(true)
  }, [])

  const stop = useCallback(
    () =>
      new Promise((resolve) => {
        const recorder = recorderRef.current
        if (!recorder) return resolve(null)
        recorder.onstop = () => {
          recorder.stream.getTracks().forEach((t) => t.stop())
          setRecording(false)
          resolve(new Blob(chunksRef.current, { type: recorder.mimeType }))
        }
        recorder.stop()
      }),
    [],
  )

  return { recording, start, stop, supported }
}

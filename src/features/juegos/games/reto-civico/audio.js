// ==========================================================
//  audio.js  -  Música y efectos (port de audio.py de Reto Cívico)
//  Los navegadores no dejan sonar nada hasta el primer toque, por eso
//  iniciar() se llama al salir de la pantalla de título.
//  Si el audio falla, el juego sigue sin sonido.
// ==========================================================

const ARCHIVOS = import.meta.glob('./sonidos/*.ogg', { eager: true, import: 'default', query: '?url' })
const url = (nombre) => ARCHIVOS[`./sonidos/${nombre}.ogg`]

const EFECTOS = ['tap', 'bien', 'mal', 'intro', 'rapido', 'fin']
const VOLUMEN_MUSICA = 0.45

export function crearAudio() {
  let listo = false
  let pistaActual = null
  let musica = null
  const efectos = {}
  const estado = { silencio: false }

  return {
    estado,
    iniciar() {
      if (listo) return
      try {
        for (const n of EFECTOS) {
          const a = new Audio(url(n))
          a.volume = 0.5
          a.preload = 'auto'
          efectos[n] = a
        }
        listo = true
      } catch (error) {
        console.warn('Audio no disponible:', error)
      }
    },
    musica(nombre) {
      if (!listo || nombre === pistaActual) return
      try {
        musica?.pause()
        musica = new Audio(url(nombre))
        musica.loop = true
        musica.volume = estado.silencio ? 0 : VOLUMEN_MUSICA
        musica.play().catch(() => {})
        pistaActual = nombre
      } catch (error) {
        console.warn('No se pudo tocar la música:', error)
      }
    },
    efecto(nombre) {
      if (!listo || estado.silencio || !efectos[nombre]) return
      const s = efectos[nombre].cloneNode()
      s.volume = 0.5
      s.play().catch(() => {})
    },
    alternarSilencio() {
      estado.silencio = !estado.silencio
      if (musica) musica.volume = estado.silencio ? 0 : VOLUMEN_MUSICA
    },
    detener() {
      musica?.pause()
      musica = null
      pistaActual = null
    },
  }
}

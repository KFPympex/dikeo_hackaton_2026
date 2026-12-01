// ==========================================================
//  ¡RETO CÍVICO RELÁMPAGO!  (port de main.py)
//  Retos rápidos sobre actos cívicos (ODS 16). Lienzo de 960 x 540.
// ==========================================================
import { crearAudio } from './audio'
import * as d from './dibujo'
import { RETOS } from './microjuegos'

const { ANCHO, ALTO } = d
const VIDAS = 4
const ACIERTOS_PARA_ACELERAR = 4
const VEL_MAXIMA = 2.0
const CONTINUAR = ['Space', 'Enter', 'NumpadEnter']

const TEMAS = {
  'Símbolos patrios': [
    [200, 40, 60],
    [220, 60, 80],
  ],
  Ceremonia: [
    [30, 140, 90],
    [45, 160, 105],
  ],
  Ciudadanía: [
    [60, 90, 200],
    [80, 110, 220],
  ],
}

const aleatorio = (a, b) => a + Math.random() * (b - a)
const dentro = ([x, y, w, h], [px, py]) => px >= x && px < x + w && py >= y && py < y + h
const barajar = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

class Boton {
  constructor(rect, texto, color, tam = 44) {
    Object.assign(this, { rect, texto, color, tam })
  }
  dibujar(ctx, t = 0) {
    const [x, y, w, h] = this.rect
    const yy = y + Math.floor(Math.sin(t * 3 + x) * 3)
    d.caja(ctx, [x, yy, w, h], this.color, d.OSCURO, 4, 24)
    d.texto(ctx, this.texto, this.tam, d.BLANCO, x + w / 2, yy + h / 2 + 2)
  }
  tocado(toques) {
    return toques.some((p) => dentro(this.rect, p))
  }
}

export class Juego {
  /** @param canvas lienzo · @param opciones { onFinish, dpr } */
  constructor(canvas, { onFinish, dpr = 1 } = {}) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.dpr = dpr
    this.onFinish = onFinish
    this.audio = crearAudio()
    this.estado = 'menu'
    this.t = 0
    this.relojEstado = 0
    this.mejor = 0
    this.micro = null
    this.practica = false
    this.audioListo = false
    this.estrellas = []
    this.btnJugar = new Boton([330, 330, 300, 80], '¡JUGAR!', d.VERDE, 52)
    this.btnPractica = new Boton([330, 430, 300, 66], 'Práctica', d.AZUL, 40)
    // Adaptación a DIKEO: al terminar la partida se puede cerrar la misión
    this.btnOtra = new Boton([80, 420, 250, 72], 'Otra vez', d.VERDE, 44)
    this.btnTerminar = new Boton([355, 420, 250, 72], 'Terminar misión', d.NARANJA, 36)
    this.btnMenu = new Boton([630, 420, 250, 72], 'Menú', d.AZUL, 44)
    this.btnVolver = new Boton([380, 460, 200, 60], 'Menú', d.MORADO, 38)
    this.tarjetasPractica = RETOS.map((clase, i) => [clase, [40 + (i % 5) * 180, 150 + Math.floor(i / 5) * 150, 160, 130]])

    this.toques = []
    this.teclas = []
    this.registrarEntrada()
    this.ultimo = performance.now()
    this.bucle = this.bucle.bind(this)
    this.raf = requestAnimationFrame(this.bucle)
  }

  registrarEntrada() {
    this.alTecla = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault()
      if (!e.repeat) this.teclas.push(e.code)
    }
    this.alTocar = (e) => {
      e.preventDefault()
      const r = this.canvas.getBoundingClientRect()
      this.toques.push([((e.clientX - r.left) / r.width) * ANCHO, ((e.clientY - r.top) / r.height) * ALTO])
    }
    window.addEventListener('keydown', this.alTecla)
    this.canvas.addEventListener('pointerdown', this.alTocar)
  }

  destruir() {
    cancelAnimationFrame(this.raf)
    this.audio.detener()
    window.removeEventListener('keydown', this.alTecla)
    this.canvas.removeEventListener('pointerdown', this.alTocar)
  }

  // ---------------- partida ----------------
  nuevaPartida(practica = false) {
    this.practica = practica
    this.vidas = VIDAS
    this.puntos = 0
    this.aciertos = 0
    this.fallos = 0
    this.ronda = 0
    this.vel = 1.0
    this.bolsa = []
    this.aprendidos = new Set()
  }

  siguienteReto(clase = null) {
    if (!clase) {
      if (!this.bolsa.length) this.bolsa = barajar(RETOS) // todos salen antes de repetir
      clase = this.bolsa.pop()
    }
    this.ronda += 1
    this.micro = new clase(this.vel, this.audio)
    this.cambiar('intro')
    this.audio.musica('juego')
    this.audio.efecto('intro')
  }

  cambiar(estado) {
    this.estado = estado
    this.relojEstado = 0
  }

  festejo(n = 40) {
    for (let i = 0; i < n; i++) {
      this.estrellas.push({
        x: ANCHO / 2,
        y: ALTO / 2,
        vx: aleatorio(-420, 420),
        vy: aleatorio(-520, -100),
        giro: aleatorio(0, 6),
        c: [d.AMARILLO, d.VERDE, d.ROJO, d.AZUL, d.NARANJA][Math.floor(Math.random() * 5)],
      })
    }
  }

  // ==========================================================
  actualizar(dt, toques, teclas) {
    this.t += dt
    this.relojEstado += dt
    if ((toques.length || teclas.length) && !this.audioListo) {
      this.audio.iniciar() // el navegador ya deja sonar
      this.audio.musica('menu')
      this.audioListo = true
    }
    const continuar = toques.length > 0 || teclas.some((k) => CONTINUAR.includes(k))
    if (teclas.includes('KeyM')) this.audio.alternarSilencio()

    if (this.estado === 'menu') {
      if (this.btnJugar.tocado(toques) || teclas.some((k) => CONTINUAR.includes(k))) {
        this.nuevaPartida()
        this.siguienteReto()
      } else if (this.btnPractica.tocado(toques) || teclas.includes('KeyP')) this.cambiar('practica')
    } else if (this.estado === 'practica') {
      for (const [clase, r] of this.tarjetasPractica) {
        if (toques.length && dentro(r, toques[0])) {
          this.nuevaPartida(true)
          this.siguienteReto(clase)
          return
        }
      }
      if (this.btnVolver.tocado(toques) || teclas.includes('Escape')) this.cambiar('menu')
    } else if (this.estado === 'intro') {
      if (this.relojEstado > 1.6 / Math.min(this.vel, 1.4)) {
        this.limite = this.micro.duracion / this.vel
        this.cambiar('jugando')
      }
    } else if (this.estado === 'jugando') {
      this.micro.actualizar(dt, toques, teclas)
      if (!this.micro.resultado && this.relojEstado >= this.limite) this.micro.resultado = this.micro.finTiempo()
      if (this.micro.resultado) {
        const gano = this.micro.resultado === 'gano'
        this.audio.efecto(gano ? 'bien' : 'mal')
        if (gano) this.festejo()
        this.cambiar('remate')
      }
    } else if (this.estado === 'remate') {
      this.micro.actualizar(dt, [], [])
      if (this.relojEstado > 0.9) {
        if (this.micro.resultado === 'gano') {
          this.aciertos += 1
          this.puntos += 100 + Math.floor((this.vel - 1) * 100)
        } else if (!this.practica) {
          this.vidas -= 1
          this.fallos += 1
        }
        this.aprendidos.add(this.micro.dato)
        this.cambiar('dato')
      }
    } else if (this.estado === 'dato') {
      const esperaMinima = this.micro.resultado === 'gano' ? 0.6 : 1.2
      const auto = this.micro.resultado === 'gano' && this.relojEstado > 7
      if ((continuar && this.relojEstado > esperaMinima) || auto) this.despuesDelDato()
    } else if (this.estado === 'rapido') {
      if (this.relojEstado > 1.5) this.siguienteReto()
    } else if (this.estado === 'fin') {
      if (this.relojEstado > 0.8) {
        if (this.btnTerminar.tocado(toques) && this.onFinish) {
          // Retos superados sobre retos jugados (con 4 vidas: 6 aciertos o más aprueban)
          this.onFinish({ score: this.aciertos, total: this.aciertos + this.fallos })
        } else if (this.btnOtra.tocado(toques) || teclas.some((k) => CONTINUAR.includes(k))) {
          this.nuevaPartida()
          this.siguienteReto()
        } else if (this.btnMenu.tocado(toques) || teclas.includes('Escape')) this.cambiar('menu')
      }
    }

    if (teclas.includes('Escape') && ['intro', 'jugando', 'dato'].includes(this.estado)) {
      this.audio.musica('menu')
      this.cambiar('menu')
    }

    for (const e of [...this.estrellas]) {
      e.vy += 900 * dt
      e.x += e.vx * dt
      e.y += e.vy * dt
      e.giro += dt * 6
      if (e.y > ALTO + 40) this.estrellas.splice(this.estrellas.indexOf(e), 1)
    }
  }

  despuesDelDato() {
    if (this.practica) {
      this.audio.musica('menu')
      this.cambiar('practica')
    } else if (this.vidas <= 0) {
      this.mejor = Math.max(this.mejor, this.puntos)
      this.audio.musica('menu')
      this.audio.efecto('fin')
      this.cambiar('fin')
    } else if (this.micro.resultado === 'gano' && this.aciertos % ACIERTOS_PARA_ACELERAR === 0 && this.vel < VEL_MAXIMA) {
      this.vel = Math.round(Math.min(VEL_MAXIMA, this.vel + 0.15) * 100) / 100
      this.audio.efecto('rapido')
      this.cambiar('rapido')
    } else this.siguienteReto()
  }

  // ==========================================================
  dibujar() {
    const ctx = this.ctx
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    const e = this.estado
    if (e === 'menu') this.dibujarMenu()
    else if (e === 'practica') this.dibujarPractica()
    else if (e === 'intro') this.dibujarIntro()
    else if (e === 'jugando' || e === 'remate') {
      this.micro.dibujar(ctx)
      if (e === 'jugando') this.dibujarMecha()
      else this.dibujarRemate()
      this.dibujarHud()
    } else if (e === 'dato') this.dibujarDato()
    else if (e === 'rapido') this.dibujarRapido()
    else if (e === 'fin') this.dibujarFin()
    for (const s of this.estrellas) d.estrella(ctx, s.c, [s.x, s.y], 16, s.giro)
  }

  /** Cada letra brinca un poquito, como en las caricaturas. */
  tituloSaltarin(txt, tam, y, color) {
    const ctx = this.ctx
    let x = ANCHO / 2 - d.medir(ctx, txt, tam) / 2
    ;[...txt].forEach((letra, i) => {
      const w = d.medir(ctx, letra, tam)
      d.texto(ctx, letra, tam, color, x + w / 2, y + Math.sin(this.t * 5 + i * 0.5) * 8, true, 5)
      x += w
    })
  }

  dibujarMenu() {
    const ctx = this.ctx
    d.rayos(ctx, [120, 70, 200], [140, 90, 220], this.t)
    this.tituloSaltarin('¡RETO CÍVICO', 96, 90, d.AMARILLO)
    this.tituloSaltarin('RELÁMPAGO!', 96, 175, d.BLANCO)
    d.texto(ctx, '10 retos rápidos sobre símbolos patrios, ceremonias y ciudadanía', 28, d.CREMA, ANCHO / 2, 245)
    d.civi(ctx, 150, 420, this.t, 'feliz', 1.3)
    d.nino(ctx, 820, 520, 'saludo_civil', 1.2, d.ROJO, d.PIELES[1], d.PELOS[0])
    this.btnJugar.dibujar(ctx, this.t)
    this.btnPractica.dibujar(ctx, this.t)
    if (this.mejor) d.texto(ctx, `Mejor puntaje: ${this.mejor}`, 32, d.AMARILLO, ANCHO / 2, 300)
    d.texto(ctx, 'M = música sí/no', 22, d.CREMA, 880, 20, true, 2)
  }

  dibujarPractica() {
    const ctx = this.ctx
    d.rayos(ctx, [40, 120, 180], [55, 135, 195], this.t)
    d.texto(ctx, 'MODO PRÁCTICA', 64, d.AMARILLO, ANCHO / 2, 60, true, 4)
    d.texto(ctx, 'Elige un reto para practicarlo sin perder vidas', 30, d.BLANCO, ANCHO / 2, 110)
    for (const [clase, r] of this.tarjetasPractica) {
      d.caja(ctx, r, TEMAS[clase.tema][1], d.OSCURO, 4, 18)
      d.parrafo(ctx, clase.titulo, 30, d.BLANCO, r[0] + r[2] / 2, r[1] + 22, r[2] - 16, true, 2)
      d.texto(ctx, clase.tema, 20, d.CREMA, r[0] + r[2] / 2, r[1] + r[3] - 18, true, 2)
    }
    this.btnVolver.dibujar(ctx, this.t)
  }

  dibujarIntro() {
    const ctx = this.ctx
    const [a, b] = TEMAS[this.micro.tema]
    d.rayos(ctx, a, b, this.t * 2)
    const k = Math.min(1, this.relojEstado / 0.35)
    const escala = 0.3 + 0.7 * k + Math.sin(k * Math.PI) * 0.25
    d.texto(ctx, this.micro.tema.toUpperCase(), 30, d.CREMA, ANCHO / 2, 120, true, 3)
    d.texto(ctx, this.micro.titulo, 86, d.AMARILLO, ANCHO / 2, 230, true, 6, escala)
    if (this.relojEstado > 0.35) {
      d.caja(ctx, [130, 300, 700, 60], d.CREMA, d.OSCURO, 4, 24)
      d.texto(ctx, this.micro.instruccion, 30, d.OSCURO, ANCHO / 2, 330, true, 0)
    }
    d.civi(ctx, 120, 450, this.t, 'feliz', 0.9)
    if (!this.practica) d.texto(ctx, `Reto ${this.ronda}`, 36, d.BLANCO, ANCHO / 2, 430)
    this.dibujarHud()
  }

  dibujarHud() {
    if (this.practica) return
    const ctx = this.ctx
    for (let i = 0; i < VIDAS; i++) d.corazon(ctx, 34 + i * 34, 30, 14, i < this.vidas ? d.ROJO : [120, 110, 130])
    d.estrella(ctx, d.AMARILLO, [845, 34], 18)
    d.texto(ctx, String(this.puntos), 38, d.BLANCO, 900, 36)
    if (this.vel > 1) d.texto(ctx, `x${this.vel.toFixed(2)}`, 24, d.AMARILLO, 900, 64, true, 2)
  }

  /** Barra de tiempo con una chispa, como una mecha encendida. */
  dibujarMecha() {
    const ctx = this.ctx
    const resta = Math.max(0, 1 - this.relojEstado / this.limite)
    d.rect(ctx, d.OSCURO, [40, 512, 880, 22], 11)
    const color = resta > 0.5 ? d.VERDE : resta > 0.25 ? d.AMARILLO : d.ROJO
    const largo = Math.floor(872 * resta)
    if (largo > 0) d.rect(ctx, color, [44, 516, largo, 14], 7)
    const chispa = 1 + 0.3 * Math.sin(this.t * 30)
    d.estrella(ctx, d.AMARILLO, [44 + largo, 523], Math.floor(16 * chispa), this.t * 8)
  }

  dibujarRemate() {
    const gano = this.micro.resultado === 'gano'
    const k = Math.min(1, this.relojEstado / 0.25)
    const escala = 0.5 + 0.5 * k + Math.sin(k * Math.PI) * 0.3
    d.texto(this.ctx, gano ? '¡BIEN!' : '¡UY!', 130, gano ? d.VERDE : d.ROJO, ANCHO / 2, ALTO / 2, true, 8, escala)
  }

  dibujarDato() {
    const ctx = this.ctx
    const gano = this.micro.resultado === 'gano'
    const [a, b] = gano
      ? [
          [40, 150, 90],
          [55, 165, 105],
        ]
      : [
          [190, 80, 90],
          [205, 95, 105],
        ]
    d.rayos(ctx, a, b, this.t * 0.5)
    d.civi(ctx, 140, 330, this.t, gano ? 'feliz' : 'triste', 1.3)
    const tarjeta = [270, 70, 640, 380]
    const cx = tarjeta[0] + tarjeta[2] / 2
    d.caja(ctx, tarjeta, d.CREMA, d.OSCURO, 4, 30)
    d.texto(ctx, gano ? '¡MUY BIEN!' : '¡CASI! RECUERDA:', 54, gano ? d.VERDE : d.ROJO, cx, tarjeta[1] + 50, true, 4)
    d.texto(ctx, '¿Sabías que...?', 32, d.MORADO, cx, tarjeta[1] + 102, true, 0)
    d.parrafo(ctx, this.micro.dato, 36, d.OSCURO, cx, tarjeta[1] + 130, tarjeta[2] - 60)
    if (this.relojEstado > 0.6 && Math.floor(this.t * 2) % 2 === 0) d.texto(ctx, 'Toca o presiona ESPACIO para seguir', 30, d.BLANCO, 590, 495)
    this.dibujarHud()
  }

  dibujarRapido() {
    const ctx = this.ctx
    d.rayos(ctx, [240, 130, 30], [255, 160, 60], this.t * 4)
    const escala = 1 + Math.sin(this.relojEstado * 12) * 0.08
    d.texto(ctx, '¡MÁS RÁPIDO!', 110, d.AMARILLO, ANCHO / 2, 230, true, 7, escala)
    d.texto(ctx, `Velocidad x${this.vel.toFixed(2)}`, 44, d.BLANCO, ANCHO / 2, 330)
    d.civi(ctx, ANCHO / 2, 460, this.t * 2, 'feliz', 0.9)
  }

  dibujarFin() {
    const ctx = this.ctx
    d.rayos(ctx, [90, 60, 160], [105, 75, 175], this.t)
    d.caja(ctx, [130, 40, 700, 350], d.CREMA, d.OSCURO, 4, 30)
    d.texto(ctx, '¡FIN DEL RETO!', 76, d.MORADO, ANCHO / 2, 100, true, 5)
    d.texto(ctx, `Puntos: ${this.puntos}`, 56, d.OSCURO, ANCHO / 2, 175, true, 0)
    d.texto(ctx, `Mejor puntaje: ${this.mejor}`, 36, d.NARANJA, ANCHO / 2, 225, true, 0)
    d.texto(ctx, `Retos superados: ${this.aciertos}   ·   Datos cívicos aprendidos: ${this.aprendidos.size}`, 32, d.OSCURO, ANCHO / 2, 280, true, 0)
    d.texto(ctx, '¡Ser buen ciudadano se practica todos los días!', 32, d.VERDE, ANCHO / 2, 335, true, 0)
    this.btnOtra.dibujar(ctx, this.t)
    if (this.onFinish) this.btnTerminar.dibujar(ctx, this.t)
    this.btnMenu.dibujar(ctx, this.t)
  }

  // ==========================================================
  bucle(ahora) {
    const dt = Math.min((ahora - this.ultimo) / 1000, 0.05)
    this.ultimo = ahora
    const toques = this.toques
    const teclas = this.teclas
    this.toques = []
    this.teclas = []
    this.actualizar(dt, toques, teclas)
    this.dibujar()
    this.raf = requestAnimationFrame(this.bucle)
  }
}

// ==========================================================
//  VILLA DIGNIDAD - Defensores del Barrio  (port de main.py)
//  Juego educativo de Derechos Humanos (ODS 16)
//  El mundo se dibuja en 320 x 180 y se agranda 3 veces (960 x 540).
// ==========================================================
import { crearAudio } from './audio'
import { CASOS, DIRECTORIO, VECINOS } from './casos'
import * as mapa from './mapa'
import { crearMinijuego } from './minijuegos'
import * as sprites from './sprites'
import * as ui from './ui'

const ANCHO = 960
const ALTO = 540
const ESCALA = 3
const VISTA_W = ANCHO / ESCALA // 320
const VISTA_H = ALTO / ESCALA // 180
const TILE = mapa.TILE
const VELOCIDAD = 75
const DISTANCIA_HABLAR = 22

// Botones táctiles (para celular)
const BTN_ARRIBA = [88, 340, 64, 64]
const BTN_ABAJO = [88, 468, 64, 64]
const BTN_IZQ = [24, 404, 64, 64]
const BTN_DER = [152, 404, 64, 64]
const BTN_A = [820, 400, 110, 110]
const BTN_LIBRETA = [790, 14, 150, 44]
const BTN_SONIDO = [610, 14, 165, 44]

const TECLAS_ACCION = ['Space', 'Enter', 'NumpadEnter', 'KeyE', 'KeyZ']
const aleatorio = (a, b) => a + Math.random() * (b - a)
const centro = ([x, y, w, h]) => [x + w / 2, y + h / 2]
const dentro = ui.dentro
const chocan = mapa.chocan

// ==========================================================
//  PERSONAJES
// ==========================================================
class Personaje {
  constructor(x, y, sprite, colores = null) {
    this.x = x // posición de los PIES
    this.y = y
    this.sprite = sprite
    this.colores = colores
    this.direccion = 'abajo'
    this.paso = 0
  }

  pies() {
    return [Math.floor(this.x) - 4, Math.floor(this.y) - 5, 8, 5]
  }

  dibujar(ctx, camX, camY, brinco = 0) {
    const img = sprites.personaje(this.sprite, this.colores, this.direccion, this.paso)
    const px = Math.floor(this.x) - Math.floor(img.width / 2) - camX
    const py = Math.floor(this.y) - img.height + 1 - camY - brinco
    dibujarSombra(ctx, Math.floor(this.x) - 5 - camX, Math.floor(this.y) - camY - 2)
    ctx.drawImage(img, px, py)
  }
}

function dibujarSombra(ctx, x, y) {
  ctx.fillStyle = 'rgba(0,0,0,0.27)'
  ctx.beginPath()
  ctx.ellipse(x + 5, y + 2, 5, 2, 0, 0, Math.PI * 2)
  ctx.fill()
}

class NPC extends Personaje {
  constructor(datos, esCaso) {
    const [col, fila] = datos.pos
    super(col * TILE + 8, fila * TILE + 14, datos.sprite, datos.colores ?? null)
    this.datos = datos
    this.esCaso = esCaso
    this.ayudado = false
    this.fase = aleatorio(0, 6)
    this.chiste = 0
  }

  zonaChoque() {
    return [Math.floor(this.x) - 6, Math.floor(this.y) - 6, 12, 7]
  }

  dibujarBurbuja(ctx, camX, camY, tiempo) {
    if (!this.esCaso) return
    const sube = Math.floor(Math.abs(Math.sin(tiempo * 4 + this.fase)) * 3)
    const bx = Math.floor(this.x) - 4 - camX
    const by = Math.floor(this.y) - 36 - camY - sube
    if (this.ayudado) {
      ctx.fillStyle = 'rgb(30,30,30)'
      ctx.fillRect(bx, by, 9, 9)
      ctx.fillStyle = '#fff'
      ctx.fillRect(bx + 1, by + 1, 7, 7)
      ctx.strokeStyle = 'rgb(40,170,70)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(bx + 2.5, by + 4.5)
      ctx.lineTo(bx + 4.5, by + 6.5)
      ctx.lineTo(bx + 7.5, by + 2.5)
      ctx.stroke()
    } else {
      ctx.fillStyle = 'rgb(30,30,30)'
      ctx.fillRect(bx, by, 9, 11)
      ctx.fillStyle = '#fff'
      ctx.fillRect(bx + 1, by + 1, 7, 9)
      ctx.fillStyle = 'rgb(220,50,50)'
      ctx.fillRect(bx + 4, by + 2, 2, 5)
      ctx.fillRect(bx + 4, by + 8, 2, 1)
    }
  }
}

class Jugador extends Personaje {
  constructor() {
    super(19 * TILE + 16, 16 * TILE + 10, 'heroe')
    this.relojPaso = 0
  }

  mover(dx, dy, dt, npcs) {
    if (dx === 0 && dy === 0) {
      this.paso = 0
      return
    }
    if (dx !== 0 && dy !== 0) {
      dx *= 0.707
      dy *= 0.707
    }
    if (Math.abs(dx) > Math.abs(dy)) this.direccion = dx > 0 ? 'derecha' : 'izquierda'
    else this.direccion = dy > 0 ? 'abajo' : 'arriba'

    // Primero en X y luego en Y: así "resbala" en las paredes
    for (const [eje, cantidad] of [
      ['x', dx],
      ['y', dy],
    ]) {
      if (cantidad === 0) continue
      const antes = this[eje]
      this[eje] = antes + cantidad * VELOCIDAD * dt
      const p = this.pies()
      const chocaNpc = npcs.some((n) => chocan(p, n.zonaChoque()))
      const fuera = p[0] < 0 || p[1] < 0 || p[0] + p[2] > mapa.ANCHO_MUNDO || p[1] + p[3] > mapa.ALTO_MUNDO
      if (mapa.hayChoque(p) || chocaNpc || fuera) this[eje] = antes
    }
    this.relojPaso += dt
    this.paso = [0, 1, 0, 2][Math.floor(this.relojPaso * 8) % 4]
  }
}

class Mascota {
  constructor(x, y) {
    this.x = x
    this.y = y
    this.miraIzquierda = false
    this.quieto = 0
    this.reloj = 0
  }

  actualizar(dt, rastro, jugador) {
    this.reloj += dt
    const objetivo = rastro.length ? rastro[0] : [jugador.x - 14, jugador.y]
    const dx = objetivo[0] - this.x
    const dy = objetivo[1] - this.y
    let distancia = Math.hypot(dx, dy)
    if (distancia > 120) {
      ;[this.x, this.y] = objetivo
      distancia = 0
    }
    if (distancia > 2) {
      const paso = Math.min(distancia, 95 * dt)
      this.x += (dx / distancia) * paso
      this.y += (dy / distancia) * paso
      if (Math.abs(dx) > 1) this.miraIzquierda = dx < 0
      this.quieto = 0
    } else {
      this.quieto += dt
    }
  }

  dibujar(ctx, camX, camY) {
    const cuadro =
      this.quieto > 0.25 ? (Math.floor(this.reloj * 5) % 2 === 0 ? 'sentado1' : 'sentado2') : Math.floor(this.reloj * 10) % 2 === 0 ? 'camina1' : 'camina2'
    const img = sprites.perro(cuadro, this.miraIzquierda)
    dibujarSombra(ctx, Math.floor(this.x) - 5 - camX, Math.floor(this.y) - camY - 2)
    ctx.drawImage(img, Math.floor(this.x) - Math.floor(img.width / 2) - camX, Math.floor(this.y) - img.height + 1 - camY)
  }
}

// ==========================================================
//  EL JUEGO
// ==========================================================
export class Juego {
  /** @param canvas lienzo de la página · @param opciones { onFinish } */
  constructor(canvas, { onFinish, dpr = 1 } = {}) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.onFinish = onFinish
    this.dpr = dpr // nitidez en pantallas de alta densidad
    this.audio = crearAudio()

    this.fondo = mapa.crearFondo()
    this.mundo = document.createElement('canvas')
    this.mundo.width = VISTA_W
    this.mundo.height = VISTA_H
    this.ctxMundo = this.mundo.getContext('2d')

    this.jugador = new Jugador()
    this.mascota = new Mascota(this.jugador.x - 16, this.jugador.y)
    this.rastro = [] // últimos pasos del jugador (los sigue el perro)
    this.npcs = [...CASOS.map((c) => new NPC(c, true)), ...VECINOS.map((v) => new NPC(v, false))]
    this.estado = 'titulo'
    this.tiempo = 0
    this.camX = 0
    this.camY = 0
    this.dialogo = null
    this.minijuego = null
    this.casoActual = null
    this.confeti = []
    this.aviso = null
    this.mostrarTactil = false
    this.botonContinuar = new ui.Boton([380, 440, 200, 54], 'Continuar', ui.VERDE)
    // Adaptación a DIKEO: al final se puede terminar la misión o seguir explorando
    this.botonTerminar = new ui.Boton([150, 470, 310, 50], 'Terminar misión', ui.VERDE, 28)
    this.botonSeguir = new ui.Boton([500, 470, 310, 50], 'Seguir explorando', ui.AZUL, 28)

    // Entrada
    this.teclas = new Set()
    this.teclasFrame = []
    this.clics = []
    this.punteros = new Map() // id -> { pos, tipo }
    this.mouse = null

    this.registrarEntrada()
    this.ultimo = performance.now()
    this.bucle = this.bucle.bind(this)
    this.raf = requestAnimationFrame(this.bucle)
  }

  // ---------------- entrada (teclado + táctil) ----------------
  registrarEntrada() {
    const pos = (e) => {
      const r = this.canvas.getBoundingClientRect()
      return [((e.clientX - r.left) / r.width) * ANCHO, ((e.clientY - r.top) / r.height) * ALTO]
    }
    this.alBajarTecla = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault()
      if (!e.repeat) this.teclasFrame.push(e.code)
      this.teclas.add(e.code)
      if (e.code.startsWith('Arrow')) this.mostrarTactil = false
    }
    this.alSubirTecla = (e) => this.teclas.delete(e.code)
    this.alPerderFoco = () => {
      this.teclas.clear()
      this.punteros.clear()
    }
    this.alBajarPuntero = (e) => {
      e.preventDefault()
      const p = pos(e)
      this.clics.push(p)
      this.punteros.set(e.pointerId, { pos: p, tipo: e.pointerType })
      if (e.pointerType === 'touch') this.mostrarTactil = true
      try {
        this.canvas.setPointerCapture(e.pointerId)
      } catch {
        /* sin captura */
      }
    }
    this.alMoverPuntero = (e) => {
      const p = pos(e)
      this.mouse = p
      if (this.punteros.has(e.pointerId)) this.punteros.get(e.pointerId).pos = p
    }
    this.alSubirPuntero = (e) => this.punteros.delete(e.pointerId)

    window.addEventListener('keydown', this.alBajarTecla)
    window.addEventListener('keyup', this.alSubirTecla)
    window.addEventListener('blur', this.alPerderFoco)
    this.canvas.addEventListener('pointerdown', this.alBajarPuntero)
    this.canvas.addEventListener('pointermove', this.alMoverPuntero)
    this.canvas.addEventListener('pointerup', this.alSubirPuntero)
    this.canvas.addEventListener('pointercancel', this.alSubirPuntero)
  }

  destruir() {
    cancelAnimationFrame(this.raf)
    this.audio.detener()
    window.removeEventListener('keydown', this.alBajarTecla)
    window.removeEventListener('keyup', this.alSubirTecla)
    window.removeEventListener('blur', this.alPerderFoco)
    this.canvas.removeEventListener('pointerdown', this.alBajarPuntero)
    this.canvas.removeEventListener('pointermove', this.alMoverPuntero)
    this.canvas.removeEventListener('pointerup', this.alSubirPuntero)
    this.canvas.removeEventListener('pointercancel', this.alSubirPuntero)
  }

  leerDirecciones() {
    const t = this.teclas
    const d = {
      izquierda: t.has('ArrowLeft') || t.has('KeyA'),
      derecha: t.has('ArrowRight') || t.has('KeyD'),
      arriba: t.has('ArrowUp') || t.has('KeyW'),
      abajo: t.has('ArrowDown') || t.has('KeyS'),
    }
    if (this.mostrarTactil) {
      for (const { pos } of this.punteros.values()) {
        if (dentro(BTN_IZQ, pos)) d.izquierda = true
        if (dentro(BTN_DER, pos)) d.derecha = true
        if (dentro(BTN_ARRIBA, pos)) d.arriba = true
        if (dentro(BTN_ABAJO, pos)) d.abajo = true
      }
    }
    return d
  }

  tecla(...codigos) {
    return this.teclasFrame.some((c) => codigos.includes(c))
  }

  accion() {
    return this.tecla(...TECLAS_ACCION)
  }

  // ---------------- utilidades ----------------
  ayudados() {
    return this.npcs.filter((n) => n.esCaso && n.ayudado).length
  }

  npcCercano() {
    let mejor = null
    let min = DISTANCIA_HABLAR
    for (const n of this.npcs) {
      const d = Math.hypot(n.x - this.jugador.x, n.y - this.jugador.y)
      if (d < min) {
        mejor = n
        min = d
      }
    }
    return mejor
  }

  abrirDialogo(lineas, alTerminar = null) {
    this.dialogo = { lineas, i: 0, letras: 0, alTerminar, bloqueo: 0.25 }
    this.estado = 'dialogo'
  }

  lanzarConfeti() {
    const colores = [ui.ROJO, ui.AMARILLO, ui.VERDE, ui.AZUL, [240, 120, 220]]
    for (let i = 0; i < 120; i++) {
      this.confeti.push({
        x: aleatorio(0, ANCHO),
        y: aleatorio(-200, 0),
        vx: aleatorio(-60, 60),
        vy: aleatorio(120, 260),
        color: colores[Math.floor(Math.random() * colores.length)],
        t: aleatorio(4, 8),
      })
    }
  }

  // ==========================================================
  //  ACTUALIZAR
  // ==========================================================
  actualizar(dt) {
    this.tiempo += dt
    const entrada = this.leerDirecciones()
    const toques = this.clics

    if (this.estado === 'titulo') {
      if (this.accion() || toques.length) {
        this.audio.iniciar()
        this.audio.musica('pueblo')
        this.abrirDialogo(
          [
            'Narrador: ¡Bienvenido a Villa Dignidad!',
            'Narrador: Aquí cada vecino tiene un problema real... y no sabe qué derechos tiene.',
            'Narrador: Busca a las personas con un ! encima y escucha su historia.',
            'Narrador: Gana el minijuego para encontrar el derecho que las protege.',
            'Narrador: Muévete con flechas o WASD y habla con ESPACIO. En el cel usa los botones.',
            'Narrador: Firulais, tu perrito, te acompañará a todas partes. Con M apagas la música.',
            'Narrador: ¡Ayuda a las 6 personas y conviértete en Defensor de Derechos!',
          ],
          () => (this.estado = 'mundo'),
        )
      }
    } else if (this.estado === 'mundo') {
      const dx = (entrada.derecha ? 1 : 0) - (entrada.izquierda ? 1 : 0)
      const dy = (entrada.abajo ? 1 : 0) - (entrada.arriba ? 1 : 0)
      const antes = [this.jugador.x, this.jugador.y]
      this.jugador.mover(dx, dy, dt, this.npcs)
      if (this.jugador.x !== antes[0] || this.jugador.y !== antes[1]) {
        this.rastro.push(antes)
        if (this.rastro.length > 16) this.rastro.shift()
      }
      const hablar = this.accion() || toques.some((t) => dentro(BTN_A, t))
      if (hablar) {
        const n = this.npcCercano()
        if (n) this.hablarCon(n)
        else if (Math.hypot(this.mascota.x - this.jugador.x, this.mascota.y - this.jugador.y) < DISTANCIA_HABLAR) {
          this.audio.efecto('guau')
          this.abrirDialogo(['Firulais: ¡Guau, guau! (mueve la cola muy feliz)'])
        }
      }
      if (this.tecla('KeyL') || toques.some((t) => dentro(BTN_LIBRETA, t))) this.estado = 'libreta'
    } else if (this.estado === 'dialogo') {
      const dlg = this.dialogo
      dlg.bloqueo -= dt
      const linea = dlg.lineas[dlg.i]
      dlg.letras = Math.min(linea.length, dlg.letras + dt * 50)
      const tocoMusica = toques.some((t) => dentro(BTN_SONIDO, t))
      if (dlg.bloqueo <= 0 && (this.accion() || (toques.length && !tocoMusica))) {
        this.audio.efecto('blip')
        if (dlg.letras < linea.length) dlg.letras = linea.length
        else {
          dlg.i += 1
          dlg.letras = 0
          if (dlg.i >= dlg.lineas.length) {
            this.dialogo = null
            this.estado = 'mundo'
            dlg.alTerminar?.()
          }
        }
      }
    } else if (this.estado === 'minijuego') {
      const resultado = this.minijuego.actualizar(dt, {
        dir: entrada,
        clics: toques,
        numeros: this.teclasFrame.filter((c) => /^(Digit|Numpad)[1-9]$/.test(c)).map((c) => Number(c.slice(-1))),
        punteroAbajo: this.punteros.size > 0,
        puntero: [...this.punteros.values()][0]?.pos ?? this.mouse,
      })
      if (resultado === 'gano') {
        this.lanzarConfeti()
        this.audio.efecto('exito')
        this.audio.musica('pueblo')
        this.estado = 'explicacion'
      } else if (resultado === 'perdio') {
        this.audio.efecto('error')
        this.abrirDialogo(['Narrador: ¡Casi! Vuelve a intentarlo, tú puedes.'], () => this.iniciarMinijuego())
      }
    } else if (this.estado === 'explicacion') {
      if (this.accion() || toques.some((t) => this.botonContinuar.tocado(t))) this.terminarCaso()
    } else if (this.estado === 'libreta') {
      if (this.tecla('KeyL', 'Escape', 'Space') || toques.length) this.estado = 'mundo'
    } else if (this.estado === 'final') {
      if (toques.some((t) => this.botonTerminar.tocado(t))) {
        this.onFinish?.({ score: this.ayudados(), total: CASOS.length })
      } else if (this.accion() || toques.some((t) => this.botonSeguir.tocado(t))) {
        this.estado = 'mundo'
      }
    }

    // botón de música (en cualquier pantalla menos el título)
    if (this.estado !== 'titulo' && (this.tecla('KeyM') || (toques.some((t) => dentro(BTN_SONIDO, t)) && ['mundo', 'dialogo'].includes(this.estado)))) {
      this.audio.alternarSilencio()
    }

    if (this.estado === 'mundo' || this.estado === 'dialogo') this.mascota.actualizar(dt, this.rastro, this.jugador)
    this.actualizarEfectos(dt)
    this.moverCamara()
  }

  // ---------------- historia de cada caso ----------------
  hablarCon(npc) {
    if (npc.datos.chistes) {
      const [pregunta, remate] = npc.datos.chistes[npc.chiste % npc.datos.chistes.length]
      npc.chiste += 1
      this.abrirDialogo(['Salva: ¡Ey! ¿Te cuento un chiste?', `Salva: ${pregunta}`, `Salva: ... ${remate}`, 'Salva: ¡Ja, ja, ja! Vuelve y te cuento otro.'])
    } else if (!npc.esCaso) {
      this.abrirDialogo(npc.datos.dialogo)
    } else if (npc.ayudado) {
      this.abrirDialogo([`${npc.datos.nombre}: ¡Gracias otra vez por tu ayuda!`])
    } else {
      this.casoActual = npc
      this.abrirDialogo([...npc.datos.problema, 'Tú: ¡Te ayudo a encontrar qué derecho te protege!'], () => this.iniciarMinijuego())
    }
  }

  iniciarMinijuego() {
    this.minijuego = crearMinijuego(this.casoActual.datos, this.audio)
    this.audio.musica('minijuego')
    this.estado = 'minijuego'
  }

  terminarCaso() {
    const npc = this.casoActual
    npc.ayudado = true
    this.aviso = { texto: `¡Insignia ganada: ${npc.datos.insignia}!`, t: 3.5 }
    const siguiente = this.ayudados() === CASOS.length ? () => this.verFinal() : null
    this.abrirDialogo(npc.datos.gracias, siguiente)
  }

  verFinal() {
    this.lanzarConfeti()
    this.estado = 'final'
  }

  // ---------------- efectos ----------------
  actualizarEfectos(dt) {
    for (const c of [...this.confeti]) {
      c.x += c.vx * dt
      c.y += c.vy * dt
      c.t -= dt
      if (c.t <= 0 || c.y > ALTO) this.confeti.splice(this.confeti.indexOf(c), 1)
    }
    if (this.aviso) {
      this.aviso.t -= dt
      if (this.aviso.t <= 0) this.aviso = null
    }
  }

  moverCamara() {
    let ox
    let oy
    if (this.estado === 'titulo') {
      ox = mapa.ANCHO_MUNDO / 2 + Math.sin(this.tiempo * 0.3) * 150
      oy = mapa.ALTO_MUNDO / 2 + Math.cos(this.tiempo * 0.2) * 100
    } else {
      ox = this.jugador.x
      oy = this.jugador.y
    }
    this.camX = Math.floor(Math.max(0, Math.min(ox - VISTA_W / 2, mapa.ANCHO_MUNDO - VISTA_W)))
    this.camY = Math.floor(Math.max(0, Math.min(oy - VISTA_H / 2, mapa.ALTO_MUNDO - VISTA_H)))
  }

  // ==========================================================
  //  DIBUJAR
  // ==========================================================
  dibujar() {
    const ctx = this.ctx
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    if (this.estado === 'minijuego') this.minijuego.dibujar(ctx, this.mouse)
    else {
      this.dibujarMundo()
      if (this.estado === 'titulo') this.dibujarTitulo()
      else if (this.estado === 'mundo' || this.estado === 'dialogo') {
        this.dibujarHud()
        if (this.estado === 'dialogo') this.dibujarDialogo()
      } else if (this.estado === 'explicacion') this.dibujarExplicacion()
      else if (this.estado === 'libreta') this.dibujarLibreta()
      else if (this.estado === 'final') this.dibujarFinal()
    }
    for (const c of this.confeti) {
      ctx.fillStyle = ui.rgb(c.color)
      ctx.fillRect(Math.floor(c.x), Math.floor(c.y), 8, 5)
    }
  }

  dibujarMundo() {
    const s = this.ctxMundo
    s.drawImage(this.fondo, -this.camX, -this.camY)
    mapa.dibujarAguaAnimada(s, this.camX, this.camY, this.tiempo)
    const personajes = [...this.npcs, ...(this.estado !== 'titulo' ? [this.jugador, this.mascota] : [])]
    personajes.sort((a, b) => a.y - b.y)
    for (const p of personajes) {
      const brinco = p instanceof NPC && Math.sin(this.tiempo * 3 + p.fase) > 0.6 ? 1 : 0
      p.dibujar(s, this.camX, this.camY, brinco)
    }
    for (const n of this.npcs) n.dibujarBurbuja(s, this.camX, this.camY, this.tiempo)

    const ctx = this.ctx
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(this.mundo, 0, 0, ANCHO, ALTO)
    // letreros de los edificios (en alta resolución para que se lean)
    for (const e of mapa.EDIFICIOS) {
      const sx = (e.x * TILE + (e.w * TILE) / 2 - this.camX) * ESCALA
      const sy = (e.y * TILE + 11 - this.camY) * ESCALA
      if (sx > -100 && sx < ANCHO + 100 && sy > -40 && sy < ALTO + 40) {
        const ancho = Math.ceil(ui.medir(ctx, e.nombre, 26)) + 16
        ui.caja(ctx, [sx - Math.floor(ancho / 2), sy - 13, ancho, 26], [60, 45, 40], [240, 220, 170], 2)
        ui.texto(ctx, e.nombre, 26, ui.BLANCO, sx, sy, true)
      }
    }
  }

  dibujarTitulo() {
    const ctx = this.ctx
    ui.caja(ctx, [150, 110, 660, 250], ui.CREMA)
    const brillo = 20 * Math.sin(this.tiempo * 3)
    ui.texto(ctx, 'VILLA DIGNIDAD', 90, [110 + Math.floor(brillo), 70, 170], 480, 175, true)
    ui.texto(ctx, 'Defensores del Barrio', 40, ui.NEGRO, 480, 235, true, false)
    ui.texto(ctx, 'Un juego de Derechos Humanos  ·  ODS 16', 28, ui.GRIS, 480, 275, true, false)
    if (Math.floor(this.tiempo * 2) % 2 === 0) ui.texto(ctx, 'Presiona ESPACIO o toca la pantalla', 32, ui.AMARILLO, 480, 410, true)
  }

  dibujarHud() {
    const ctx = this.ctx
    ui.caja(ctx, [14, 14, 250, 44], [40, 35, 60], ui.AMARILLO, 3)
    ui.texto(ctx, `Ayudados: ${this.ayudados()} / ${CASOS.length}`, 30, ui.BLANCO, 139, 36, true)
    ui.caja(ctx, BTN_SONIDO, [40, 35, 60], ui.AMARILLO, 3)
    ui.texto(ctx, `Música (M): ${this.audio.estado.silencio ? 'NO' : 'SÍ'}`, 26, ui.BLANCO, ...centro(BTN_SONIDO), true)
    ui.caja(ctx, BTN_LIBRETA, ui.MORADO, ui.AMARILLO, 3)
    ui.texto(ctx, 'Libreta (L)', 28, ui.BLANCO, ...centro(BTN_LIBRETA), true)

    if (this.aviso) {
      ui.caja(ctx, [230, 70, 500, 44], ui.VERDE, ui.NEGRO, 3)
      ui.texto(ctx, this.aviso.texto, 28, ui.BLANCO, 480, 92, true)
    }
    if (this.estado === 'mundo') {
      const n = this.npcCercano()
      if (n) ui.texto(ctx, `${this.mostrarTactil ? 'Toca A: hablar con ' : 'ESPACIO: hablar con '}${n.datos.nombre}`, 32, ui.AMARILLO, 480, 505, true)
      if (this.mostrarTactil) this.dibujarControles()
    }
  }

  dibujarControles() {
    const ctx = this.ctx
    for (const [r, flecha] of [
      [BTN_ARRIBA, '^'],
      [BTN_ABAJO, 'v'],
      [BTN_IZQ, '<'],
      [BTN_DER, '>'],
    ]) {
      ctx.beginPath()
      if (ctx.roundRect) ctx.roundRect(r[0], r[1], r[2], r[3], 12)
      else ctx.rect(r[0], r[1], r[2], r[3])
      ctx.fillStyle = 'rgba(255,255,255,0.35)'
      ctx.fill()
      ctx.lineWidth = 3
      ctx.strokeStyle = 'rgba(0,0,0,0.47)'
      ctx.stroke()
      ui.texto(ctx, flecha, 44, ui.NEGRO, ...centro(r), true, false)
    }
    const [ax, ay] = centro(BTN_A)
    ctx.beginPath()
    ctx.arc(ax, ay, 55, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(240,80,80,0.59)'
    ctx.fill()
    ui.texto(ctx, 'A', 60, ui.BLANCO, ax, ay, true)
  }

  dibujarDialogo() {
    const ctx = this.ctx
    const dlg = this.dialogo
    const linea = dlg.lineas[dlg.i]
    ui.caja(ctx, [40, 380, 880, 140], ui.CREMA)
    let nombre = ''
    let contenido = linea
    const sep = linea.indexOf(': ')
    if (sep !== -1 && sep < 20) {
      nombre = linea.slice(0, sep)
      contenido = linea.slice(sep + 2)
    }
    const visibles = Math.max(0, Math.floor(dlg.letras) - (nombre ? nombre.length + 2 : 0))
    if (nombre) {
      const ancho = Math.ceil(ui.medir(ctx, nombre, 30)) + 24
      ui.caja(ctx, [60, 350, ancho, 34], ui.MORADO, ui.NEGRO, 3)
      ui.texto(ctx, nombre, 30, ui.BLANCO, 72, 356)
    }
    ui.parrafo(ctx, contenido.slice(0, visibles), 34, ui.NEGRO, 64, 402, 830)
    if (dlg.letras >= linea.length && Math.floor(this.tiempo * 3) % 2 === 0) ui.texto(ctx, 'v', 30, ui.MORADO, 890, 495, true, false)
  }

  oscurecer() {
    this.ctx.fillStyle = 'rgba(0,0,0,0.55)'
    this.ctx.fillRect(0, 0, ANCHO, ALTO)
  }

  dibujarExplicacion() {
    const ctx = this.ctx
    const d = this.casoActual.datos
    this.oscurecer()
    ui.caja(ctx, [50, 24, 860, 490], ui.CREMA)
    ui.texto(ctx, '¡DERECHO ENCONTRADO!', 46, ui.VERDE, 480, 52, true)
    ui.texto(ctx, d.derecho, 34, ui.MORADO, 480, 92, true, false)
    let y = ui.parrafo(ctx, d.explicacion, 31, ui.NEGRO, 80, 120, 800)
    ui.texto(ctx, '¿Qué puedes hacer?', 32, ui.AZUL, 80, y + 12, false, false)
    y = ui.parrafo(ctx, d.que_hacer, 31, ui.NEGRO, 80, y + 40, 800)
    ui.texto(ctx, '¿A dónde acudir?', 32, ui.AZUL, 80, y + 12, false, false)
    ui.parrafo(ctx, d.acudir, 31, ui.NEGRO, 80, y + 40, 800)
    this.botonContinuar.dibujar(ctx, this.mouse)
  }

  dibujarLibreta() {
    const ctx = this.ctx
    ui.caja(ctx, [80, 30, 800, 480], [250, 240, 210])
    ui.texto(ctx, 'MI LIBRETA DE DERECHOS', 44, ui.MORADO, 480, 62, true)
    this.npcs
      .filter((n) => n.esCaso)
      .forEach((n, i) => {
        const y = 100 + i * 62
        ctx.fillStyle = 'rgb(210,190,150)'
        ctx.fillRect(110, y + 53, 740, 2)
        if (n.ayudado) {
          ui.texto(ctx, `OK  ${n.datos.insignia}`, 30, ui.VERDE, 110, y + 6)
          ui.texto(ctx, `${n.datos.nombre}  ->  ${n.datos.derecho}`, 24, ui.NEGRO, 110, y + 32, false, false)
        } else {
          ui.texto(ctx, '???  Ayuda a alguien para descubrir este derecho', 28, ui.GRIS, 110, y + 16, false, false)
        }
      })
    ui.texto(ctx, 'Toca la pantalla o presiona L para cerrar', 24, ui.GRIS, 480, 492, true, false)
  }

  dibujarFinal() {
    const ctx = this.ctx
    this.oscurecer()
    ui.caja(ctx, [60, 24, 840, 500], ui.CREMA, ui.AMARILLO, 6)
    ui.texto(ctx, '¡FELICIDADES!', 60, ui.MORADO, 480, 62, true)
    ui.texto(ctx, 'Ahora eres Defensor(a) de Derechos Humanos de Villa Dignidad', 28, ui.NEGRO, 480, 102, true, false)
    CASOS.forEach((c, i) => {
      const x = 110 + (i % 2) * 400
      const y = 130 + Math.floor(i / 2) * 36
      ctx.fillStyle = ui.rgb(ui.AMARILLO)
      ctx.beginPath()
      ctx.arc(x + 10, y + 12, 10, 0, Math.PI * 2)
      ctx.fill()
      ui.texto(ctx, c.insignia, 28, ui.NEGRO, x + 30, y + 2, false, false)
    })
    ui.texto(ctx, 'Si te pasa algo así, busca ayuda en:', 30, ui.AZUL, 110, 252, false, false)
    DIRECTORIO.forEach((inst, i) => ui.texto(ctx, `- ${inst}`, 26, ui.NEGRO, 120, 284 + i * 28, false, false))
    ui.parrafo(ctx, 'Este juego es educativo y no sustituye la asesoría de un abogado o de las instituciones oficiales.', 22, ui.GRIS, 110, 408, 740, true)
    this.botonTerminar.dibujar(ctx, this.mouse)
    this.botonSeguir.dibujar(ctx, this.mouse)
  }

  // ==========================================================
  //  CICLO PRINCIPAL
  // ==========================================================
  bucle(ahora) {
    const dt = Math.min((ahora - this.ultimo) / 1000, 0.05)
    this.ultimo = ahora
    this.actualizar(dt)
    this.teclasFrame = []
    this.clics = []
    this.dibujar()
    this.raf = requestAnimationFrame(this.bucle)
  }
}

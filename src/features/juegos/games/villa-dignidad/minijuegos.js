// ==========================================================
//  minijuegos.js  -  Atrapa, Elige y Memorama (port de minijuegos.py)
//  Todos funcionan igual:
//    actualizar(dt, entrada) -> null, "gano" o "perdio"
//    dibujar(ctx)
// ==========================================================
import * as ui from './ui'

const ANCHO = 960
const ALTO = 540

const aleatorio = (a, b) => a + Math.random() * (b - a)
const entero = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
const barajar = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Fondo con cuadritos que se mueven en diagonal (estilo arcade). */
function fondoAnimado(ctx, tiempo, color = [60, 40, 110]) {
  ctx.fillStyle = ui.rgb(color)
  ctx.fillRect(0, 0, ANCHO, ALTO)
  ctx.fillStyle = ui.rgb(color.map((c) => Math.min(255, c + 18)))
  const mov = Math.floor(tiempo * 30) % 60
  for (let y = -60; y < ALTO; y += 60) {
    for (let x = -60; x < ANCHO; x += 60) {
      if ((Math.floor(x / 60) + Math.floor(y / 60)) % 2 === 0) ctx.fillRect(x + mov, y + mov, 30, 30)
    }
  }
}

function encabezado(ctx, titulo, pregunta) {
  ui.caja(ctx, [30, 18, 900, 96], ui.CREMA)
  ui.texto(ctx, titulo, 34, ui.MORADO, 480, 40, true, false)
  ui.parrafo(ctx, pregunta, 28, ui.NEGRO, 50, 62, 860, true)
}

const contiene = ([x, y, w, h], [px, py]) => px >= x && px < x + w && py >= y && py < y + h

// ==========================================================
//  1) ATRAPA EL DERECHO
// ==========================================================
class Atrapa {
  constructor(caso, audio) {
    this.caso = caso
    this.audio = audio
    this.canasta = [ANCHO / 2 - 90, 470, 180, 34]
    this.tarjetas = []
    this.relojNueva = 0.6
    this.fallosSeguidos = 0
    this.aciertos = 0
    this.meta = 3
    this.vidas = 3
    this.flotantes = []
    this.temblor = 0
    this.tiempo = 0
    this.resultado = null
    this.espera = 0
  }

  nuevaTarjeta() {
    // si llevan muchas incorrectas seguidas, forzamos la correcta
    const esCorrecta = Math.random() < 0.4 || this.fallosSeguidos >= 2
    let etiqueta
    if (esCorrecta) {
      etiqueta = this.caso.correcta
      this.fallosSeguidos = 0
    } else {
      etiqueta = this.caso.incorrectas[Math.floor(Math.random() * this.caso.incorrectas.length)]
      this.fallosSeguidos += 1
    }
    const x = entero(20, ANCHO - 280)
    this.tarjetas.push({ x, y: 125, w: 260, h: 64, texto: etiqueta, correcta: esCorrecta, vel: entero(95, 140) + this.aciertos * 20 })
  }

  actualizar(dt, entrada) {
    this.tiempo += dt
    if (this.resultado) {
      this.espera -= dt
      return this.espera <= 0 ? this.resultado : null
    }
    const c = this.canasta
    if (entrada.dir.izquierda) c[0] -= Math.floor(480 * dt)
    if (entrada.dir.derecha) c[0] += Math.floor(480 * dt)
    if (entrada.punteroAbajo && entrada.puntero) {
      const centro = c[0] + c[2] / 2
      c[0] += Math.floor((entrada.puntero[0] - centro) * Math.min(1, dt * 12))
    }
    c[0] = Math.max(0, Math.min(ANCHO - c[2], c[0]))

    this.relojNueva -= dt
    if (this.relojNueva <= 0) {
      this.nuevaTarjeta()
      this.relojNueva = aleatorio(1.0, 1.6)
    }

    for (const t of [...this.tarjetas]) {
      t.y += t.vel * dt
      const punto = [t.x + t.w / 2, Math.floor(t.y) + t.h]
      if (contiene(c, punto)) {
        this.tarjetas.splice(this.tarjetas.indexOf(t), 1)
        if (t.correcta) {
          this.aciertos += 1
          this.audio.efecto('atrapar')
          this.flotante('¡Correcto! +1', ui.VERDE)
        } else {
          this.vidas -= 1
          this.audio.efecto('error')
          this.temblor = 0.3
          this.flotante('¡Ese no es! -1 vida', ui.ROJO)
        }
      } else if (t.y > ALTO) {
        this.tarjetas.splice(this.tarjetas.indexOf(t), 1)
      }
    }

    for (const f of [...this.flotantes]) {
      f.y -= 50 * dt
      f.vida -= dt
      if (f.vida <= 0) this.flotantes.splice(this.flotantes.indexOf(f), 1)
    }
    this.temblor = Math.max(0, this.temblor - dt)

    if (this.aciertos >= this.meta) [this.resultado, this.espera] = ['gano', 0.8]
    else if (this.vidas <= 0) [this.resultado, this.espera] = ['perdio', 0.8]
    return null
  }

  flotante(contenido, color) {
    this.flotantes.push({ texto: contenido, color, x: this.canasta[0] + this.canasta[2] / 2, y: this.canasta[1] - 20, vida: 1.0 })
  }

  dibujar(ctx) {
    fondoAnimado(ctx, this.tiempo)
    encabezado(ctx, '¡ATRAPA EL DERECHO!', this.caso.pregunta)

    for (const t of this.tarjetas) {
      const y = Math.floor(t.y)
      ui.caja(ctx, [t.x, y, t.w, t.h], ui.CREMA, ui.NEGRO, 3)
      ui.parrafo(ctx, t.texto, 26, ui.NEGRO, t.x + 8, y + 10, t.w - 16, true)
    }

    const dx = this.temblor > 0 ? entero(-6, 6) : 0
    const [cx, cy, cw, ch] = this.canasta
    const x = cx + dx
    ctx.fillStyle = 'rgb(110,60,25)'
    ctx.fillRect(x, cy, cw, ch)
    ctx.fillStyle = 'rgb(150,90,40)'
    ctx.fillRect(x + 3, cy + 3, cw - 6, ch - 6)
    ctx.fillStyle = 'rgb(110,60,25)'
    for (let xx = x + 10; xx < x + cw - 5; xx += 16) ctx.fillRect(xx, cy, 1, ch)
    ui.texto(ctx, 'LIBRETA', 22, ui.BLANCO, x + cw / 2, cy + ch / 2, true)

    for (const f of this.flotantes) ui.texto(ctx, f.texto, 30, f.color, f.x, Math.floor(f.y), true)

    ui.texto(ctx, `Aciertos: ${this.aciertos} / ${this.meta}`, 30, ui.AMARILLO, 30, 132)
    ui.texto(ctx, 'Vidas:', 30, ui.BLANCO, 740, 132)
    ctx.fillStyle = ui.rgb(ui.ROJO)
    for (let i = 0; i < this.vidas; i++) {
      const hx = 830 + i * 34
      ctx.beginPath()
      ctx.arc(hx, 140, 7, 0, Math.PI * 2)
      ctx.arc(hx + 12, 140, 7, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(hx - 7, 143)
      ctx.lineTo(hx + 19, 143)
      ctx.lineTo(hx + 6, 157)
      ctx.fill()
    }
    ui.texto(ctx, 'Muévete con las flechas o arrastra el dedo', 24, ui.BLANCO, ANCHO / 2, 525, true)
  }
}

// ==========================================================
//  2) ELIGE RÁPIDO
// ==========================================================
class Elige {
  constructor(caso, audio) {
    this.caso = caso
    this.audio = audio
    const opciones = barajar([caso.correcta, ...caso.incorrectas])
    this.botones = opciones.map((op, i) => {
      const b = new ui.Boton([100, 170 + i * 105, 760, 82], `${i + 1})  ${op}`, ui.AZUL, 30)
      b.correcta = op === caso.correcta
      b.descartado = false
      return b
    })
    this.limite = 25.0
    this.restante = this.limite
    this.tiempo = 0
    this.mensaje = ''
    this.resultado = null
    this.espera = 0
  }

  elegir(boton) {
    if (boton.descartado) return
    if (boton.correcta) {
      boton.color = ui.VERDE
      this.mensaje = '¡Exacto!'
      ;[this.resultado, this.espera] = ['gano', 0.9]
    } else {
      boton.color = ui.ROJO
      boton.descartado = true
      this.audio.efecto('error')
      this.restante -= 5
      this.mensaje = 'Mmm, ese no es. ¡Pierdes 5 segundos!'
    }
  }

  actualizar(dt, entrada) {
    this.tiempo += dt
    if (this.resultado) {
      this.espera -= dt
      return this.espera <= 0 ? this.resultado : null
    }
    this.restante -= dt
    for (const pos of entrada.clics) for (const b of this.botones) if (b.tocado(pos)) this.elegir(b)
    for (const n of entrada.numeros) if (n <= this.botones.length) this.elegir(this.botones[n - 1])
    if (this.restante <= 0 && !this.resultado) [this.resultado, this.espera] = ['perdio', 0.6]
    return null
  }

  dibujar(ctx, mouse) {
    fondoAnimado(ctx, this.tiempo, [30, 70, 110])
    encabezado(ctx, '¡ELIGE RÁPIDO!', this.caso.pregunta)
    for (const b of this.botones) b.dibujar(ctx, mouse)
    const proporcion = Math.max(0, this.restante / this.limite)
    ctx.fillStyle = ui.rgb(ui.NEGRO)
    ctx.fillRect(98, 133, 764, 22)
    ctx.fillStyle = ui.rgb(proporcion > 0.4 ? ui.VERDE : ui.ROJO)
    ctx.fillRect(100, 135, Math.floor(760 * proporcion), 18)
    if (this.mensaje) ui.texto(ctx, this.mensaje, 30, ui.AMARILLO, ANCHO / 2, 500, true)
    ui.texto(ctx, 'Toca una opción o presiona 1, 2 o 3', 24, ui.BLANCO, ANCHO / 2, 527, true)
  }
}

// ==========================================================
//  3) MEMORAMA
// ==========================================================
class Memorama {
  constructor(caso, audio) {
    this.caso = caso
    this.audio = audio
    const cartas = []
    caso.pares.forEach(([situacion, ley], par) => {
      cartas.push({ texto: situacion, par, tipo: 'situacion' })
      cartas.push({ texto: ley, par, tipo: 'ley' })
    })
    this.cartas = barajar(cartas).map((c, i) => ({
      ...c,
      rect: [55 + (i % 3) * 295, 150 + Math.floor(i / 3) * 175, 270, 155],
      visible: false,
      lista: false,
    }))
    this.volteadas = []
    this.relojRegreso = 0
    this.intentos = 0
    this.tiempo = 0
    this.resultado = null
    this.espera = 0
  }

  voltear(carta) {
    if (carta.visible || this.volteadas.length >= 2) return
    carta.visible = true
    this.audio.efecto('blip')
    this.volteadas.push(carta)
    if (this.volteadas.length === 2) {
      this.intentos += 1
      const [a, b] = this.volteadas
      if (a.par === b.par) {
        a.lista = b.lista = true
        this.audio.efecto('atrapar')
        this.volteadas = []
      } else {
        this.relojRegreso = 1.1
      }
    }
  }

  actualizar(dt, entrada) {
    this.tiempo += dt
    if (this.resultado) {
      this.espera -= dt
      return this.espera <= 0 ? this.resultado : null
    }
    if (this.relojRegreso > 0) {
      this.relojRegreso -= dt
      if (this.relojRegreso <= 0) {
        this.volteadas.forEach((c) => (c.visible = false))
        this.volteadas = []
      }
    } else {
      for (const pos of entrada.clics) for (const c of this.cartas) if (contiene(c.rect, pos)) this.voltear(c)
      for (const n of entrada.numeros) if (n <= this.cartas.length) this.voltear(this.cartas[n - 1])
    }
    if (this.cartas.every((c) => c.lista)) [this.resultado, this.espera] = ['gano', 0.9]
    return null
  }

  dibujar(ctx) {
    fondoAnimado(ctx, this.tiempo, [40, 100, 80])
    encabezado(ctx, '¡MEMORAMA DE DERECHOS!', this.caso.pregunta)
    this.cartas.forEach((c, i) => {
      const [x, y, w, h] = c.rect
      if (c.visible) {
        const fondo = c.lista ? [200, 240, 210] : c.tipo === 'situacion' ? [210, 225, 255] : [255, 240, 200]
        ui.caja(ctx, c.rect, fondo, ui.NEGRO, 4)
        ui.texto(ctx, c.tipo === 'situacion' ? 'SITUACIÓN' : 'LA LEY DICE', 20, ui.GRIS, x + w / 2, y + 16, true, false)
        ui.parrafo(ctx, c.texto, 27, ui.NEGRO, x + 12, y + 40, w - 24, true)
      } else {
        ui.caja(ctx, c.rect, ui.MORADO, ui.NEGRO, 4)
        ui.texto(ctx, '?', 80, ui.AMARILLO, x + w / 2, y + h / 2 - 8, true)
        ui.texto(ctx, String(i + 1), 24, ui.BLANCO, x + w - 18, y + h - 18, true)
      }
    })
    ui.texto(ctx, `Intentos: ${this.intentos}`, 26, ui.AMARILLO, 60, 505)
    ui.texto(ctx, 'Toca dos cartas (o teclas 1-6) para encontrar los pares', 24, ui.BLANCO, 560, 515, true)
  }
}

export function crearMinijuego(caso, audio) {
  const tipos = { atrapa: Atrapa, elige: Elige, memorama: Memorama }
  return new tipos[caso.minijuego](caso, audio)
}

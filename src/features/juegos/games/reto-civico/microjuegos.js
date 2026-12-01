// ==========================================================
//  microjuegos.js  -  Los 10 retos relámpago (port de microjuegos.py)
//  Cada reto: titulo, instruccion, tema, duracion
//    actualizar(dt, toques, teclas) -> pone this.resultado ("gano"/"perdio")
//    dibujar(ctx) · finTiempo()
// ==========================================================
import * as datos from './datos'
import * as d from './dibujo'

const { ANCHO, ALTO } = d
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
const muestra = (arr, n) => barajar(arr).slice(0, n)
const elegir = (arr) => arr[Math.floor(Math.random() * arr.length)]
const dentro = ([x, y, w, h], [px, py]) => px >= x && px < x + w && py >= y && py < y + h
const mover = ([x, y, w, h], dx, dy) => [x + dx, y + dy, w, h]

/** Convierte teclas de número en números. */
const numeros = (teclas) => teclas.filter((k) => /^(Digit|Numpad)\d$/.test(k)).map((k) => Number(k.slice(-1)))

/** Circulito con número (para jugar con teclado). */
function insignia(ctx, n, x, y) {
  d.circulo(ctx, d.AMARILLO, [x, y], 16, 3)
  d.texto(ctx, String(n), 28, d.OSCURO, x, y + 1, true, 0)
}

function tache(ctx, x, y, s = 40) {
  for (const [a, b] of [
    [
      [-1, -1],
      [1, 1],
    ],
    [
      [-1, 1],
      [1, -1],
    ],
  ]) {
    d.linea(ctx, d.OSCURO, [x + a[0] * s, y + a[1] * s], [x + b[0] * s, y + b[1] * s], 22)
    d.linea(ctx, d.ROJO, [x + a[0] * s, y + a[1] * s], [x + b[0] * s, y + b[1] * s], 14)
  }
}

function palomita(ctx, x, y, s = 40) {
  const puntos = [
    [x - s, y],
    [x - s * 0.3, y + s * 0.7],
    [x + s, y - s * 0.8],
  ]
  d.polilinea(ctx, d.OSCURO, puntos, 22)
  d.polilinea(ctx, d.VERDE, puntos, 14)
}

class Micro {
  static titulo = ''
  static tema = ''
  static duracion = 5.0
  ganaAlAcabar = false

  constructor(vel, audio) {
    this.vel = vel
    this.audio = audio
    this.t = 0
    this.resultado = null
    this.dato = ''
    this.instruccion = this.constructor.instruccion ?? ''
  }

  get titulo() {
    return this.constructor.titulo
  }
  get tema() {
    return this.constructor.tema
  }
  get duracion() {
    return this.constructor.duracion
  }

  ganar() {
    if (!this.resultado) this.resultado = 'gano'
  }
  perder() {
    if (!this.resultado) this.resultado = 'perdio'
  }
  finTiempo() {
    return this.ganaAlAcabar ? 'gano' : 'perdio'
  }
  actualizar(dt) {
    this.t += dt
  }

  /** Instrucción arriba, siempre visible durante el reto. */
  banner(ctx) {
    d.caja(ctx, [170, 12, 620, 48], d.CREMA, d.OSCURO, 4, 20)
    const tam = d.medir(ctx, this.instruccion, 30) < 600 ? 30 : 26
    d.texto(ctx, this.instruccion, tam, d.OSCURO, ANCHO / 2, 37, true, 0)
  }
}

// ==========================================================
class ArmaBandera extends Micro {
  static titulo = '¡ARMA LA BANDERA!'
  static instruccion = 'Toca los colores en el orden correcto'
  static tema = 'Símbolos patrios'
  static duracion = 6.0

  constructor(vel, audio) {
    super(vel, audio)
    this.dato = datos.DATO_BANDERA
    const nombres = ['VERDE', 'BLANCO', 'ROJO']
    const tonos = [d.VERDE_BANDERA, d.BLANCO, d.ROJO_BANDERA]
    this.bloques = barajar([0, 1, 2]).map((c, i) => ({ color: c, nombre: nombres[c], tono: tonos[c], rect: [150 + i * 250, 370, 160, 100], listo: false, mal: 0 }))
    this.puestos = 0
  }

  actualizar(dt, toques, teclas) {
    super.actualizar(dt)
    const elegidos = [...this.bloques.filter((b) => toques.some((p) => dentro(b.rect, p))), ...numeros(teclas).filter((n) => n >= 1 && n <= 3).map((n) => this.bloques[n - 1])]
    for (const b of elegidos) {
      if (b.listo || this.resultado) continue
      if (b.color === this.puestos) {
        b.listo = true
        this.puestos += 1
        this.audio.efecto('tap')
        if (this.puestos === 3) this.ganar()
      } else {
        b.mal = 0.4
        this.perder()
      }
    }
    for (const b of this.bloques) b.mal = Math.max(0, b.mal - dt)
  }

  dibujar(ctx) {
    d.fondo(ctx, [150, 210, 250])
    d.rect(ctx, [110, 190, 90], [0, 330, ANCHO, 210])
    d.bandera(ctx, [340, 90, 300, 175], this.puestos, true, this.t, true, 70)
    this.bloques.forEach((b, i) => {
      if (b.listo) return
      const r = mover(b.rect, b.mal ? entero(-6, 6) : 0, Math.floor(Math.sin(this.t * 6 + i) * 5))
      d.caja(ctx, r, b.tono, d.OSCURO, 4, 16)
      d.texto(ctx, b.nombre, 34, b.color === 1 ? d.OSCURO : d.BLANCO, r[0] + r[2] / 2, r[1] + r[3] / 2, true, b.color === 1 ? 0 : 3)
      insignia(ctx, i + 1, r[0] + 6, r[1] + 6)
    })
    this.banner(ctx)
  }
}

// ==========================================================
class Saludo extends Micro {
  static titulo = '¡SALUDA!'
  static instruccion = '¿Quién hace bien el saludo civil a la Bandera?'
  static tema = 'Ceremonia'
  static duracion = 5.0

  constructor(vel, audio) {
    super(vel, audio)
    this.dato = datos.DATO_SALUDO
    this.ninos = barajar(['saludo_civil', 'militar', 'mano_arriba']).map((p, i) => ({
      pose: p,
      x: 200 + i * 280,
      ropa: d.ROPAS[(i * 2) % d.ROPAS.length],
      piel: d.PIELES[i % 4],
      pelo: d.PELOS[i % 4],
      rect: [200 + i * 280 - 100, 180, 200, 330],
    }))
    this.elegido = null
  }

  actualizar(dt, toques, teclas) {
    super.actualizar(dt)
    if (this.resultado) return
    const elegidos = [...this.ninos.filter((n) => toques.some((p) => dentro(n.rect, p))), ...numeros(teclas).filter((k) => k >= 1 && k <= 3).map((k) => this.ninos[k - 1])]
    if (elegidos.length) {
      this.elegido = elegidos[0]
      if (this.elegido.pose === 'saludo_civil') this.ganar()
      else this.perder()
    }
  }

  dibujar(ctx) {
    d.fondo(ctx, [255, 235, 200])
    d.rect(ctx, [200, 200, 210], [0, 420, ANCHO, 120])
    d.bandera(ctx, [440, 80, 110, 66], 3, true, this.t)
    this.ninos.forEach((n, i) => {
      const cara = this.elegido === n && this.resultado === 'perdio' ? 'triste' : 'feliz'
      d.nino(ctx, n.x, 500, n.pose, 1.45, n.ropa, n.piel, n.pelo, cara)
      insignia(ctx, i + 1, n.x - 80, 210)
      if (this.elegido === n) {
        if (this.resultado === 'gano') palomita(ctx, n.x + 60, 230)
        else tache(ctx, n.x + 60, 230)
      }
    })
    this.banner(ctx)
  }
}

// ==========================================================
class OrdenaCeremonia extends Micro {
  static titulo = '¡ORDENA!'
  static instruccion = 'Toca los pasos del acto cívico en orden'
  static tema = 'Ceremonia'
  static duracion = 9.0

  constructor(vel, audio) {
    super(vel, audio)
    this.dato = datos.DATO_CEREMONIA
    this.cartas = barajar(datos.CEREMONIA.map((_, i) => i)).map((p, i) => ({
      paso: p,
      texto: datos.CEREMONIA[p],
      orden: 0,
      rect: [110 + (i % 2) * 390, 120 + Math.floor(i / 2) * 190, 350, 160],
    }))
    this.siguiente = 0
  }

  actualizar(dt, toques, teclas) {
    super.actualizar(dt)
    const elegidas = [...this.cartas.filter((c) => toques.some((p) => dentro(c.rect, p))), ...numeros(teclas).filter((k) => k >= 1 && k <= 4).map((k) => this.cartas[k - 1])]
    for (const c of elegidas) {
      if (c.orden || this.resultado) continue
      if (c.paso === this.siguiente) {
        this.siguiente += 1
        c.orden = this.siguiente
        this.audio.efecto('tap')
        if (this.siguiente === this.cartas.length) this.ganar()
      } else {
        c.orden = -1
        this.perder()
      }
    }
  }

  dibujar(ctx) {
    d.rayos(ctx, [60, 160, 100], [75, 175, 115], this.t)
    this.cartas.forEach((c, i) => {
      const color = c.orden > 0 ? [190, 240, 200] : c.orden < 0 ? [255, 190, 190] : d.CREMA
      const r = mover(c.rect, 0, Math.floor(Math.sin(this.t * 4 + i) * 4))
      d.caja(ctx, r, color, d.OSCURO, 4, 22)
      d.parrafo(ctx, c.texto, 40, d.OSCURO, r[0] + r[2] / 2, r[1] + r[3] / 2 - 30, r[2] - 40)
      if (c.orden > 0) {
        d.circulo(ctx, d.VERDE, [r[0] + r[2] - 26, r[1] + 26], 22, 3)
        d.texto(ctx, String(c.orden), 40, d.BLANCO, r[0] + r[2] - 26, r[1] + 28)
      }
      insignia(ctx, i + 1, r[0] + 4, r[1] + 4)
    })
    this.banner(ctx)
  }
}

// ==========================================================
class AtrapaFecha extends Micro {
  static titulo = '¡ATRAPA LA FECHA!'
  static tema = 'Ceremonia'
  static duracion = 7.0

  constructor(vel, audio) {
    super(vel, audio)
    const [evento, fecha, dato] = elegir(datos.EFEMERIDES)
    this.dato = dato
    this.instruccion = `¿Cuándo es: ${evento}?`
    const otras = datos.EFEMERIDES.map(([, f]) => f).filter((f) => f !== fecha)
    this.burbujas = barajar([fecha, ...muestra(otras, 3)]).map((f, i) => ({
      fecha: f,
      correcta: f === fecha,
      x0: 130 + i * 233,
      y: 330 + (i % 2) * 130 + entero(0, 40),
      vy: aleatorio(70, 100) * vel,
      fase: aleatorio(0, 6),
      estado: '',
    }))
  }

  pos(b) {
    return [Math.floor(b.x0 + Math.sin(this.t * 2 + b.fase) * 30), Math.floor(b.y)]
  }

  actualizar(dt, toques, teclas) {
    super.actualizar(dt)
    for (const b of this.burbujas) {
      if (!this.resultado) {
        b.y -= b.vy * dt
        if (b.y < 70) b.y = 600
      }
    }
    if (this.resultado) return
    const elegidas = []
    for (const p of toques) {
      for (const b of this.burbujas) {
        const [bx, by] = this.pos(b)
        if (Math.hypot(p[0] - bx, p[1] - by) < 75) elegidas.push(b)
      }
    }
    elegidas.push(...numeros(teclas).filter((k) => k >= 1 && k <= 4).map((k) => this.burbujas[k - 1]))
    if (elegidas.length) {
      const b = elegidas[0]
      b.estado = b.correcta ? 'bien' : 'mal'
      if (b.correcta) this.ganar()
      else this.perder()
    }
  }

  dibujar(ctx) {
    d.fondo(ctx, [120, 200, 240])
    for (let i = 0; i < 6; i++) d.disco(ctx, [140, 215, 250], [80 + i * 170, 520], 90)
    this.burbujas.forEach((b, i) => {
      const [x, y] = this.pos(b)
      const color = { bien: [170, 240, 180], mal: [255, 180, 180] }[b.estado] ?? [235, 245, 255]
      d.circulo(ctx, color, [x, y], 72, 4)
      d.disco(ctx, d.BLANCO, [x - 32, y - 32], 12)
      const partes = b.fecha.split(' de ')
      d.texto(ctx, partes[0], 52, d.MORADO, x, y - 14, true, 0)
      d.texto(ctx, `de ${partes[1]}`, 28, d.OSCURO, x, y + 26, true, 0)
      insignia(ctx, i + 1, x - 62, y - 52)
    })
    this.banner(ctx)
  }
}

// ==========================================================
class Firmes extends Micro {
  static titulo = '¡FIRMES!'
  static instruccion = '¡Suena el Himno! Toca a cada quien para ponerse firme'
  static tema = 'Ceremonia'
  static duracion = 5.5

  constructor(vel, audio) {
    super(vel, audio)
    this.dato = datos.DATO_FIRMES
    this.ninos = Array.from({ length: 5 }, (_, i) => {
      const x = 120 + i * 180
      return { x, firme: false, ropa: d.ROPAS[i % 6], piel: d.PIELES[(i + 1) % 4], pelo: d.PELOS[i % 4], rect: [x - 75, 200, 150, 320] }
    })
  }

  actualizar(dt, toques, teclas) {
    super.actualizar(dt)
    if (this.resultado) return
    const elegidos = [...this.ninos.filter((n) => toques.some((p) => dentro(n.rect, p))), ...numeros(teclas).filter((k) => k >= 1 && k <= 5).map((k) => this.ninos[k - 1])]
    for (const n of elegidos) {
      if (!n.firme) {
        n.firme = true
        this.audio.efecto('tap')
      }
    }
    if (this.ninos.every((n) => n.firme)) this.ganar()
  }

  dibujar(ctx) {
    d.fondo(ctx, [250, 240, 215])
    d.rect(ctx, [205, 200, 195], [0, 470, ANCHO, 70])
    for (let i = 0; i < 7; i++) {
      const x = ((i * 150 + this.t * 60) % (ANCHO + 100)) - 50
      const y = 110 + Math.sin(this.t * 3 + i) * 25
      d.elipse(ctx, d.OSCURO, [x, y + 22, 22, 16])
      d.linea(ctx, d.OSCURO, [x + 19, y + 28], [x + 19, y - 8], 4)
      d.linea(ctx, d.OSCURO, [x + 19, y - 8], [x + 32, y + 2], 4)
    }
    this.ninos.forEach((n, i) => {
      d.nino(ctx, n.x, 515, n.firme ? 'firmes' : 'encorvado', 1.25, n.ropa, n.piel, n.pelo)
      if (n.firme) d.estrella(ctx, d.AMARILLO, [n.x + 50, 250], 20, this.t * 3)
      else {
        const zy = 300 + Math.sin(this.t * 3 + i) * 8
        d.texto(ctx, 'z', 30, d.MORADO, n.x + 40, zy, true, 2)
        d.texto(ctx, 'Z', 40, d.MORADO, n.x + 58, zy - 26, true, 2)
      }
      insignia(ctx, i + 1, n.x - 55, 240)
    })
    this.banner(ctx)
  }
}

// ==========================================================
class Urna extends Micro {
  static titulo = '¡A LA URNA!'
  static instruccion = 'Toca (o ESPACIO) para soltar tu voto justo encima de la urna'
  static tema = 'Ciudadanía'
  static duracion = 5.0

  constructor(vel, audio) {
    super(vel, audio)
    this.dato = datos.DATO_URNA
    this.urnaX = entero(230, 730)
    this.x = 480
    this.y = 140
    this.vy = 0
    this.cayendo = false
  }

  actualizar(dt, toques, teclas) {
    super.actualizar(dt)
    if (!this.cayendo) {
      this.x = 480 + Math.sin(this.t * 2.4 * this.vel) * 360
      if (toques.length || teclas.some((k) => ['Space', 'Enter', 'NumpadEnter', 'ArrowDown'].includes(k))) {
        this.cayendo = true
        this.audio.efecto('tap')
      }
    } else if (!this.resultado) {
      this.vy += 1500 * dt
      this.y += this.vy * dt
      if (this.y >= 345) {
        if (Math.abs(this.x - this.urnaX) < 42) {
          this.y = 360
          this.ganar()
        } else {
          this.y = 345
          this.perder()
        }
      }
    }
  }

  dibujar(ctx) {
    d.rayos(ctx, [110, 90, 200], [125, 105, 215], this.t)
    d.rect(ctx, [90, 70, 170], [0, 500, ANCHO, 40])
    if (!this.cayendo) d.linea(ctx, d.BLANCO, [this.x, 170], [this.x, 330], 2)
    if (this.y < 360) d.papeleta(ctx, Math.floor(this.x), Math.floor(this.y))
    d.urna(ctx, this.urnaX, 350)
    if (this.resultado === 'gano') d.estrella(ctx, d.AMARILLO, [this.urnaX, 300], 40, this.t * 4)
    this.banner(ctx)
  }
}

// ==========================================================
class LimpiaParque extends Micro {
  static titulo = '¡LIMPIA!'
  static instruccion = 'Toca la basura para echarla al bote'
  static tema = 'Ciudadanía'
  static duracion = 6.0

  constructor(vel, audio) {
    super(vel, audio)
    this.dato = datos.DATO_PARQUE
    const puntos = barajar([
      [120, 300],
      [270, 420],
      [420, 330],
      [560, 450],
      [640, 280],
      [230, 220],
    ])
    this.basuras = Array.from({ length: 5 }, (_, i) => ({ tipo: i % 4, x: puntos[i][0] + entero(-20, 20), y: puntos[i][1] + entero(-15, 15), vuela: -1 }))
  }

  actualizar(dt, toques, teclas) {
    super.actualizar(dt)
    const elegidas = [
      ...this.basuras.filter((b) => toques.some((p) => Math.hypot(p[0] - b.x, p[1] - b.y) < 45)),
      ...numeros(teclas).filter((k) => k >= 1 && k <= this.basuras.length).map((k) => this.basuras[k - 1]),
    ]
    for (const b of elegidas) {
      if (b.vuela < 0) {
        b.vuela = 0
        b.x0 = b.x
        b.y0 = b.y
        this.audio.efecto('tap')
      }
    }
    for (const b of this.basuras) {
      if (b.vuela >= 0 && b.vuela < 1) {
        b.vuela = Math.min(1, b.vuela + dt * 3)
        const k = b.vuela
        b.x = b.x0 + (850 - b.x0) * k
        b.y = b.y0 + (390 - b.y0) * k - Math.sin(k * Math.PI) * 150
      }
    }
    if (this.basuras.every((b) => b.vuela >= 1)) this.ganar()
  }

  dibujar(ctx) {
    d.fondo(ctx, [150, 215, 250])
    d.rect(ctx, [120, 200, 90], [0, 180, ANCHO, 360])
    d.arbol(ctx, 80, 200, 1.0)
    d.arbol(ctx, 470, 200, 0.9)
    d.caja(ctx, [330, 470, 200, 22], [170, 110, 60], d.OSCURO, 4, 6)
    d.boteBasura(ctx, 850, 470)
    this.basuras.forEach((b, i) => {
      if (b.vuela < 1) {
        d.basura(ctx, b.tipo, Math.floor(b.x), Math.floor(b.y))
        if (b.vuela < 0) insignia(ctx, i + 1, b.x - 30, b.y - 30)
      }
    })
    this.banner(ctx)
  }
}

// ==========================================================
class Semaforo extends Micro {
  static titulo = '¡CRUZA SEGURO!'
  static instruccion = 'Toca SOLO cuando el semáforo peatonal esté en VERDE'
  static tema = 'Ciudadanía'
  static duracion = 5.5

  constructor(vel, audio) {
    super(vel, audio)
    this.dato = datos.DATO_SEMAFORO
    this.cambio = aleatorio(1.0, 2.6) / vel
    this.cruzando = -1
    this.carroX = -200
  }

  verde() {
    return this.t >= this.cambio
  }

  actualizar(dt, toques, teclas) {
    super.actualizar(dt)
    if (!this.verde()) {
      this.carroX += 900 * dt
      if (this.carroX > ANCHO + 200) this.carroX = -200
    }
    const accion = toques.length || teclas.some((k) => ['Space', 'Enter', 'NumpadEnter', 'ArrowUp'].includes(k))
    if (accion && !this.resultado) {
      if (this.verde()) {
        this.cruzando = 0
        this.audio.efecto('tap')
        this.ganar()
      } else this.perder()
    }
    if (this.cruzando >= 0) this.cruzando = Math.min(1, this.cruzando + dt * 1.5)
  }

  dibujar(ctx) {
    d.fondo(ctx, [170, 220, 250])
    d.rect(ctx, [200, 200, 195], [0, 250, ANCHO, 60])
    d.rect(ctx, [80, 80, 95], [0, 310, ANCHO, 140])
    d.rect(ctx, [200, 200, 195], [0, 450, ANCHO, 90])
    for (let i = 0; i < 6; i++) d.rect(ctx, d.BLANCO, [330, 318 + i * 22, 180, 12])
    if (!this.verde()) d.carro(ctx, Math.floor(this.carroX), 420, d.ROJO)
    const y = this.cruzando >= 0 ? 520 - this.cruzando * 240 : 520
    d.nino(ctx, 420, Math.floor(y), 'firmes', 0.9, d.NARANJA, d.PIELES[2], d.PELOS[1], this.resultado === 'perdio' ? 'triste' : 'feliz')
    d.rect(ctx, d.OSCURO, [700, 150, 14, 300])
    d.caja(ctx, [650, 90, 120, 170], [50, 50, 60], d.OSCURO, 4, 14)
    if (this.verde()) {
      d.circulo(ctx, [60, 230, 110], [710, 175], 46, 3)
      d.disco(ctx, d.OSCURO, [710, 150], 8)
      d.linea(ctx, d.OSCURO, [710, 158], [705, 185], 7)
      d.linea(ctx, d.OSCURO, [705, 185], [692, 205], 6)
      d.linea(ctx, d.OSCURO, [705, 185], [720, 205], 6)
      d.linea(ctx, d.OSCURO, [708, 166], [725, 178], 5)
      d.texto(ctx, '¡CRUZA!', 34, [60, 230, 110], 710, 240)
    } else {
      d.circulo(ctx, [240, 60, 60], [710, 175], 46, 3)
      d.caja(ctx, [690, 150, 40, 48], d.OSCURO, d.OSCURO, 0, 10)
      d.texto(ctx, 'ESPERA', 34, [255, 120, 120], 710, 240)
    }
    if (this.resultado === 'perdio') d.texto(ctx, '¡CUIDADO!', 70, d.ROJO, 300, 180, true, 4)
    this.banner(ctx)
  }
}

// ==========================================================
class CivicoONo extends Micro {
  static titulo = '¿CÍVICO O NO?'
  static instruccion = 'Izquierda = NO es cívico   ·   Derecha = SÍ es cívico'
  static tema = 'Ciudadanía'
  static duracion = 8.0

  constructor(vel, audio) {
    super(vel, audio)
    this.dato = datos.DATO_CIVICO
    const si = datos.ACCIONES.filter((a) => a[1])
    const no = datos.ACCIONES.filter((a) => !a[1])
    this.cartas = barajar(Math.random() < 0.5 ? [...muestra(si, 2), ...muestra(no, 1)] : [...muestra(si, 1), ...muestra(no, 2)])
    this.i = 0
    this.vuelo = 0
    this.direccion = 0
  }

  actualizar(dt, toques, teclas) {
    super.actualizar(dt)
    if (this.vuelo > 0) {
      this.vuelo -= dt * 4
      if (this.vuelo <= 0) {
        this.i += 1
        if (this.i >= this.cartas.length) this.ganar()
      }
      return
    }
    if (this.resultado) return
    let respuesta = null
    for (const p of toques) respuesta = p[0] > ANCHO / 2
    for (const k of teclas) {
      if (['ArrowLeft', 'KeyA', 'Digit1', 'Numpad1'].includes(k)) respuesta = false
      if (['ArrowRight', 'KeyD', 'Digit2', 'Numpad2'].includes(k)) respuesta = true
    }
    if (respuesta !== null) {
      const [, esCivico] = this.cartas[this.i]
      if (respuesta === esCivico) {
        this.audio.efecto('tap')
        this.direccion = respuesta ? 1 : -1
        this.vuelo = 1
      } else this.perder()
    }
  }

  dibujar(ctx) {
    d.fondo(ctx, [255, 225, 170])
    d.rect(ctx, [255, 190, 190], [0, 0, ANCHO / 2, ALTO])
    d.rect(ctx, [190, 240, 200], [ANCHO / 2, 0, ANCHO / 2, ALTO])
    tache(ctx, 110, 300, 45)
    d.texto(ctx, 'NO', 60, d.ROJO, 110, 390)
    palomita(ctx, 850, 300, 45)
    d.texto(ctx, 'SÍ', 60, d.VERDE, 850, 390)
    if (this.i < this.cartas.length) {
      const [texto] = this.cartas[this.i]
      const dx = this.vuelo > 0 ? (1 - this.vuelo) * 700 * this.direccion : 0
      const cx = ANCHO / 2 + dx
      const cy = 300 + Math.sin(this.t * 3) * 6
      d.caja(ctx, [cx - 220, cy - 130, 440, 260], d.CREMA, d.OSCURO, 4, 26)
      d.parrafo(ctx, texto, 44, d.OSCURO, cx, cy - 50, 390)
      if (this.resultado === 'perdio') d.texto(ctx, '¡Ups!', 50, d.ROJO, cx, cy + 100)
    }
    d.texto(ctx, `${Math.min(this.i + 1, 3)} / 3`, 36, d.OSCURO, ANCHO / 2, 480, true, 0)
    this.banner(ctx)
  }
}

// ==========================================================
class Llamada extends Micro {
  static titulo = '¡MARCA!'
  static tema = 'Ciudadanía'
  static duracion = 7.0
  static TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']

  constructor(vel, audio) {
    super(vel, audio)
    this.dato = datos.DATO_LLAMADAS
    ;[this.situacion, this.numero] = elegir(datos.LLAMADAS)
    this.instruccion = '¿A qué número llamas? Márcalo en el teléfono'
    this.marcado = ''
    this.botones = Llamada.TECLAS.map((t, i) => [t, [600 + (i % 3) * 92, 175 + Math.floor(i / 3) * 76, 80, 64]])
  }

  actualizar(dt, toques, teclas) {
    super.actualizar(dt)
    if (this.resultado) return
    const pulsados = [...this.botones.filter(([, r]) => toques.some((p) => dentro(r, p))).map(([t]) => t), ...numeros(teclas).map(String)]
    for (const t of pulsados) {
      if (this.resultado) break
      const esperado = this.numero[this.marcado.length]
      this.marcado += t
      if (t === esperado) {
        this.audio.efecto('tap')
        if (this.marcado === this.numero) this.ganar()
      } else this.perder()
    }
  }

  dibujar(ctx) {
    d.rayos(ctx, [240, 120, 80], [250, 140, 100], this.t)
    d.caja(ctx, [50, 140, 450, 220], d.CREMA, d.OSCURO, 4, 30)
    d.poligono(ctx, d.OSCURO, [
      [200, 362],
      [260, 362],
      [190, 420],
    ])
    d.poligono(ctx, d.CREMA, [
      [206, 358],
      [252, 358],
      [196, 410],
    ])
    d.parrafo(ctx, this.situacion, 44, d.OSCURO, 275, 190, 400)
    d.nino(ctx, 170, 535, 'firmes', 0.8, d.AZUL, d.PIELES[0], d.PELOS[2])
    d.caja(ctx, [575, 85, 330, 450], [40, 40, 55], d.OSCURO, 4, 30)
    d.caja(ctx, [600, 105, 280, 55], [200, 240, 210], d.OSCURO, 4, 10)
    d.texto(ctx, this.marcado || '_ _ _', 48, d.OSCURO, 740, 133, true, 0)
    for (const [t, r] of this.botones) {
      d.caja(ctx, r, [235, 235, 245], d.OSCURO, 3, 14)
      d.texto(ctx, t, 42, d.OSCURO, r[0] + r[2] / 2, r[1] + r[3] / 2 + 2, true, 0)
    }
    this.banner(ctx)
  }
}

export const RETOS = [ArmaBandera, Saludo, OrdenaCeremonia, AtrapaFecha, Firmes, Urna, LimpiaParque, Semaforo, CivicoONo, Llamada]

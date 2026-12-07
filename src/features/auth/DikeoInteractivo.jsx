import { useCallback, useEffect, useRef, useState } from 'react'
import { cx } from '@/components/ui'

// Ojos: centro en reposo dentro del dibujo (viewBox 300×300) y cuánto pueden moverse
const OJOS = [
  { cx: 117, cy: 157, rx: 19, ry: 23, max: 10 },
  { cx: 195, cy: 125, rx: 16.5, ry: 20.5, max: 9 },
]
const ANTENA = { x: 101, y: 55 }
const CUERPO =
  'M74 292 C54 292 42 280 40 258 C36 226 34 194 36 160 C40 92 88 40 148 40 C210 40 254 90 256 156 C258 196 256 234 250 262 C246 282 234 292 216 292 C198 292 186 290 181 279 C176 268 168 262 158 262 C148 262 141 268 136 279 C131 290 118 292 100 292 Z'
// Mismas formas que el DIKEO de toda la app (src/components/Dikeo.jsx)
const VISOR = 'M80 142 C78 100 108 78 152 77 C198 76 230 94 231 126 C232 154 220 170 202 180 C186 189 168 193 148 193 C122 193 98 187 87 172 C82 164 80 154 80 142 Z'
const FRASES_TOQUE = ['¡Je! Me haces cosquillas.', '¡Vamos a jugar!', 'Tus datos están seguros conmigo.', '¡Lista la mochila!']

/**
 * DIKEO interactivo del inicio de sesión (dibujado en SVG).
 *  - Sus ojos siguen el cursor o el dedo, y el texto mientras escribes.
 *  - Al escribir una contraseña se tapa los ojos con las manos y los cierra.
 *  - Si la contraseña se muestra, dice que no se la cuenta a nadie.
 *  - `reaccion` ({ tipo: 'feliz' | 'error', id }) lo hace saltar o preocuparse.
 * Los campos que observa llevan data-look="texto" o data-look="password".
 */
export default function DikeoInteractivo({ mensaje, reaccion, className }) {
  const dibujo = useRef(null)
  const ojos = [useRef(null), useRef(null)]
  const antena = useRef(null)
  const bloqueo = useRef(0) // mientras escribe, los ojos siguen el texto y no el mouse
  const ultimo = useRef(null)
  const [tapado, setTapado] = useState(false)
  const [espiando, setEspiando] = useState(false) // contraseña visible
  const [parpadeo, setParpadeo] = useState(false)
  const [toque, setToque] = useState(false)
  const [vencida, setVencida] = useState(null) // id de la última reacción que ya terminó
  const [frase, setFrase] = useState(null)

  // ---------- Mirar hacia un punto de la pantalla ----------
  const mirar = useCallback(
    (x, y) => {
      ultimo.current = { x, y }
      const svg = dibujo.current
      if (!svg) return
      const r = svg.getBoundingClientRect()
      const s = r.width / 300
      OJOS.forEach((ojo, i) => {
        const dx = x - (r.left + ojo.cx * s)
        const dy = y - (r.top + ojo.cy * s)
        const dist = Math.hypot(dx, dy) || 1
        const k = Math.min(1, dist / (r.width * 0.6)) // cerca del ojo se mueve menos
        const el = ojos[i].current
        if (el) el.style.transform = `translate(${((dx / dist) * ojo.max * k).toFixed(2)}px, ${((dy / dist) * ojo.max * k).toFixed(2)}px)`
      })
      const ang = (Math.atan2(x - (r.left + ANTENA.x * s), r.top + ANTENA.y * s - y) * 180) / Math.PI
      if (antena.current) antena.current.style.transform = `rotate(${Math.max(-18, Math.min(18, ang * 0.35)).toFixed(1)}deg)`
    },
    // los refs no cambian
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  // ---------- Cursor / dedo ----------
  useEffect(() => {
    const mover = (e) => {
      if (Date.now() < bloqueo.current) return
      const p = e.touches ? e.touches[0] : e
      if (p) mirar(p.clientX, p.clientY)
    }
    const redimensionar = () => ultimo.current && mirar(ultimo.current.x, ultimo.current.y)
    window.addEventListener('mousemove', mover)
    window.addEventListener('touchmove', mover, { passive: true })
    window.addEventListener('resize', redimensionar)
    // Mirada inicial: hacia el formulario
    const r = dibujo.current?.getBoundingClientRect()
    if (r) mirar(r.left + r.width * 0.8, r.bottom + 120)
    return () => {
      window.removeEventListener('mousemove', mover)
      window.removeEventListener('touchmove', mover)
      window.removeEventListener('resize', redimensionar)
    }
  }, [mirar])

  // ---------- Campos: seguir el texto y taparse los ojos ----------
  useEffect(() => {
    const medida = document.createElement('canvas').getContext('2d')
    const puntoDelCursor = (input) => {
      const cs = getComputedStyle(input)
      medida.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      const caret = input.selectionStart ?? input.value.length
      const ancho = medida.measureText(input.value.slice(0, caret)).width
      const r = input.getBoundingClientRect()
      const pad = parseFloat(cs.paddingLeft) || 16
      return { x: r.left + pad + Math.min(ancho, r.width - pad * 2 - 30), y: r.top + r.height / 2 }
    }
    const seguirTexto = (input) => {
      bloqueo.current = Date.now() + 1800
      const p = puntoDelCursor(input)
      mirar(p.x, p.y)
    }
    const revisar = () => {
      const activo = document.activeElement
      const esPassword = Boolean(activo?.matches?.('input[data-look="password"]'))
      setTapado(esPassword && activo.type === 'password')
      setEspiando(esPassword && activo.type !== 'password')
    }
    const campo = (e) => e.target?.matches?.('input[data-look]') && e.target
    const alEnfocar = (e) => {
      const input = campo(e)
      if (input) {
        if (input.dataset.look === 'texto') seguirTexto(input)
        else {
          const r = input.getBoundingClientRect()
          mirar(r.left + 40, r.top)
        }
      }
      revisar()
    }
    const alEscribir = (e) => {
      const input = campo(e)
      if (!input) return
      if (input.dataset.look === 'texto' || input.type !== 'password') seguirTexto(input)
      else bloqueo.current = Date.now() + 1800
    }
    // Al mostrar u ocultar la contraseña cambia el tipo del campo: se revisa después del clic
    const alTocar = () => setTimeout(revisar, 0)
    document.addEventListener('focusin', alEnfocar)
    document.addEventListener('focusout', alTocar)
    document.addEventListener('input', alEscribir)
    document.addEventListener('keyup', alEscribir)
    document.addEventListener('click', alTocar)
    return () => {
      document.removeEventListener('focusin', alEnfocar)
      document.removeEventListener('focusout', alTocar)
      document.removeEventListener('input', alEscribir)
      document.removeEventListener('keyup', alEscribir)
      document.removeEventListener('click', alTocar)
    }
  }, [mirar])

  // ---------- Parpadeo ----------
  useEffect(() => {
    let vivo = true
    let t
    const ciclo = () => {
      setParpadeo(true)
      setTimeout(() => vivo && setParpadeo(false), 140)
      t = setTimeout(() => vivo && ciclo(), 2500 + Math.random() * 3000)
    }
    t = setTimeout(ciclo, 1500)
    return () => {
      vivo = false
      clearTimeout(t)
    }
  }, [])

  // ---------- Reacciones (saltar de gusto o preocuparse) ----------
  useEffect(() => {
    if (!reaccion) return
    const t = setTimeout(() => setVencida(reaccion.id), reaccion.tipo === 'feliz' ? 1600 : 2200)
    return () => clearTimeout(t)
  }, [reaccion])
  const animo = toque ? 'toque' : reaccion && vencida !== reaccion.id ? reaccion.tipo : null

  function tocar() {
    setToque(true)
    setFrase(FRASES_TOQUE[Math.floor(Math.random() * FRASES_TOQUE.length)])
    setTimeout(() => setToque(false), 1300)
    setTimeout(() => setFrase(null), 2400)
  }

  // Expresión de la cara según lo que pasa
  const expresion = tapado ? 'tapado' : espiando ? 'espiando' : animo === 'error' ? 'preocupado' : animo ? 'feliz' : 'normal'
  const texto = tapado
    ? '¡No miro, lo prometo!'
    : espiando
      ? 'Yo no se lo digo a nadie.'
      : animo === 'error'
        ? 'Uy, algo no salió bien. Revisa tus datos.'
        : animo === 'feliz'
          ? '¡Bien hecho!'
          : (frase ?? mensaje)

  return (
    <div className={cx('dikeo-login flex flex-col items-center', `cara-${expresion}`, tapado && 'tapado', className)}>
      {/* Globo de diálogo */}
      <p
        key={texto}
        aria-live="polite"
        className="dikeo-globo relative mb-3 max-w-[16rem] rounded-2xl bg-white px-4 py-2 text-center font-display text-sm font-semibold text-navy shadow-[0_5px_0_rgb(0_0_0/0.08)] sm:text-base"
      >
        {texto}
      </p>

      <button
        type="button"
        onClick={tocar}
        aria-label="DIKEO, toca para saludarlo"
        className={cx('dikeo-escenario relative w-full cursor-pointer focus-visible:outline-none', animo && `animo-${animo}`)}
      >
        <svg ref={dibujo} viewBox="0 0 300 300" className="block h-auto w-full overflow-visible" role="img" aria-hidden>
          <defs>
            {/* Mismo acabado de plastilina que el DIKEO de toda la app (src/components/Dikeo.jsx) */}
            <radialGradient id="dk-cuerpo" cx=".32" cy=".24" r=".92">
              <stop offset="0" stopColor="#6283d8" />
              <stop offset=".5" stopColor="#4162ba" />
              <stop offset="1" stopColor="#2b4694" />
            </radialGradient>
            <linearGradient id="dk-base" x1="0" y1="0" x2="0" y2="1">
              <stop offset=".72" stopColor="#0e1b52" stopOpacity="0" />
              <stop offset="1" stopColor="#0e1b52" stopOpacity=".28" />
            </linearGradient>
            <radialGradient id="dk-brillo" cx=".5" cy=".5" r=".5">
              <stop offset="0" stopColor="#ffffff" stopOpacity=".42" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="dk-brazo" cx=".36" cy=".3" r=".8">
              <stop offset="0" stopColor="#6a8ade" />
              <stop offset=".55" stopColor="#4566bd" />
              <stop offset="1" stopColor="#2f4c9a" />
            </radialGradient>
            <linearGradient id="dk-visor" x1="0" y1="0" x2=".15" y2="1">
              <stop offset="0" stopColor="#e9edf5" />
              <stop offset=".35" stopColor="#f7f8fb" />
              <stop offset=".8" stopColor="#eef1f7" />
              <stop offset="1" stopColor="#e2e7f0" />
            </linearGradient>
            <radialGradient id="dk-ojo" cx=".4" cy=".3" r=".8">
              <stop offset="0" stopColor="#2f2622" />
              <stop offset="1" stopColor="#090605" />
            </radialGradient>
            <linearGradient id="dk-naranja" x1=".1" y1="0" x2=".7" y2="1">
              <stop offset="0" stopColor="#f0965a" />
              <stop offset=".55" stopColor="#d76f2e" />
              <stop offset="1" stopColor="#b5541c" />
            </linearGradient>
            <radialGradient id="dk-bolita" cx=".34" cy=".3" r=".78">
              <stop offset="0" stopColor="#f7a56c" />
              <stop offset=".55" stopColor="#d9702f" />
              <stop offset="1" stopColor="#ad4f1a" />
            </radialGradient>
            <linearGradient id="dk-palito" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#e2834a" />
              <stop offset="1" stopColor="#b2531c" />
            </linearGradient>
            <linearGradient id="dk-mochila" x1="0" y1="0" x2="1" y2=".6">
              <stop offset="0" stopColor="#ec8a4d" />
              <stop offset=".6" stopColor="#d06a2b" />
              <stop offset="1" stopColor="#a94e19" />
            </linearGradient>
            {[
              ['dk-volumen', 9, 9, 11, 0.5, 0.28],
              ['dk-volumen-chico', 4, 6, 7, 0.5, 0.22],
            ].map(([id, blur, dx, dy, sombra, luz]) => (
              <filter key={id} id={id} x="-25%" y="-25%" width="150%" height="150%">
                <feComponentTransfer in="SourceAlpha" result="inv">
                  <feFuncA type="table" tableValues="1 0" />
                </feComponentTransfer>
                <feGaussianBlur in="inv" stdDeviation={blur} result="invB" />
                <feOffset in="invB" dx={-dx} dy={-dy} result="desfOsc" />
                <feFlood floodColor="#0e1b52" floodOpacity={sombra} />
                <feComposite in2="desfOsc" operator="in" />
                <feComposite in2="SourceAlpha" operator="in" result="sombra" />
                <feOffset in="invB" dx={dx} dy={dy} result="desfClaro" />
                <feFlood floodColor="#ffffff" floodOpacity={luz} />
                <feComposite in2="desfClaro" operator="in" />
                <feComposite in2="SourceAlpha" operator="in" result="luz" />
                <feMerge>
                  <feMergeNode in="SourceGraphic" />
                  <feMergeNode in="sombra" />
                  <feMergeNode in="luz" />
                </feMerge>
              </filter>
            ))}
            <filter id="dk-hundido" x="-10%" y="-10%" width="120%" height="120%">
              <feComponentTransfer in="SourceAlpha" result="inv">
                <feFuncA type="table" tableValues="1 0" />
              </feComponentTransfer>
              <feGaussianBlur in="inv" stdDeviation="5" result="invB" />
              <feOffset in="invB" dx="3" dy="7" result="desf" />
              <feFlood floodColor="#2a3d7a" floodOpacity=".4" />
              <feComposite in2="desf" operator="in" />
              <feComposite in2="SourceAlpha" operator="in" result="sombra" />
              <feMerge>
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="sombra" />
              </feMerge>
            </filter>
            <filter id="dk-desenfoque" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <filter id="dk-desenfoque-suave" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
            <clipPath id="dk-recorte-cuerpo">
              <path d={CUERPO} />
            </clipPath>
            <clipPath id="dk-recorte-visor">
              <path d={VISOR} />
            </clipPath>
          </defs>

          {/* Sombra en el piso */}
          <ellipse cx="148" cy="294" rx="112" ry="7" fill="#1d2b5e" opacity=".2" filter="url(#dk-desenfoque-suave)" />
          <ellipse cx="88" cy="292" rx="40" ry="4" fill="#0e1b52" opacity=".28" filter="url(#dk-desenfoque-suave)" />
          <ellipse cx="216" cy="292" rx="34" ry="4" fill="#0e1b52" opacity=".28" filter="url(#dk-desenfoque-suave)" />

          <g className="dikeo-respira" style={{ transformOrigin: '150px 290px' }}>
            {/* Mochila: costado visible con tapa y bolsillo */}
            <rect x="8" y="146" width="46" height="112" rx="20" fill="url(#dk-mochila)" filter="url(#dk-volumen-chico)" />
            <path d="M12 178 Q30 172 52 176" fill="none" stroke="#9c4716" strokeOpacity=".45" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="14" y="200" width="28" height="40" rx="11" fill="#c25f24" opacity=".85" />
            <rect x="17" y="203" width="9" height="30" rx="4.5" fill="#ffffff" opacity=".15" />

            {/* Antena (se inclina hacia el cursor) */}
            <g ref={antena} className="dikeo-antena" style={{ transformOrigin: '101px 55px' }}>
              <path d="M101 55 L92 36" stroke="url(#dk-palito)" strokeWidth="9" strokeLinecap="round" />
              <g className="dikeo-bolita">
                <circle cx="88" cy="22" r="20" fill="url(#dk-bolita)" filter="url(#dk-volumen-chico)" />
                <ellipse cx="81" cy="14" rx="7" ry="4.5" fill="#ffffff" opacity=".4" transform="rotate(-30 81 14)" filter="url(#dk-desenfoque-suave)" />
              </g>
            </g>

            {/* Cuerpo de plastilina con patitas */}
            <path d={CUERPO} fill="url(#dk-cuerpo)" filter="url(#dk-volumen)" />
            <g clipPath="url(#dk-recorte-cuerpo)">
              <path d={CUERPO} fill="url(#dk-base)" />
              <ellipse cx="106" cy="84" rx="62" ry="38" fill="url(#dk-brillo)" transform="rotate(-18 106 84)" />
              {/* Oclusión bajo el visor, entre las patitas y en el costado */}
              <ellipse cx="154" cy="206" rx="74" ry="10" fill="#0e1b52" opacity=".32" filter="url(#dk-desenfoque)" />
              <ellipse cx="158" cy="270" rx="18" ry="14" fill="#0e1b52" opacity=".45" filter="url(#dk-desenfoque)" />
              <ellipse cx="252" cy="200" rx="16" ry="90" fill="#0e1b52" opacity=".25" filter="url(#dk-desenfoque)" />
            </g>

            {/* Correas tubulares */}
            <path d="M38 175 C60 165 80 172 93 193" fill="none" stroke="#0e1b52" strokeOpacity=".32" strokeWidth="12" strokeLinecap="round" transform="translate(2 5)" filter="url(#dk-desenfoque-suave)" />
            <path d="M38 175 C60 165 80 172 93 193" fill="none" stroke="#a94e19" strokeWidth="12" strokeLinecap="round" />
            <path d="M38 174 C60 164 80 171 92 192" fill="none" stroke="#d87332" strokeWidth="8" strokeLinecap="round" />
            <path d="M40 172 C60 162 79 169 90 187" fill="none" stroke="#f3a06a" strokeWidth="2.5" strokeLinecap="round" opacity=".8" />
            <path d="M42 236 Q57 244 72 238" fill="none" stroke="#a94e19" strokeWidth="11" strokeLinecap="round" />
            <path d="M42 235 Q57 243 72 237" fill="none" stroke="#d87332" strokeWidth="7" strokeLinecap="round" />

            {/* Visor hundido en la cara */}
            <path d={VISOR} fill="none" stroke="#7d9be3" strokeOpacity=".55" strokeWidth="5" transform="translate(1 3)" filter="url(#dk-desenfoque-suave)" />
            <path d={VISOR} fill="none" stroke="#1b2f72" strokeOpacity=".45" strokeWidth="4" transform="translate(-1 -2)" filter="url(#dk-desenfoque-suave)" />
            <path d={VISOR} fill="url(#dk-visor)" filter="url(#dk-hundido)" />
            <g clipPath="url(#dk-recorte-visor)">
              <ellipse cx="200" cy="168" rx="46" ry="16" fill="#ffffff" opacity=".55" filter="url(#dk-desenfoque-suave)" transform="rotate(-24 200 168)" />
            </g>

            {/* Mejillas */}
            <ellipse className="dikeo-mejilla" cx="100" cy="180" rx="12" ry="6.5" fill="#ff8a80" filter="url(#dk-desenfoque-suave)" />
            <ellipse className="dikeo-mejilla" cx="218" cy="152" rx="10" ry="6" fill="#ff8a80" filter="url(#dk-desenfoque-suave)" />

            {/* Piquito */}
            <path d="M146 193 L188 180 L168 212 Z" fill="#0e1b52" opacity=".3" transform="translate(2 6)" filter="url(#dk-desenfoque-suave)" />
            <path d="M146 193 L188 180 L168 212 Z" fill="url(#dk-naranja)" stroke="url(#dk-naranja)" strokeWidth="7" strokeLinejoin="round" filter="url(#dk-volumen-chico)" />
            <ellipse cx="160" cy="191" rx="10" ry="3.5" fill="#ffffff" opacity=".35" transform="rotate(-16 160 191)" filter="url(#dk-desenfoque-suave)" />

            {/* Ojos: el grupo de fuera mira; adentro cambian con la expresión */}
            {OJOS.map((o, i) => (
              <g key={i} ref={ojos[i]} className={cx('dikeo-mira', `ojo-${i ? 'der' : 'izq'}`)}>
                <g className={cx('dikeo-parpado', parpadeo && 'cerrado')} style={{ transformOrigin: `${o.cx}px ${o.cy}px` }}>
                  <g className="dikeo-ojo-abierto">
                    <ellipse cx={o.cx} cy={o.cy} rx={o.rx} ry={o.ry} fill="url(#dk-ojo)" />
                    <ellipse cx={o.cx - o.rx * 0.05} cy={o.cy + o.ry * 0.66} rx={o.rx * 0.45} ry={o.ry * 0.1} fill="#8b9ad0" opacity=".2" />
                    <circle cx={o.cx + o.rx * 0.36} cy={o.cy - o.ry * 0.5} r={o.rx * 0.27} fill="#ffffff" />
                    <circle cx={o.cx - o.rx * 0.38} cy={o.cy + o.ry * 0.22} r={o.rx * 0.09} fill="#ffffff" opacity=".6" />
                  </g>
                </g>
                {/* Ojitos felices "^ ^" */}
                <path className="dikeo-ojo-feliz" d={`M${o.cx - o.rx + 1} ${o.cy + 4} Q${o.cx} ${o.cy - o.ry - 2} ${o.cx + o.rx - 1} ${o.cy + 4}`} fill="none" stroke="#120e0c" strokeWidth="6.5" strokeLinecap="round" />
              </g>
            ))}

            {/* Gotita de nervios */}
            <path className="dikeo-gota" d="M246 92 C246 92 238 104 238 110 C238 115 242 118 246 118 C250 118 254 115 254 110 C254 104 246 92 246 92 Z" fill="#9fd8ff" stroke="#5aa9e6" strokeWidth="1.5" />

            {/* Bracitos de plastilina con su sombra sobre el cuerpo */}
            <g className="dikeo-brazo izq" style={{ transformOrigin: '103px 215px' }}>
              <ellipse cx="107" cy="224" rx="34" ry="24" transform="rotate(-20 107 224)" fill="#0e1b52" opacity=".38" filter="url(#dk-desenfoque-suave)" />
              <ellipse cx="103" cy="215" rx="34" ry="24" transform="rotate(-20 103 215)" fill="url(#dk-brazo)" filter="url(#dk-volumen-chico)" />
            </g>
            <g className="dikeo-brazo der" style={{ transformOrigin: '221px 213px' }}>
              <ellipse cx="225" cy="222" rx="25" ry="31" transform="rotate(10 225 222)" fill="#0e1b52" opacity=".38" filter="url(#dk-desenfoque-suave)" />
              <ellipse cx="221" cy="213" rx="25" ry="31" transform="rotate(10 221 213)" fill="url(#dk-brazo)" filter="url(#dk-volumen-chico)" />
            </g>
          </g>

          {/* Destellos cuando está feliz */}
          {[
            [44, 70, 1],
            [262, 60, 0.8],
            [276, 132, 0.6],
          ].map(([x, y, s], i) => (
            <path
              key={i}
              className="dikeo-destello"
              style={{ animationDelay: `${i * 0.12}s`, transformOrigin: `${x}px ${y}px` }}
              d={`M${x} ${y - 10 * s} Q${x + 2 * s} ${y - 2 * s} ${x + 10 * s} ${y} Q${x + 2 * s} ${y + 2 * s} ${x} ${y + 10 * s} Q${x - 2 * s} ${y + 2 * s} ${x - 10 * s} ${y} Q${x - 2 * s} ${y - 2 * s} ${x} ${y - 10 * s} Z`}
              fill="#ffffff"
            />
          ))}
        </svg>
      </button>
    </div>
  )
}

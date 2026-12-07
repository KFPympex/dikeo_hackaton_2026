import { useCallback, useEffect, useRef, useState } from 'react'
import { cx } from '@/components/ui'

// Ojos: centro en reposo dentro del dibujo (viewBox 300×300) y cuánto pueden moverse
const OJOS = [
  { cx: 124, cy: 152, rx: 17, ry: 21, max: 10 },
  { cx: 200, cy: 126, rx: 15, ry: 19, max: 9 },
]
const ANTENA = { x: 106, y: 50 }
const CUERPO =
  'M42 172 C42 96 94 42 160 42 C226 42 258 96 258 176 L258 268 Q258 290 236 290 L202 290 Q186 290 184 276 Q182 262 167 262 Q152 262 150 276 Q148 290 132 290 L64 290 Q42 290 42 268 Z'
const VISOR = 'M82 130 C80 92 114 70 160 70 C206 70 238 92 238 126 C238 158 214 172 176 180 C132 190 84 172 82 130 Z'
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
            {/* Cuerpo: azul rey con volumen (luz arriba a la izquierda, sombra abajo a la derecha) */}
            <radialGradient id="dk-cuerpo" cx=".32" cy=".22" r="1">
              <stop offset="0" stopColor="#5a80d6" />
              <stop offset=".45" stopColor="#3d61b9" />
              <stop offset="1" stopColor="#2a4690" />
            </radialGradient>
            <linearGradient id="dk-sombra" x1=".2" y1=".1" x2=".9" y2="1">
              <stop offset=".45" stopColor="#14204a" stopOpacity="0" />
              <stop offset="1" stopColor="#14204a" stopOpacity=".38" />
            </linearGradient>
            <radialGradient id="dk-brillo" cx=".5" cy=".5" r=".5">
              <stop offset="0" stopColor="#ffffff" stopOpacity=".5" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="dk-brazo" cx=".35" cy=".28" r=".85">
              <stop offset="0" stopColor="#6188db" />
              <stop offset=".6" stopColor="#4166bd" />
              <stop offset="1" stopColor="#2f4f9f" />
            </radialGradient>
            <linearGradient id="dk-visor" x1=".1" y1="0" x2=".3" y2="1">
              <stop offset="0" stopColor="#fbfcfe" />
              <stop offset=".65" stopColor="#edf0f6" />
              <stop offset="1" stopColor="#d5dbe7" />
            </linearGradient>
            <radialGradient id="dk-ojo" cx=".38" cy=".3" r=".75">
              <stop offset="0" stopColor="#3a2e29" />
              <stop offset="1" stopColor="#0c0908" />
            </radialGradient>
            <radialGradient id="dk-naranja" cx=".32" cy=".28" r=".85">
              <stop offset="0" stopColor="#f39a58" />
              <stop offset=".55" stopColor="#d9732f" />
              <stop offset="1" stopColor="#b5541f" />
            </radialGradient>
            <linearGradient id="dk-mochila" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#e8834a" />
              <stop offset="1" stopColor="#b9561f" />
            </linearGradient>
            <filter id="dk-desenfoque" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
            <filter id="dk-desenfoque-suave" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
            <clipPath id="dk-recorte-cuerpo">
              <path d={CUERPO} />
            </clipPath>
            <clipPath id="dk-recorte-visor">
              <path d={VISOR} />
            </clipPath>
          </defs>

          {/* Sombra en el piso */}
          <ellipse cx="152" cy="293" rx="104" ry="8" fill="#1d2b5e" opacity=".22" filter="url(#dk-desenfoque-suave)" />

          <g className="dikeo-respira" style={{ transformOrigin: '150px 290px' }}>
            {/* Mochila */}
            <rect x="18" y="148" width="42" height="102" rx="17" fill="url(#dk-mochila)" />
            <rect x="24" y="158" width="11" height="74" rx="5.5" fill="#ffffff" opacity=".18" />
            <rect x="22" y="196" width="34" height="22" rx="8" fill="#c4612a" />
            <rect x="34" y="201" width="10" height="7" rx="2" fill="#f5b787" />

            {/* Antena (se inclina hacia el cursor) */}
            <g ref={antena} className="dikeo-antena" style={{ transformOrigin: '106px 50px' }}>
              <path d="M106 52 L97 31" stroke="#b9561f" strokeWidth="9" strokeLinecap="round" />
              <path d="M105 50 L97 33" stroke="#e08548" strokeWidth="4" strokeLinecap="round" />
              <g className="dikeo-bolita">
                <circle cx="93" cy="22" r="21" fill="url(#dk-naranja)" />
                <ellipse cx="85" cy="14" rx="8" ry="5" fill="#ffffff" opacity=".45" transform="rotate(-30 85 14)" />
                <circle cx="101" cy="31" r="3" fill="#ffffff" opacity=".18" />
              </g>
            </g>

            {/* Cuerpo de gomita con patitas, con volumen */}
            <path d={CUERPO} fill="url(#dk-cuerpo)" />
            <g clipPath="url(#dk-recorte-cuerpo)">
              <path d={CUERPO} fill="url(#dk-sombra)" />
              <ellipse cx="108" cy="92" rx="54" ry="34" fill="url(#dk-brillo)" opacity=".65" />
              <ellipse cx="250" cy="178" rx="9" ry="62" fill="#ffffff" opacity=".1" filter="url(#dk-desenfoque-suave)" />
              {/* Sombra bajo el visor y entre las patitas */}
              <ellipse cx="166" cy="196" rx="84" ry="14" fill="#14204a" opacity=".22" filter="url(#dk-desenfoque)" />
              <ellipse cx="167" cy="270" rx="22" ry="12" fill="#14204a" opacity=".35" filter="url(#dk-desenfoque)" />
            </g>

            {/* Correas de la mochila */}
            <path d="M54 164 Q86 154 106 194" fill="none" stroke="#b9561f" strokeWidth="9" strokeLinecap="round" />
            <path d="M54 163 Q86 153 105 191" fill="none" stroke="#e5803f" strokeWidth="5" strokeLinecap="round" />
            <path d="M54 238 Q74 247 94 237" fill="none" stroke="#b9561f" strokeWidth="8" strokeLinecap="round" />

            {/* Visor con profundidad */}
            <path d={VISOR} fill="url(#dk-visor)" />
            <g clipPath="url(#dk-recorte-visor)">
              <path d={VISOR} fill="none" stroke="#3a4a7a" strokeOpacity=".22" strokeWidth="12" filter="url(#dk-desenfoque-suave)" transform="translate(0 3)" />
              <ellipse cx="128" cy="88" rx="34" ry="9" fill="#ffffff" opacity=".9" transform="rotate(-12 128 88)" filter="url(#dk-desenfoque-suave)" />
            </g>

            {/* Mejillas */}
            <ellipse className="dikeo-mejilla" cx="104" cy="176" rx="12" ry="6.5" fill="#ff8f86" filter="url(#dk-desenfoque-suave)" />
            <ellipse className="dikeo-mejilla" cx="222" cy="152" rx="11" ry="6.5" fill="#ff8f86" filter="url(#dk-desenfoque-suave)" />

            {/* Piquito */}
            <path d="M150 192 L194 180 L173 222 Z" fill="url(#dk-naranja)" stroke="#b5541f" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M158 193 L182 187 L171 206 Z" fill="#ffffff" opacity=".18" />

            {/* Ojos: el grupo de fuera mira; adentro cambian con la expresión */}
            {OJOS.map((o, i) => (
              <g key={i} ref={ojos[i]} className={cx('dikeo-mira', `ojo-${i ? 'der' : 'izq'}`)}>
                <g className={cx('dikeo-parpado', parpadeo && 'cerrado')} style={{ transformOrigin: `${o.cx}px ${o.cy}px` }}>
                  <g className="dikeo-ojo-abierto">
                    <ellipse cx={o.cx} cy={o.cy} rx={o.rx} ry={o.ry} fill="url(#dk-ojo)" />
                    <ellipse cx={o.cx - 5} cy={o.cy - 8} rx="5" ry="3.8" fill="#ffffff" transform={`rotate(-25 ${o.cx - 5} ${o.cy - 8})`} />
                    <circle cx={o.cx + 5} cy={o.cy + 8} r="2" fill="#ffffff" opacity=".55" />
                  </g>
                </g>
                {/* Ojitos felices "^ ^" */}
                <path className="dikeo-ojo-feliz" d={`M${o.cx - o.rx} ${o.cy + 5} Q${o.cx} ${o.cy - o.ry} ${o.cx + o.rx} ${o.cy + 5}`} fill="none" stroke="#15110f" strokeWidth="5.5" strokeLinecap="round" />
              </g>
            ))}

            {/* Gotita de nervios */}
            <path className="dikeo-gota" d="M246 92 C246 92 238 104 238 110 C238 115 242 118 246 118 C250 118 254 115 254 110 C254 104 246 92 246 92 Z" fill="#9fd8ff" stroke="#5aa9e6" strokeWidth="1.5" />

            {/* Bracitos con su sombrita sobre el cuerpo */}
            <g className="dikeo-brazo izq" style={{ transformOrigin: '103px 215px' }}>
              <ellipse cx="107" cy="222" rx="32" ry="22" transform="rotate(-20 107 222)" fill="#14204a" opacity=".25" filter="url(#dk-desenfoque-suave)" />
              <ellipse cx="103" cy="215" rx="32" ry="23" transform="rotate(-20 103 215)" fill="url(#dk-brazo)" />
              <ellipse cx="93" cy="205" rx="13" ry="6.5" fill="#ffffff" opacity=".25" transform="rotate(-30 93 205)" />
            </g>
            <g className="dikeo-brazo der" style={{ transformOrigin: '221px 213px' }}>
              <ellipse cx="225" cy="220" rx="25" ry="28" transform="rotate(10 225 220)" fill="#14204a" opacity=".25" filter="url(#dk-desenfoque-suave)" />
              <ellipse cx="221" cy="213" rx="25" ry="29" transform="rotate(10 221 213)" fill="url(#dk-brazo)" />
              <ellipse cx="213" cy="199" rx="9.5" ry="7" fill="#ffffff" opacity=".25" />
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

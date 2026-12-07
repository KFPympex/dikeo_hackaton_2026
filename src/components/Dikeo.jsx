import { useId } from 'react'

const cx = (...c) => c.filter(Boolean).join(' ')

/*
 * DIKEO dibujado a partir de su ilustración oficial (viewBox 300×300).
 * Acabado de plastilina: luz arriba a la izquierda, sombra interior abajo a la derecha,
 * oclusión en los pliegues y visor hundido en la cara.
 */

// De pie: gomita con cúpula ancha, costados apenas abombados y dos patitas redondas
const CUERPO =
  'M74 292 C54 292 42 280 40 258 C36 226 34 194 36 160 C40 92 88 40 148 40 C210 40 254 90 256 156 C258 196 256 234 250 262 C246 282 234 292 216 292 C198 292 186 290 181 279 C176 268 168 262 158 262 C148 262 141 268 136 279 C131 290 118 292 100 292 Z'
// Visor grande, más bajo del lado izquierdo; su punta inferior sostiene el piquito
const VISOR =
  'M80 142 C78 100 108 78 152 77 C198 76 230 94 231 126 C232 154 220 170 202 180 C186 189 168 193 148 193 C122 193 98 187 87 172 C82 164 80 154 80 142 Z'
const OJOS = [
  { cx: 117, cy: 157, rx: 19, ry: 23 },
  { cx: 195, cy: 125, rx: 16.5, ry: 20.5 },
]
const PICO = 'M146 193 L188 180 L168 212 Z'

// Acostado boca abajo (pose "duerme")
const CUERPO_ACOSTADO = 'M34 289 C18 289 14 270 18 248 C26 188 78 128 152 122 C220 118 272 162 284 222 C290 250 290 272 280 282 C274 289 264 289 254 289 Z'
const VISOR_ACOSTADO = 'M52 238 C50 198 84 172 128 172 C172 172 204 194 204 232 C204 264 182 288 128 288 C74 288 54 268 52 238 Z'

/** Volumen de plastilina: sombra interior abajo-derecha y luz interior arriba-izquierda. */
function FiltroVolumen({ id, blur, dx, dy, sombra = 0.5, luz = 0.28 }) {
  return (
    <filter id={id} x="-25%" y="-25%" width="150%" height="150%">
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
  )
}

/** Degradados, filtros y recortes con ids únicos (puede haber varios DIKEO en pantalla). */
function Definiciones({ id, cuerpo, visor }) {
  const u = (n) => `${n}-${id}`
  return (
    <defs>
      <radialGradient id={u('cuerpo')} cx=".32" cy=".24" r=".92">
        <stop offset="0" stopColor="#6283d8" />
        <stop offset=".5" stopColor="#4162ba" />
        <stop offset="1" stopColor="#2b4694" />
      </radialGradient>
      <linearGradient id={u('base')} x1="0" y1="0" x2="0" y2="1">
        <stop offset=".72" stopColor="#0e1b52" stopOpacity="0" />
        <stop offset="1" stopColor="#0e1b52" stopOpacity=".28" />
      </linearGradient>
      <radialGradient id={u('luz')} cx=".5" cy=".5" r=".5">
        <stop offset="0" stopColor="#ffffff" stopOpacity=".42" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={u('brazo')} cx=".36" cy=".3" r=".8">
        <stop offset="0" stopColor="#6a8ade" />
        <stop offset=".55" stopColor="#4566bd" />
        <stop offset="1" stopColor="#2f4c9a" />
      </radialGradient>
      <linearGradient id={u('visor')} x1="0" y1="0" x2=".15" y2="1">
        <stop offset="0" stopColor="#e9edf5" />
        <stop offset=".35" stopColor="#f7f8fb" />
        <stop offset=".8" stopColor="#eef1f7" />
        <stop offset="1" stopColor="#e2e7f0" />
      </linearGradient>
      <radialGradient id={u('ojo')} cx=".4" cy=".3" r=".8">
        <stop offset="0" stopColor="#2f2622" />
        <stop offset="1" stopColor="#090605" />
      </radialGradient>
      <linearGradient id={u('naranja')} x1=".1" y1="0" x2=".7" y2="1">
        <stop offset="0" stopColor="#f0965a" />
        <stop offset=".55" stopColor="#d76f2e" />
        <stop offset="1" stopColor="#b5541c" />
      </linearGradient>
      <radialGradient id={u('bolita')} cx=".34" cy=".3" r=".78">
        <stop offset="0" stopColor="#f7a56c" />
        <stop offset=".55" stopColor="#d9702f" />
        <stop offset="1" stopColor="#ad4f1a" />
      </radialGradient>
      <linearGradient id={u('palito')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#e2834a" />
        <stop offset="1" stopColor="#b2531c" />
      </linearGradient>
      <linearGradient id={u('mochila')} x1="0" y1="0" x2="1" y2=".6">
        <stop offset="0" stopColor="#ec8a4d" />
        <stop offset=".6" stopColor="#d06a2b" />
        <stop offset="1" stopColor="#a94e19" />
      </linearGradient>
      <clipPath id={u('recorte-cuerpo')}>
        <path d={cuerpo} />
      </clipPath>
      <clipPath id={u('recorte-visor')}>
        <path d={visor} />
      </clipPath>
      <FiltroVolumen id={u('volumen')} blur={9} dx={9} dy={11} />
      <FiltroVolumen id={u('volumen-chico')} blur={4} dx={6} dy={7} sombra={0.5} luz={0.22} />
      <filter id={u('hundido')} x="-10%" y="-10%" width="120%" height="120%">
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
      <filter id={u('difuso')} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
      <filter id={u('suave')} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
    </defs>
  )
}

/** Cuerpo con volumen: color base, sombra interior, luz de cúpula y oclusiones. */
function Cuerpo({ r, d, luz, oclusiones }) {
  return (
    <>
      <path d={d} fill={r('cuerpo')} filter={r('volumen')} />
      <g clipPath={r('recorte-cuerpo')}>
        <path d={d} fill={r('base')} />
        <ellipse cx={luz[0]} cy={luz[1]} rx={luz[2]} ry={luz[3]} fill={r('luz')} transform={`rotate(-18 ${luz[0]} ${luz[1]})`} />
        {oclusiones.map(([x, y, rx, ry, o], i) => (
          <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#0e1b52" opacity={o} filter={r('difuso')} />
        ))}
      </g>
    </>
  )
}

/** Visor hundido en la cara: borde iluminado debajo, sombra interior arriba. */
function Visor({ d, r }) {
  return (
    <>
      <path d={d} fill="none" stroke="#7d9be3" strokeOpacity=".55" strokeWidth="5" transform="translate(1 3)" filter={r('suave')} />
      <path d={d} fill="none" stroke="#1b2f72" strokeOpacity=".45" strokeWidth="4" transform="translate(-1 -2)" filter={r('suave')} />
      <path d={d} fill={r('visor')} filter={r('hundido')} />
      <g clipPath={r('recorte-visor')}>
        <ellipse cx="200" cy="168" rx="46" ry="16" fill="#ffffff" opacity=".55" filter={r('suave')} transform="rotate(-24 200 168)" />
      </g>
    </>
  )
}

/** Antena: palito con degradado y bolita de plastilina. */
function Antena({ r, x, y, base }) {
  return (
    <g>
      <path d={`M${base[0]} ${base[1]} L${x + 4} ${y + 14}`} stroke={r('palito')} strokeWidth="9" strokeLinecap="round" />
      <ellipse cx={base[0]} cy={base[1] + 2} rx="9" ry="4" fill="#0e1b52" opacity=".25" filter={r('suave')} />
      <g className="dk-bolita">
        <circle cx={x} cy={y} r="20" fill={r('bolita')} filter={r('volumen-chico')} />
        <ellipse cx={x - 7} cy={y - 8} rx="7" ry="4.5" fill="#ffffff" opacity=".4" transform={`rotate(-30 ${x - 7} ${y - 8})`} filter={r('suave')} />
      </g>
    </g>
  )
}

/** Ojo negro brillante (un brillo grande arriba a la derecha y reflejo del visor abajo), o feliz "^". */
function Ojo({ o, r, feliz, mira = [0, 0], escala = 1 }) {
  if (feliz) {
    return (
      <path
        d={`M${o.cx - o.rx + 1} ${o.cy + 4} Q${o.cx} ${o.cy - o.ry - 2} ${o.cx + o.rx - 1} ${o.cy + 4}`}
        fill="none"
        stroke="#120e0c"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
    )
  }
  const x = o.cx + mira[0]
  const y = o.cy + mira[1]
  const rx = o.rx * escala
  const ry = o.ry * escala
  return (
    <g className="dk-ojo">
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={r('ojo')} />
      <ellipse cx={x - rx * 0.05} cy={y + ry * 0.66} rx={rx * 0.45} ry={ry * 0.1} fill="#8b9ad0" opacity=".2" />
      <circle cx={x + rx * 0.36} cy={y - ry * 0.5} r={rx * 0.27} fill="#ffffff" />
      <circle cx={x - rx * 0.38} cy={y + ry * 0.22} r={rx * 0.09} fill="#ffffff" opacity=".6" />
    </g>
  )
}

/** Bracito de plastilina: sombra que proyecta sobre el cuerpo y volumen propio. */
function Brazo({ r, cx: x, cy: y, rx, ry, giro = 0 }) {
  return (
    <g>
      <ellipse cx={x + 4} cy={y + 9} rx={rx} ry={ry} transform={`rotate(${giro} ${x + 4} ${y + 9})`} fill="#0e1b52" opacity=".38" filter={r('suave')} />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${giro} ${x} ${y})`} fill={r('brazo')} filter={r('volumen-chico')} />
    </g>
  )
}

/** Cara: visor, piquito y ojos. `dx` y `giro` la orientan hacia un lado. */
function Cara({ r, dx = 0, giro = 0, feliz, mira, escala }) {
  return (
    <g transform={`translate(${dx} 0) rotate(${giro} 155 136)`}>
      <Visor d={VISOR} r={r} />
      {feliz && (
        <>
          <ellipse cx="100" cy="180" rx="12" ry="6.5" fill="#ff8a80" opacity=".55" filter={r('suave')} />
          <ellipse cx="218" cy="152" rx="10" ry="6" fill="#ff8a80" opacity=".55" filter={r('suave')} />
        </>
      )}
      {OJOS.map((o, i) => (
        <Ojo key={i} o={o} r={r} feliz={feliz} mira={mira} escala={escala} />
      ))}
      {/* Piquito con sombra propia y esquinas suaves */}
      <path d={PICO} fill="#0e1b52" opacity=".3" transform="translate(2 6)" filter={r('suave')} />
      <path d={PICO} fill={r('naranja')} stroke={r('naranja')} strokeWidth="7" strokeLinejoin="round" filter={r('volumen-chico')} />
      <ellipse cx="160" cy="191" rx="10" ry="3.5" fill="#ffffff" opacity=".35" transform="rotate(-16 160 191)" filter={r('suave')} />
    </g>
  )
}

/** Mochila a la espalda (lado izquierdo): costado visible con tapa y bolsillo. */
function Mochila({ r }) {
  return (
    <g>
      <rect x="8" y="146" width="46" height="112" rx="20" fill={r('mochila')} filter={r('volumen-chico')} />
      <path d="M12 178 Q30 172 52 176" fill="none" stroke="#9c4716" strokeOpacity=".45" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="14" y="200" width="28" height="40" rx="11" fill="#c25f24" opacity=".85" />
      <rect x="17" y="203" width="9" height="30" rx="4.5" fill="#ffffff" opacity=".15" />
    </g>
  )
}

/** Correas tubulares que cruzan por delante. */
function Correas({ r }) {
  return (
    <>
      <path d="M38 175 C60 165 80 172 93 193" fill="none" stroke="#0e1b52" strokeOpacity=".32" strokeWidth="12" strokeLinecap="round" transform="translate(2 5)" filter={r('suave')} />
      <path d="M38 175 C60 165 80 172 93 193" fill="none" stroke="#a94e19" strokeWidth="12" strokeLinecap="round" />
      <path d="M38 174 C60 164 80 171 92 192" fill="none" stroke="#d87332" strokeWidth="8" strokeLinecap="round" />
      <path d="M40 172 C60 162 79 169 90 187" fill="none" stroke="#f3a06a" strokeWidth="2.5" strokeLinecap="round" opacity=".8" />
      <path d="M42 236 Q57 244 72 238" fill="none" stroke="#a94e19" strokeWidth="11" strokeLinecap="round" />
      <path d="M42 235 Q57 243 72 237" fill="none" stroke="#d87332" strokeWidth="7" strokeLinecap="round" />
    </>
  )
}

// Oclusiones del cuerpo de pie: bajo el visor, entre las patitas y en la base
const OCLUSIONES_DE_PIE = [
  [154, 206, 74, 10, 0.32],
  [158, 270, 18, 14, 0.45],
  [252, 200, 16, 90, 0.25],
]

/** DIKEO de pie: principal (de frente), saluda (girado, feliz, mano arriba) y curioso (cabeza ladeada). */
function DePie({ pose, r }) {
  const saluda = pose === 'saluda'
  const curioso = pose === 'curioso'
  const giro = saluda ? -3 : curioso ? 5 : 0
  return (
    <>
      <ellipse cx="148" cy="294" rx="112" ry="7" fill="#1d2b5e" opacity=".2" filter={r('suave')} />
      <ellipse cx="88" cy="292" rx="40" ry="4" fill="#0e1b52" opacity=".28" filter={r('suave')} />
      <ellipse cx="216" cy="292" rx="34" ry="4" fill="#0e1b52" opacity=".28" filter={r('suave')} />
      <g transform={`rotate(${giro} 150 292)`}>
        <g className="dk-respira">
          <Mochila r={r} />
          <Antena r={r} x={saluda ? 104 : curioso ? 92 : 88} y={22} base={saluda ? [112, 56] : [101, 55]} />
          <Cuerpo r={r} d={CUERPO} luz={[106, 84, 62, 38]} oclusiones={OCLUSIONES_DE_PIE} />
          <Correas r={r} />
          {curioso && (
            <>
              <path d="M236 146 Q256 168 249 206" fill="none" stroke="#a94e19" strokeWidth="12" strokeLinecap="round" />
              <path d="M236 146 Q255 168 248 205" fill="none" stroke="#d87332" strokeWidth="8" strokeLinecap="round" />
            </>
          )}
          <Cara r={r} dx={saluda ? 8 : curioso ? -8 : 0} giro={curioso ? -6 : 0} feliz={saluda} mira={curioso ? [-5, -3] : [0, 0]} escala={curioso ? 1.08 : 1} />

          {curioso ? (
            <>
              {/* Bracitos abajo, a los lados */}
              <Brazo r={r} cx={70} cy={230} rx={21} ry={30} giro={16} />
              <Brazo r={r} cx={240} cy={222} rx={20} ry={29} giro={-12} />
            </>
          ) : (
            <>
              <Brazo r={r} cx={96} cy={226} rx={35} ry={25} giro={-22} />
              {saluda ? (
                <g className="dk-saludo" style={{ transformOrigin: '232px 182px' }}>
                  <Brazo r={r} cx={252} cy={140} rx={21} ry={33} giro={24} />
                </g>
              ) : (
                <Brazo r={r} cx={216} cy={208} rx={25} ry={32} giro={10} />
              )}
            </>
          )}
        </g>
      </g>
    </>
  )
}

/** DIKEO acostado boca abajo, dormido. */
function Dormido({ r }) {
  return (
    <>
      <ellipse cx="154" cy="291" rx="140" ry="7" fill="#1d2b5e" opacity=".22" filter={r('suave')} />
      <g className="dk-respira-lenta">
        <Antena r={r} x={166} y={90} base={[176, 126]} />
        <Cuerpo r={r} d={CUERPO_ACOSTADO} luz={[118, 152, 66, 26]} oclusiones={[[130, 286, 110, 8, 0.35]]} />
        {/* Mochila sobre la espalda */}
        <g transform="rotate(32 232 172)">
          <rect x="203" y="140" width="56" height="68" rx="20" fill="#0e1b52" opacity=".3" filter={r('suave')} transform="translate(-4 6)" />
          <rect x="203" y="140" width="56" height="68" rx="20" fill={r('mochila')} filter={r('volumen-chico')} />
          <path d="M207 160 Q230 154 255 160" fill="none" stroke="#9c4716" strokeOpacity=".45" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="212" y="176" width="36" height="24" rx="9" fill="#c25f24" opacity=".85" />
        </g>
        <Visor d={VISOR_ACOSTADO} r={r} />
        {/* Ojos cerrados y mejillas */}
        {[
          [90, 224],
          [162, 224],
        ].map(([x, y]) => (
          <path key={x} d={`M${x - 15} ${y - 4} Q${x} ${y + 9} ${x + 15} ${y - 4}`} fill="none" stroke="#120e0c" strokeWidth="5.5" strokeLinecap="round" />
        ))}
        <ellipse cx="74" cy="248" rx="10" ry="5" fill="#ff8a80" opacity=".45" filter={r('suave')} />
        <ellipse cx="180" cy="248" rx="10" ry="5" fill="#ff8a80" opacity=".45" filter={r('suave')} />
        {/* Bracitos en el piso */}
        <Brazo r={r} cx={42} cy={266} rx={31} ry={22} giro={-8} />
        <Brazo r={r} cx={226} cy={268} rx={37} ry={22} giro={6} />
      </g>
      {[
        [212, 70, 18],
        [234, 46, 24],
        [262, 18, 30],
      ].map(([x, y, s], i) => (
        <text
          key={i}
          className="dk-zeta"
          style={{ animationDelay: `${i * 0.6}s` }}
          x={x}
          y={y}
          fontSize={s}
          fontWeight="800"
          fontFamily="Fredoka, Nunito, sans-serif"
          fill="#354f98"
          stroke="#ffffff"
          strokeWidth="2"
          paintOrder="stroke"
        >
          z
        </text>
      ))}
    </>
  )
}

/**
 * DIKEO dibujado en SVG (nítido a cualquier tamaño y animado).
 * Poses: principal · saluda · curioso · duerme.
 * `animado` activa parpadeo, respiración y saludo (respeta "reducir movimiento").
 */
export default function Dikeo({ pose = 'principal', className, alt = '', animado = true }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const r = (n) => `url(#${n}-${id})`
  const dormido = pose === 'duerme'
  return (
    <svg
      viewBox="0 0 300 300"
      className={cx('dk', animado && 'dk-vivo', className)}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      overflow="visible"
    >
      <Definiciones id={id} cuerpo={dormido ? CUERPO_ACOSTADO : CUERPO} visor={dormido ? VISOR_ACOSTADO : VISOR} />
      {dormido ? <Dormido r={r} /> : <DePie pose={pose} r={r} />}
    </svg>
  )
}

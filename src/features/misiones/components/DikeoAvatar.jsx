/**
 * Colores de la mascota según la ilustración oficial: cuerpo azul,
 * antena / pico / mochila naranjas y cara gris-blanca.
 * Si el equipo prefiere el cuerpo naranja y la mochila azul, solo
 * intercambien `cuerpo` y `mochila` aquí (lo usan el 2D y el 3D).
 */
// oxlint-disable-next-line react/only-export-components
export const COLORES_DIKEO = {
  cuerpo: '#3a5cb4', // azul rey de la ilustración oficial
  mochila: '#cf6b31',
  acento: '#d06a2c',
  cara: '#eef1f6',
}

/** DIKEO en 2D (SVG). Lo usan la vista accesible, la carga y los mensajes. */
export default function DikeoAvatar({ className = 'size-12', feliz = false, titulo = 'DIKEO' }) {
  const c = COLORES_DIKEO
  return (
    <svg viewBox="0 0 120 130" className={className} role="img" aria-label={titulo}>
      {/* Antena */}
      <line x1="60" y1="22" x2="60" y2="8" stroke={c.acento} strokeWidth="4" strokeLinecap="round" />
      <circle cx="60" cy="9" r="8" fill={c.acento} />
      {/* Mochila */}
      <rect x="10" y="52" width="22" height="40" rx="9" fill={c.mochila} />
      {/* Cuerpo */}
      <path d="M22 70 C22 38 38 20 60 20 C82 20 98 38 98 70 L98 108 C98 116 92 120 84 120 L36 120 C28 120 22 116 22 108 Z" fill={c.cuerpo} />
      {/* Pies */}
      <ellipse cx="44" cy="120" rx="13" ry="7" fill={c.cuerpo} />
      <ellipse cx="76" cy="120" rx="13" ry="7" fill={c.cuerpo} />
      {/* Brazos */}
      <ellipse cx="24" cy="86" rx="7" ry="13" fill={c.cuerpo} transform="rotate(18 24 86)" />
      <ellipse cx="96" cy="86" rx="7" ry="13" fill={c.cuerpo} transform="rotate(-18 96 86)" />
      {/* Cara */}
      <ellipse cx="60" cy="60" rx="30" ry="23" fill={c.cara} />
      {feliz ? (
        <g fill="none" stroke="#141414" strokeWidth="4.5" strokeLinecap="round">
          <path d="M42 62 Q49 53 56 62" />
          <path d="M64 62 Q71 53 78 62" />
        </g>
      ) : (
        <g>
          <ellipse cx="49" cy="60" rx="6.5" ry="9" fill="#141414" />
          <ellipse cx="71" cy="60" rx="6.5" ry="9" fill="#141414" />
          <circle cx="51" cy="56" r="2" fill="#fff" />
          <circle cx="73" cy="56" r="2" fill="#fff" />
        </g>
      )}
      {/* Pico */}
      <path d="M53 84 L67 84 L60 94 Z" fill={c.acento} />
    </svg>
  )
}

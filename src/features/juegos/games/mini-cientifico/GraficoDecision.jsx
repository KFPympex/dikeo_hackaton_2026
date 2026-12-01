/**
 * Gráficos RPG detallados y coloridos para cada casilla de decisión.
 * Cada opción muestra una mini-ilustración representativa sobre la plataforma del camino,
 * en lugar de un icono genérico plano.
 */
export function GraficoDecision({ id }) {
  switch (id) {
    // 1. PATIO
    case 'reto':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Azotea con barandal y celular grabando */}
          <rect x="8" y="34" width="64" height="24" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="2.5" />
          <line x1="8" y1="24" x2="72" y2="24" stroke="#94a3b8" strokeWidth="3" />
          {[14, 28, 42, 56, 66].map((x) => (
            <line key={x} x1={x} y1="24" x2={x} y2="34" stroke="#94a3b8" strokeWidth="2.5" />
          ))}
          {/* Celular grabando */}
          <rect x="44" y="10" width="18" height="28" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="53" cy="21" r="4" fill="#ef4444" />
          {/* Triángulo peligro */}
          <polygon points="24,10 13,30 35,30" fill="#facc15" stroke="#713f12" strokeWidth="2" />
          <rect x="22.8" y="16" width="2.5" height="8" fill="#713f12" />
          <circle cx="24" cy="27" r="1.5" fill="#713f12" />
        </svg>
      )
    case 'salir':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Puerta del salón abierta con luz cálida */}
          <rect x="14" y="12" width="52" height="46" rx="4" fill="#e2e8f0" stroke="#334155" strokeWidth="2.5" />
          <polygon points="10,14 40,2 70,14" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
          <rect x="30" y="24" width="22" height="34" rx="2" fill="#fef08a" stroke="#854d0e" strokeWidth="2" />
          <polygon points="30,24 44,27 44,55 30,58" fill="#92400e" />
          <circle cx="41" cy="41" r="2" fill="#fde047" />
        </svg>
      )
    case 'burla':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Máscara burlona + sombra */}
          <circle cx="40" cy="32" r="22" fill="#fda4af" stroke="#881337" strokeWidth="2.5" />
          <path d="M 27 25 Q 32 20 37 25" fill="none" stroke="#881337" strokeWidth="3" strokeLinecap="round" />
          <path d="M 43 25 Q 48 20 53 25" fill="none" stroke="#881337" strokeWidth="3" strokeLinecap="round" />
          <path d="M 27 36 Q 40 50 53 36 Z" fill="#881337" />
        </svg>
      )
    case 'presionar':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Megáfono lanzando ondas rojas */}
          <polygon points="14,28 46,14 46,48 14,36" fill="#f97316" stroke="#7c2d12" strokeWidth="2.5" />
          <rect x="18" y="36" width="8" height="14" rx="2" fill="#7c2d12" />
          <path d="M 52 22 Q 60 31 52 40" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
          <path d="M 59 16 Q 70 31 59 46" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )

    // 2. CELULAR
    case 'ubicacion':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Mapa con pin rojo grande y ondas */}
          <rect x="12" y="26" width="56" height="30" rx="4" fill="#bae6fd" stroke="#0369a1" strokeWidth="2.5" />
          <line x1="12" y1="42" x2="68" y2="38" stroke="#ffffff" strokeWidth="3" />
          <line x1="36" y1="26" x2="44" y2="56" stroke="#ffffff" strokeWidth="3" />
          <path d="M 40 44 C 40 44 53 29 53 20 A 13 13 0 1 0 27 20 C 27 29 40 44 40 44 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
          <circle cx="40" cy="20" r="5" fill="#ffffff" />
        </svg>
      )
    case 'bloquear':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Escudo dorado con candado verde */}
          <path d="M 40 6 L 64 15 V 32 C 64 46 40 58 40 58 C 40 58 16 46 16 32 V 15 Z" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2.5" />
          <rect x="30" y="28" width="20" height="16" rx="3" fill="#facc15" stroke="#713f12" strokeWidth="2" />
          <path d="M 34 28 V 22 A 6 6 0 0 1 46 22 V 28" fill="none" stroke="#713f12" strokeWidth="3" />
        </svg>
      )
    case 'amable':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Burbujas de chat insistentes */}
          <rect x="10" y="16" width="38" height="24" rx="8" fill="#ffffff" stroke="#475569" strokeWidth="2.5" />
          <circle cx="21" cy="28" r="2.5" fill="#64748b" />
          <circle cx="29" cy="28" r="2.5" fill="#64748b" />
          <circle cx="37" cy="28" r="2.5" fill="#64748b" />
          <rect x="34" y="28" width="36" height="22" rx="8" fill="#c084fc" stroke="#581c87" strokeWidth="2.5" />
          <circle cx="44" cy="39" r="2.5" fill="#ffffff" />
          <circle cx="52" cy="39" r="2.5" fill="#ffffff" />
          <circle cx="60" cy="39" r="2.5" fill="#ffffff" />
        </svg>
      )
    case 'publicar':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Pantalla pública con ojo observando */}
          <rect x="12" y="10" width="56" height="38" rx="5" fill="#1e293b" stroke="#94a3b8" strokeWidth="2.5" />
          <rect x="35" y="48" width="10" height="8" fill="#64748b" />
          <path d="M 20 29 Q 40 13 60 29 Q 40 45 20 29 Z" fill="#ffffff" />
          <circle cx="40" cy="29" r="7" fill="#ef4444" />
          <circle cx="40" cy="29" r="3" fill="#0f172a" />
        </svg>
      )

    // 3. RUMOR
    case 'reenviar':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Enjambre de aviones de papel / mensajes */}
          <polygon points="10,36 42,20 32,46" fill="#f87171" stroke="#7f1d1d" strokeWidth="2" />
          <polygon points="34,24 68,10 56,36" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
          <polygon points="38,44 70,32 58,56" fill="#fca5a5" stroke="#7f1d1d" strokeWidth="2" />
        </svg>
      )
    case 'acompanar':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Corazón cálido y brote verde */}
          <path d="M 40 52 C 40 52 14 36 14 21 A 13 13 0 0 1 40 16 A 13 13 0 0 1 66 21 C 66 36 40 52 40 52 Z" fill="#fb7185" stroke="#881337" strokeWidth="2.5" />
          <path d="M 40 42 V 26" stroke="#dcfce7" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="34" cy="27" rx="6" ry="3.5" fill="#4ade80" transform="rotate(-25 34 27)" />
          <ellipse cx="46" cy="27" rx="6" ry="3.5" fill="#4ade80" transform="rotate(25 46 27)" />
        </svg>
      )
    case 'ignorar':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Audífonos cerrados / nube gris */}
          <path d="M 20 36 V 28 A 20 20 0 0 1 60 28 V 36" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          <rect x="13" y="32" width="12" height="18" rx="5" fill="#64748b" stroke="#1e293b" strokeWidth="2" />
          <rect x="55" y="32" width="12" height="18" rx="5" fill="#64748b" stroke="#1e293b" strokeWidth="2" />
        </svg>
      )

    // 4. SALUD
    case 'milagro':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Frasco dudoso burbujeante verde */}
          <rect x="33" y="10" width="14" height="7" rx="2" fill="#78350f" />
          <path d="M 34 17 H 46 L 56 38 A 14 14 0 0 1 44 56 H 36 A 14 14 0 0 1 24 38 Z" fill="#a3e635" stroke="#365314" strokeWidth="2.5" />
          <circle cx="38" cy="40" r="4" fill="#ecfccb" />
          <circle cx="46" cy="46" r="3" fill="#ecfccb" />
          <circle cx="41" cy="28" r="2.5" fill="#ecfccb" />
        </svg>
      )
    case 'clinica':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Clínica limpia con cruz médica verde */}
          <rect x="16" y="14" width="48" height="44" rx="5" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
          <rect x="31" y="20" width="18" height="18" rx="3" fill="#10b981" />
          <rect x="37.5" y="23" width="5" height="12" fill="#ffffff" />
          <rect x="34" y="26.5" width="12" height="5" fill="#ffffff" />
          <rect x="33" y="42" width="14" height="16" fill="#94a3b8" />
        </svg>
      )
    case 'rumor':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Nube de confusión con ? */}
          <path d="M 22 46 A 12 12 0 0 1 20 24 A 15 15 0 0 1 48 16 A 13 13 0 0 1 62 36 A 11 11 0 0 1 56 46 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" />
          <text x="40" y="39" textAnchor="middle" fontSize="22" fontWeight="900" fill="#1e293b">?</text>
        </svg>
      )
    case 'adivinar':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Dados de azar */}
          <rect x="14" y="20" width="26" height="26" rx="5" fill="#ffffff" stroke="#334155" strokeWidth="2.5" transform="rotate(-10 27 33)" />
          <circle cx="22" cy="28" r="2.5" fill="#1e293b" />
          <circle cx="32" cy="38" r="2.5" fill="#1e293b" />
          <rect x="40" y="16" width="26" height="26" rx="5" fill="#fef08a" stroke="#713f12" strokeWidth="2.5" transform="rotate(12 53 29)" />
          <circle cx="48" cy="24" r="2.5" fill="#713f12" />
          <circle cx="53" cy="29" r="2.5" fill="#713f12" />
          <circle cx="58" cy="34" r="2.5" fill="#713f12" />
        </svg>
      )

    // 5. ASAMBLEA
    case 'proponer':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Podio con micrófono y estrella */}
          <rect x="24" y="34" width="32" height="24" rx="3" fill="#b45309" stroke="#451a03" strokeWidth="2.5" />
          <line x1="40" y1="34" x2="40" y2="20" stroke="#1e293b" strokeWidth="3" />
          <circle cx="40" cy="17" r="5.5" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2" />
          <polygon points="62,10 64,16 70,16 65,20 67,26 62,22 57,26 59,20 54,16 60,16" fill="#facc15" />
        </svg>
      )
    case 'callar':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Micrófono tachado */}
          <rect x="33" y="12" width="14" height="24" rx="7" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
          <path d="M 24 28 A 16 16 0 0 0 56 28" fill="none" stroke="#334155" strokeWidth="3" />
          <line x1="40" y1="44" x2="40" y2="54" stroke="#334155" strokeWidth="3" />
          <line x1="20" y1="12" x2="60" y2="52" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )
    case 'gritar':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Nube de tormenta con rayo */}
          <path d="M 20 36 A 11 11 0 0 1 20 16 A 14 14 0 0 1 48 12 A 12 12 0 0 1 60 32 Z" fill="#475569" stroke="#1e293b" strokeWidth="2.5" />
          <polygon points="42,32 32,46 40,46 35,58 50,41 42,41" fill="#facc15" stroke="#854d0e" strokeWidth="1.5" />
        </svg>
      )

    // 6. AMISTAD
    case 'dar':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Llave dorada entregada + telaraña */}
          <circle cx="24" cy="30" r="10" fill="#facc15" stroke="#713f12" strokeWidth="2.5" />
          <circle cx="24" cy="30" r="4" fill="#ffffff" />
          <rect x="33" y="27" width="32" height="6" rx="2" fill="#facc15" stroke="#713f12" strokeWidth="2" />
          <rect x="52" y="33" width="4" height="7" fill="#facc15" stroke="#713f12" strokeWidth="1.5" />
          <rect x="60" y="33" width="4" height="9" fill="#facc15" stroke="#713f12" strokeWidth="1.5" />
        </svg>
      )
    case 'limite':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Valla/límite protector naranja y blanco */}
          <rect x="12" y="18" width="56" height="14" rx="3" fill="#f97316" stroke="#7c2d12" strokeWidth="2.5" />
          <polygon points="22,18 30,18 24,32 16,32" fill="#ffffff" />
          <polygon points="40,18 48,18 42,32 34,32" fill="#ffffff" />
          <polygon points="56,18 64,18 58,32 50,32" fill="#ffffff" />
          <rect x="20" y="32" width="6" height="22" fill="#7c2d12" />
          <rect x="54" y="32" width="6" height="22" fill="#7c2d12" />
        </svg>
      )
    case 'vengar':
    case 'pelear':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Choque explosivo */}
          <polygon points="40,6 48,22 66,18 54,32 68,46 48,44 42,58 34,44 14,48 26,34 12,18 32,22" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
          <polygon points="40,16 45,26 56,24 48,33 56,42 45,40 40,50 35,40 24,42 32,33 24,24 35,26" fill="#facc15" />
        </svg>
      )
    case 'pedir':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Dos celulares intercambiándose con flechas rojas */}
          <rect x="14" y="16" width="18" height="30" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
          <rect x="48" y="16" width="18" height="30" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
          <path d="M 34 24 H 46" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
          <path d="M 46 38 H 34" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )

    // 7. FUTURO
    case 'obedecer':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Camino gris monótono con caja cerrada */}
          <rect x="20" y="16" width="40" height="34" rx="4" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
          <line x1="20" y1="28" x2="60" y2="28" stroke="#475569" strokeWidth="2.5" />
          <rect x="34" y="34" width="12" height="6" rx="2" fill="#475569" />
        </svg>
      )
    case 'investigar':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Telescopio dorado apuntando a estrellas */}
          <line x1="36" y1="34" x2="24" y2="54" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="36" y1="34" x2="48" y2="54" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="18,32 54,14 59,24 23,40" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2.5" />
          <polygon points="62,8 64,13 69,13 65,16 66,21 62,18 58,21 59,16 55,13 60,13" fill="#facc15" />
        </svg>
      )
    case 'rendirse':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Papel de sueño apagado / luna */}
          <path d="M 48 14 A 18 18 0 1 0 58 46 A 14 14 0 1 1 48 14 Z" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
        </svg>
      )

    // 8. COMEDOR
    case 'ignorar2':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Lonchera caída / abandonada */}
          <rect x="18" y="24" width="44" height="28" rx="6" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
          <path d="M 32 24 V 18 A 8 8 0 0 1 48 18 V 24" fill="none" stroke="#334155" strokeWidth="3" />
        </svg>
      )
    case 'apoyar':
      return (
        <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow">
          {/* Dos manos unidas / acompañamiento cálido */}
          <circle cx="28" cy="24" r="9" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
          <path d="M 16 52 C 16 38 40 38 40 52 Z" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2" />
          <circle cx="52" cy="28" r="8" fill="#fdba74" stroke="#7c2d12" strokeWidth="2" />
          <path d="M 40 52 C 40 40 64 40 64 52 Z" fill="#fb7185" stroke="#881337" strokeWidth="2" />
        </svg>
      )

    default:
      return null
  }
}


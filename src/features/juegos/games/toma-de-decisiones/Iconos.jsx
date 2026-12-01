import {
  Ban, Banknote, Brain, Building2, Camera, Check, ChevronRight, Cloud, CloudLightning, CloudRain,
  Compass, Dices, Eye, EyeOff, FlaskConical, Flame, Frown, Globe, GraduationCap, Hand, Handshake,
  Heart, HeartCrack, HeartHandshake, KeyRound, Laugh, Lightbulb, Lock, MapPin, Megaphone, MessageCircle,
  MessagesSquare, Mic, MicOff, Moon, Pencil, Repeat, School, Search, Send, ShieldCheck, Siren,
  Smartphone, Sparkles, Sprout, Stethoscope, Sun, Swords, Telescope, TrafficCone, UserCheck, Users,
  Video, Vote, X, Zap,
} from 'lucide-react'

const MAPA = {
  Ban, Banknote, Brain, Building2, Camera, Check, Cloud, CloudLightning, CloudRain, Compass, Dices,
  Eye, EyeOff, FlaskConical, Flame, Frown, Globe, GraduationCap, Hand, Handshake, Heart, HeartCrack,
  HeartHandshake, KeyRound, Laugh, Lightbulb, Lock, MapPin, Megaphone, MessageCircle, MessagesSquare,
  Mic, MicOff, Moon, Pencil, Repeat, School, Search, Send, ShieldCheck, Siren, Smartphone, Sparkles,
  Sprout, Stethoscope, Sun, Swords, Telescope, TrafficCone, UserCheck, Users, Video, Vote, X, Zap,
}

/** Icono vectorial por nombre (sin emojis). "Pregunta" dibuja un signo de interrogación. */
export function Icono({ n, className = 'size-6', strokeWidth = 2.2 }) {
  if (n === 'Pregunta') {
    return <span className={`inline-flex items-center justify-center font-black leading-none ${className}`} style={{ fontSize: '1.15em' }}>?</span>
  }
  const C = MAPA[n] ?? Ban
  return <C className={className} strokeWidth={strokeWidth} />
}

/** Fila de iconos; con `flechas` los une con una flecha (causa y consecuencia). */
export function Cadena({ items, flechas = false, className = 'size-5' }) {
  return (
    <span className="inline-flex items-center gap-1">
      {items.map((n, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          {i > 0 && flechas && <ChevronRight className="size-3.5 opacity-60" />}
          <Icono n={n} className={className} />
        </span>
      ))}
    </span>
  )
}

/** Figuras humanas dibujadas en SVG (siluetas planas). */
export function Persona({ color = '#e8845a', n = 1, className = 'h-24' }) {
  return (
    <span className="inline-flex items-end gap-1">
      {Array.from({ length: n }).map((_, i) => (
        <svg key={i} viewBox="0 0 40 84" className={className}>
          <rect x="11" y="58" width="7" height="24" rx="3" fill="#1d1738" />
          <rect x="22" y="58" width="7" height="24" rx="3" fill="#1d1738" />
          <rect x="7" y="26" width="26" height="40" rx="11" fill={i % 2 ? '#7aa7e8' : color} />
          <rect x="1" y="30" width="7" height="26" rx="3.5" fill={i % 2 ? '#7aa7e8' : color} />
          <rect x="32" y="30" width="7" height="26" rx="3.5" fill={i % 2 ? '#7aa7e8' : color} />
          <circle cx="20" cy="14" r="11" fill="#f2c9a5" />
          <path d="M9 12 Q20 -2 31 12 Q27 8 20 8 Q13 8 9 12 Z" fill="#2b1f3d" />
        </svg>
      ))}
    </span>
  )
}


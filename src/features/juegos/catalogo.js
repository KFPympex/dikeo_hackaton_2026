import { lazy } from 'react'

/**
 * Catálogo de juegos. Para agregar uno nuevo:
 *   1. Crea la carpeta src/features/juegos/games/<id>/
 *   2. Exporta por default un componente que reciba { onFinish }
 *      y llame onFinish({ score, total }) al terminar.
 *   3. Regístralo aquí.
 */
export const JUEGOS = [
  {
    id: 'derecho-o-chueco',
    titulo: 'Derecho o Chueco',
    descripcion: '¿Se respeta el derecho o se viola? Desliza cada tarjeta y descúbrelo.',
    tema: 'Derechos humanos',
    emoji: '⚖️',
    accent: 'turquesa',
    xpMax: 80,
    estado: 'listo',
    component: lazy(() => import('./games/derecho-o-chueco/DerechoOChueco')),
  },
  {
    id: 'que-harias-tu',
    titulo: '¿Qué harías tú?',
    descripcion: 'Una historia donde tus decisiones cambian el final. Aprende a resolver conflictos.',
    tema: 'Resolución de conflictos',
    emoji: '🧭',
    accent: 'coral',
    xpMax: 60,
    estado: 'listo',
    component: lazy(() => import('./games/que-harias-tu/QueHariasTu')),
  },
  {
    id: 'a-quien-acudo',
    titulo: '¿A quién acudo?',
    descripcion: 'Arrastra cada problema a la institución que te puede ayudar.',
    tema: 'Instituciones y leyes',
    emoji: '🏛️',
    accent: 'celeste',
    xpMax: 50,
    estado: 'en_construccion',
    component: lazy(() => import('./games/a-quien-acudo/AQuienAcudo')),
  },
  {
    id: 'modo-mediador',
    titulo: 'Modo Mediador',
    descripcion: 'Dos compañeros están peleados. Con IA, practica cómo ayudarlos a llegar a un acuerdo.',
    tema: 'Cultura de paz',
    emoji: '🕊️',
    accent: 'violeta',
    xpMax: 100,
    estado: 'extra',
    component: lazy(() => import('./games/modo-mediador/ModoMediador')),
  },
]

export const getJuego = (id) => JUEGOS.find((j) => j.id === id)

/** Insignias por XP acumulado. */
export const INSIGNIAS = [
  { xp: 50, nombre: 'Voz nueva', emoji: '🌱' },
  { xp: 150, nombre: 'Defensor/a de derechos', emoji: '🛡️' },
  { xp: 300, nombre: 'Constructor/a de paz', emoji: '🕊️' },
  { xp: 500, nombre: 'Guardián/a de Dikeo', emoji: '⚖️' },
]

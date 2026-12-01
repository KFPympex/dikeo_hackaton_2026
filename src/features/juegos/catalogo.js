import { lazy } from 'react'

const Quiz = lazy(() => import('./games/quiz/Quiz'))

/**
 * Catálogo de juegos. Para agregar uno nuevo:
 *   1. Crea la carpeta src/features/juegos/games/<id>/
 *   2. Exporta por default un componente que reciba { onFinish }
 *      y llame onFinish({ score, total }) al terminar.
 *   3. Regístralo aquí. Con `props` le pasas datos extra al componente.
 */
export const JUEGOS = [
  {
    id: 'toma-de-decisiones',
    titulo: 'Toma de Decisiones Responsables',
    descripcion: 'Recorre 8 situaciones de la vida real, piensa en las consecuencias y elige con conciencia.',
    tema: 'Decisiones responsables',
    emoji: '🛤️',
    accent: 'celeste',
    xpMax: 100,
    estado: 'listo',
    ancho: 'amplio', // el juego necesita más espacio en pantalla
    component: lazy(() => import('./games/toma-de-decisiones/TomaDeDecisiones')),
  },
  {
    id: 'villa-dignidad',
    titulo: 'Villa Dignidad',
    descripcion: 'Recorre el barrio, escucha a tus vecinos y descubre qué derecho los protege. ¡Ayuda a las 6 personas!',
    tema: 'Derechos humanos',
    emoji: '🏘️',
    accent: 'coral',
    xpMax: 100,
    estado: 'listo',
    ancho: 'amplio',
    component: lazy(() => import('./games/villa-dignidad/VillaDignidad')),
  },
  {
    id: 'sala-de-justicia',
    titulo: 'Sala de justicia',
    descripcion: 'Escucha a las dos partes, consulta la libreta de leyes y dicta la sentencia de 5 casos.',
    tema: 'Decisiones aplicadas',
    emoji: '⚖️',
    accent: 'turquesa',
    xpMax: 100,
    estado: 'listo',
    ancho: 'amplio',
    component: lazy(() => import('./games/sala-de-justicia/SalaDeJusticia')),
  },
  {
    id: 'emparejar-decisiones',
    titulo: 'Emparejar cartas',
    descripcion: 'Une cada situación con la decisión responsable.',
    tema: 'Decisiones aplicadas',
    emoji: '🃏',
    accent: 'turquesa',
    xpMax: 60,
    estado: 'listo',
    soloMision: true,
    props: { tema: 'aplicadas' },
    component: lazy(() => import('./games/emparejar/Emparejar')),
  },
  {
    id: 'sopa-desigualdad',
    titulo: 'Sopa de letras',
    descripcion: 'Encuentra las palabras escondidas y descubre qué significa cada una.',
    tema: 'Derechos y desigualdad',
    emoji: '🔤',
    accent: 'coral',
    xpMax: 60,
    estado: 'listo',
    soloMision: true,
    props: { tema: 'desigualdad' },
    component: lazy(() => import('./games/sopa-de-letras/SopaDeLetras')),
  },
  {
    id: 'derecho-o-chueco',
    titulo: 'Correcto o Incorrecto',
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

  // ---- Misiones del Mapa de Misiones (no aparecen en la lista de Juegos) ----
  ...[
    ['quiz-decisiones', 'Preguntas: Decidir bien', 'decisiones', '🤔', 60],
    ['quiz-desigualdad', 'Preguntas: Derechos e igualdad', 'desigualdad', '🤝', 70],
    ['test-aplicadas', 'Test: Decisiones aplicadas', 'aplicadas', '📝', 60],
    ['quiz-justicia', 'Quiz: Acceso a la Justicia', 'justicia', '⚖️', 50],
    ['quiz-denuncias', 'Quiz: Denuncias', 'denuncias', '📣', 50],
    ['quiz-prevencion', 'Quiz: Prevención', 'prevencion', '🛡️', 60],
    ['quiz-paz', 'Quiz: Red para la Paz', 'paz', '🕊️', 60],
    ['quiz-educacion', 'Quiz: Educación', 'educacion', '🎓', 70],
    ['reto-final', 'Reto final de Dikeo', 'reto', '🏅', 100],
  ].map(([id, titulo, banco, emoji, xpMax]) => ({
    id,
    titulo,
    descripcion: 'Responde las preguntas y completa la misión.',
    tema: 'Misión',
    emoji,
    accent: 'sol',
    xpMax,
    estado: 'listo',
    soloMision: true,
    props: { banco },
    component: Quiz,
  })),
]

export const getJuego = (id) => JUEGOS.find((j) => j.id === id)

/** Insignias por XP acumulado. */
export const INSIGNIAS = [
  { xp: 50, nombre: 'Voz nueva', emoji: '🌱' },
  { xp: 150, nombre: 'Defensor/a de derechos', emoji: '🛡️' },
  { xp: 300, nombre: 'Constructor/a de paz', emoji: '🕊️' },
  { xp: 500, nombre: 'Guardián/a de Dikeo', emoji: '⚖️' },
]

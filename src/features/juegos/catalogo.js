import { lazy } from 'react'

const Quiz = lazy(() => import('./games/quiz/Quiz'))
const Teoria = lazy(() => import('./games/teoria/Teoria'))
const Abiertas = lazy(() => import('./games/abiertas/Abiertas'))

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
    icono: 'Route',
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
    icono: 'House',
    accent: 'coral',
    xpMax: 100,
    estado: 'listo',
    ancho: 'amplio',
    lienzo: true, // juego de lienzo 16:9: en celular se ofrece "Jugar en grande"
    component: lazy(() => import('./games/villa-dignidad/VillaDignidad')),
  },
  {
    id: 'reto-civico',
    titulo: '¡Reto Cívico Relámpago!',
    descripcion: '10 retos rápidos sobre símbolos patrios, ceremonias y ciudadanía. ¡Tienes 4 vidas!',
    tema: 'Acciones cívicas',
    icono: 'Zap',
    accent: 'violeta',
    xpMax: 100,
    estado: 'listo',
    ancho: 'amplio',
    lienzo: true, // juego de lienzo 16:9: en celular se ofrece "Jugar en grande"
    component: lazy(() => import('./games/reto-civico/RetoCivico')),
  },
  {
    id: 'mochila-del-saber',
    titulo: 'Mochila del Saber',
    descripcion: 'Ayuda a DIKEO a llegar a la escuela: atrapa útiles, aprende tus derechos y esquiva lo que aleja a niñas y niños de la escuela.',
    tema: 'Derecho a la educación',
    icono: 'Backpack',
    accent: 'sol',
    xpMax: 100,
    estado: 'listo',
    sinChat: true, // tiene botones en pantalla: el botón flotante del chat los taparía
    component: lazy(() => import('./games/mochila-del-saber/MochilaDelSaber')),
  },
  {
    id: 'crucigrama-civicas',
    titulo: 'Crucigrama cívico',
    descripcion: 'Escribe las palabras de las acciones cívicas en el crucigrama.',
    tema: 'Acciones cívicas',
    icono: 'Puzzle',
    accent: 'violeta',
    xpMax: 60,
    estado: 'listo',
    soloMision: true,
    props: { tema: 'civicas' },
    component: lazy(() => import('./games/crucigrama/Crucigrama')),
  },
  {
    id: 'sala-de-justicia',
    titulo: 'Sala de justicia',
    descripcion: 'Escucha a las dos partes, consulta la libreta de leyes y dicta la sentencia de 5 casos.',
    tema: 'Decisiones aplicadas',
    icono: 'Gavel',
    accent: 'turquesa',
    xpMax: 100,
    estado: 'listo',
    ancho: 'amplio',
    lienzo: true, // juego de lienzo 16:9: en celular se ofrece "Jugar en grande"
    component: lazy(() => import('./games/sala-de-justicia/SalaDeJusticia')),
  },
  {
    id: 'emparejar-decisiones',
    titulo: 'Emparejar cartas',
    descripcion: 'Une cada situación con la decisión responsable.',
    tema: 'Decisiones aplicadas',
    icono: 'Layers',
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
    icono: 'ALargeSmall',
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
    icono: 'Scale',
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
    icono: 'Compass',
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
    icono: 'Landmark',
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
    icono: 'Bird',
    accent: 'violeta',
    xpMax: 100,
    estado: 'extra',
    component: lazy(() => import('./games/modo-mediador/ModoMediador')),
  },

  // ---- Teoría en tarjetas informativas (una por lección) ----
  ...[
    ['teoria-decisiones', 'Teoría: Decisiones responsables', 'decisiones'],
    ['teoria-desigualdad', 'Teoría: Derechos y desigualdad', 'desigualdad'],
    ['teoria-aplicadas', 'Teoría: Decisiones aplicadas', 'aplicadas'],
    ['teoria-civicas', 'Teoría: Acciones cívicas', 'civicas'],
  ].map(([id, titulo, tema]) => ({
    id,
    titulo,
    descripcion: 'Lee las tarjetas: aquí está lo que necesitas para contestar las preguntas.',
    tema: 'Teoría',
    icono: 'BookOpen',
    accent: 'celeste',
    xpMax: 20,
    estado: 'listo',
    soloMision: true,
    props: { tema },
    component: Teoria,
  })),

  // ---- Preguntas para escribir (completar espacios y respuestas abiertas) ----
  ...[
    ['abiertas-decisiones', 'Responde con tus palabras', 'decisiones', 'Pencil', 60],
    ['abiertas-desigualdad', 'Responde con tus palabras', 'desigualdad', 'Pencil', 60],
    ['abiertas-aplicadas', 'Responde con tus palabras', 'aplicadas', 'Pencil', 60],
    ['completar-civicas', 'Completa los espacios', 'civicas', 'NotebookPen', 70],
  ].map(([id, titulo, banco, icono, xpMax]) => ({
    id,
    titulo,
    descripcion: 'Escribe las palabras que faltan y contesta con tus propias palabras.',
    tema: 'Escritura',
    icono,
    accent: 'violeta',
    xpMax,
    estado: 'listo',
    soloMision: true,
    props: { banco },
    component: Abiertas,
  })),

  // ---- Misiones del Mapa de Misiones (no aparecen en la lista de Juegos) ----
  ...[
    ['quiz-decisiones', 'Preguntas: Decidir bien', 'decisiones', 'CircleHelp', 60],
    ['quiz-desigualdad', 'Preguntas: Derechos e igualdad', 'desigualdad', 'Handshake', 70],
    ['test-aplicadas', 'Test: Decisiones aplicadas', 'aplicadas', 'NotebookPen', 60],
    ['quiz-justicia', 'Quiz: Acceso a la Justicia', 'justicia', 'Scale', 50],
    ['quiz-denuncias', 'Quiz: Denuncias', 'denuncias', 'Megaphone', 50],
    ['quiz-prevencion', 'Quiz: Prevención', 'prevencion', 'Shield', 60],
    ['quiz-paz', 'Quiz: Red para la Paz', 'paz', 'Bird', 60],
    ['quiz-educacion', 'Quiz: Educación', 'educacion', 'GraduationCap', 70],
    ['reto-final', 'Reto final de Dikeo', 'reto', 'Medal', 100],
  ].map(([id, titulo, banco, icono, xpMax]) => ({
    id,
    titulo,
    descripcion: 'Responde las preguntas y completa la misión.',
    tema: 'Misión',
    icono,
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
  { xp: 50, nombre: 'Voz nueva', icono: 'Sprout' },
  { xp: 150, nombre: 'Defensor/a de derechos', icono: 'Shield' },
  { xp: 300, nombre: 'Constructor/a de paz', icono: 'Bird' },
  { xp: 500, nombre: 'Guardián/a de Dikeo', icono: 'Scale' },
]

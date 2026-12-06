/**
 * Mapa de Misiones · definición de las cinco zonas.
 *
 * Cada zona es una lección con:
 *   - `juego`: el JUEGO PRINCIPAL de la lección (id del catálogo). Si todavía
 *     no existe, déjenlo en null y el mapa muestra el espacio reservado.
 *   - `misiones`: preguntas y misiones de práctica, que se juegan EN ORDEN.
 *     El juego principal se desbloquea al terminarlas (las `opcional` no
 *     bloquean nada: son bonus).
 * Todas son juegos del catálogo (src/features/juegos/catalogo.js).
 * Una misión se cuenta como completada cuando se obtiene al menos el 60 %
 * de aciertos. La zona siguiente se desbloquea al completar todas las
 * misiones obligatorias de la zona anterior (las `opcional` son bonus).
 *
 * Coordenadas en el mundo 3D (x, z). `puerta` es el punto del camino
 * naranja frente al edificio; el edificio se orienta solo hacia ella.
 */

/** Paleta oficial de Dikeo. */
export const COLORES = {
  azul: '#354f98',
  naranja: '#ce6d33',
  gris: '#ebeef1',
}

/** Porcentaje mínimo de aciertos para dar una misión por completada. */
export const UMBRAL_MISION = 0.6

export const ZONAS = [
  {
    id: 'justicia',
    acento: 'celeste', // color de la interfaz (tarjetas, logros)
    numero: 1,
    nombre: 'Decisiones Responsables',
    lugar: 'Palacio de Justicia',
    icono: 'Scale',
    descripcion:
      'Antes de actuar, detente, piensa en las consecuencias y elige lo que te cuida a ti y a los demás. Aprende a decidir con conciencia y a reconocer tus derechos en cada situación.',
    dificultad: 'Fácil',
    juego: 'toma-de-decisiones',
    misiones: [{ id: 'teoria-decisiones' }, { id: 'quiz-decisiones' }, { id: 'derecho-o-chueco' }, { id: 'abiertas-decisiones' }],
    pos: [-13, 11],
    puerta: [-12.5, 6.6],
    altura: 6.2,
  },
  {
    id: 'denuncias',
    acento: 'coral', // color de la interfaz (tarjetas, logros)
    numero: 2,
    nombre: 'Derechos y Desigualdad',
    lugar: 'Centro de Orientación',
    icono: 'Users',
    descripcion:
      'Todas las personas valemos lo mismo, pero no todas tienen las mismas oportunidades. Descubre qué son la igualdad, la equidad y la discriminación, y cómo defender los derechos de todos.',
    dificultad: 'Fácil',
    juego: 'villa-dignidad',
    misiones: [
      { id: 'teoria-desigualdad' },
      { id: 'quiz-desigualdad' },
      { id: 'sopa-desigualdad' },
      { id: 'abiertas-desigualdad' },
      { id: 'quiz-justicia', opcional: true },
    ],
    pos: [5, 13],
    puerta: [4.5, 8.4],
    altura: 7,
  },
  {
    id: 'prevencion',
    acento: 'turquesa', // color de la interfaz (tarjetas, logros)
    numero: 3,
    nombre: 'Decisiones Aplicadas',
    lugar: 'Centro Comunitario',
    icono: 'Gavel',
    descripcion:
      'Ahora toca usar lo aprendido en situaciones reales: elegir bien, escuchar a todas las partes y decidir con justicia. Al final serás juez en la Sala de justicia.',
    dificultad: 'Media',
    juego: 'sala-de-justicia',
    misiones: [
      { id: 'teoria-aplicadas' },
      { id: 'emparejar-decisiones' },
      { id: 'test-aplicadas' },
      { id: 'abiertas-aplicadas' },
      { id: 'que-harias-tu', opcional: true },
      { id: 'a-quien-acudo', opcional: true },
    ],
    pos: [17, -3],
    puerta: [12.4, -2.6],
    altura: 6.4,
  },
  {
    id: 'paz',
    acento: 'violeta', // color de la interfaz (tarjetas, logros)
    numero: 4,
    nombre: 'Acciones Cívicas',
    lugar: 'Plaza de Convivencia',
    icono: 'Flag',
    descripcion:
      'Ser buen ciudadano se practica todos los días: respetar los símbolos patrios, cuidar lo que es de todos y participar. Termina con el Reto Cívico Relámpago.',
    dificultad: 'Media',
    juego: 'reto-civico',
    misiones: [
      { id: 'teoria-civicas' },
      { id: 'crucigrama-civicas' },
      { id: 'completar-civicas' },
      { id: 'quiz-paz', opcional: true },
      { id: 'modo-mediador', opcional: true },
    ],
    pos: [1, -9],
    puerta: [4.6, -6.2],
    altura: 5.6,
  },
  {
    id: 'educacion',
    acento: 'sol', // color de la interfaz (tarjetas, logros)
    numero: 5,
    nombre: 'Educación',
    lugar: 'Escuela y Biblioteca',
    icono: 'GraduationCap',
    descripcion:
      'Tienes derecho a aprender, a opinar y a que te escuchen. Demuestra todo lo que aprendiste en el reto final y conviértete en Guardián/a de Dikeo.',
    dificultad: 'Difícil',
    juego: 'mochila-del-saber',
    misiones: [{ id: 'quiz-educacion' }, { id: 'reto-final' }],
    pos: [-15, -12],
    puerta: [-10.4, -11],
    altura: 7.6,
  },
]

/** ¿Es el juego final de alguna zona? Esos juegos son solo para cuentas registradas. */
export const esJuegoFinal = (id) => ZONAS.some((z) => z.juego === id)

/**
 * Puntos por donde pasa el camino naranja (x, z), en orden.
 * Pasa por la puerta de cada zona; cruza el río por un puente.
 */
export const CAMINO = [
  [-22, 6.2],
  [-17, 6.4],
  [-12.5, 6.6],
  [-4, 7.6],
  [4.5, 8.4],
  [10, 6.2],
  [12.2, 2],
  [12.4, -2.6],
  [9, -5.4],
  [4.6, -6.2],
  [-1, -4.4],
  [-6, -6.6],
  [-10.4, -11],
  [-13, -17],
]

/** Niveles por XP acumulado. */
export const NIVELES = [
  { xp: 0, titulo: 'Explorador/a' },
  { xp: 100, titulo: 'Aprendiz de la paz' },
  { xp: 250, titulo: 'Defensor/a de derechos' },
  { xp: 400, titulo: 'Constructor/a de paz' },
  { xp: 550, titulo: 'Guardián/a de DIKEO' },
]

export function nivelPorXp(xp) {
  let i = 0
  NIVELES.forEach((n, idx) => {
    if (xp >= n.xp) i = idx
  })
  const actual = NIVELES[i]
  const siguiente = NIVELES[i + 1] ?? null
  const avance = siguiente ? (xp - actual.xp) / (siguiente.xp - actual.xp) : 1
  return { numero: i + 1, titulo: actual.titulo, siguiente, avance: Math.min(Math.max(avance, 0), 1) }
}

/** Consejos que DIKEO comparte al tocarlo. */
export const CONSEJOS = [
  'Si estás en peligro, llama al 911. ¡Es gratis!',
  'Puedes hacer una denuncia anónima llamando al 089.',
  'Tus derechos no se negocian: son tuyos desde que naces.',
  'Si algo te incomoda, cuéntaselo a un adulto de confianza.',
  'Escuchar sin interrumpir es el primer paso para resolver un conflicto.',
  'Nunca compartas tu dirección ni contraseñas en internet.',
]

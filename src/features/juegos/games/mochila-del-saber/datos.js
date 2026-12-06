/**
 * Contenido de "Mochila del Saber" (Zona 5 · Educación).
 * Útiles que DIKEO atrapa, barreras que debe esquivar, rondas y datos
 * sobre el derecho a la educación en México.
 */

/** Útiles escolares: suman un punto. `icono` = nombre de lucide-react. */
export const UTILES = [
  { icono: 'BookOpen', nombre: 'Libro' },
  { icono: 'Pencil', nombre: 'Lápiz' },
  { icono: 'NotebookPen', nombre: 'Cuaderno' },
  { icono: 'Calculator', nombre: 'Calculadora' },
  { icono: 'Earth', nombre: 'Globo terráqueo' },
  { icono: 'Lightbulb', nombre: 'Idea' },
  { icono: 'Laptop', nombre: 'Computadora' },
  { icono: 'Palette', nombre: 'Pinturas' },
  { icono: 'Microscope', nombre: 'Microscopio' },
  { icono: 'Music', nombre: 'Música' },
]

/** Birrete dorado: suma 2 puntos y enseña un derecho. */
export const DERECHOS = [
  'Tienes derecho a aprender: la educación básica es obligatoria, laica y gratuita.',
  'Tu opinión cuenta: en la escuela tienes derecho a participar y a que te escuchen.',
  'Todas y todos caben en la escuela: nadie puede dejarte fuera por cómo eres.',
  'Aprender también es jugar y descansar: también tienes derecho al recreo.',
  'Si tienes una discapacidad, la escuela debe darte los apoyos que necesitas.',
]

/** Barreras que alejan de la escuela: quitan un corazón y dan un consejo. */
export const BARRERAS = [
  { icono: 'Angry', nombre: 'Acoso', consejo: 'Si te molestan en la escuela, cuéntaselo a una persona adulta de confianza.' },
  { icono: 'HardHat', nombre: 'Trabajo infantil', consejo: 'En México no se permite que trabajen menores de 15 años: tu lugar es la escuela.' },
  { icono: 'Ban', nombre: 'Discriminación', consejo: 'Nadie puede tratarte mal ni dejarte fuera por tu origen, tu lengua o tu forma de ser.' },
  { icono: 'DoorOpen', nombre: 'Dejar la escuela', consejo: 'Si piensas dejar la escuela, habla con tu familia o tu maestra: hay becas y apoyos.' },
  { icono: 'Frown', nombre: 'Burlas', consejo: 'Burlarse de alguien lastima. Mejor apoya a tus compañeros.' },
]

/**
 * Rondas: cada una dura `segundos`. `cada` = segundos entre objetos,
 * `velocidad` = alturas del campo por segundo, `barreras` = probabilidad.
 */
export const RONDAS = [
  { nombre: 'Primaria', segundos: 24, cada: 1.05, velocidad: 0.24, barreras: 0.2 },
  { nombre: 'Secundaria', segundos: 24, cada: 0.85, velocidad: 0.31, barreras: 0.27 },
  { nombre: 'Bachillerato', segundos: 24, cada: 0.72, velocidad: 0.38, barreras: 0.32 },
]

/** Meta de puntos por ronda (la suma es el total del juego). */
export const META_RONDA = 15

/** Tarjeta "¿Sabías que...?" después de cada ronda. */
export const SABIAS_QUE = [
  'El artículo 3 de la Constitución dice que toda persona tiene derecho a la educación, y que la educación básica es obligatoria, laica y gratuita.',
  'En las escuelas públicas las cuotas son voluntarias: no pueden negarte la inscripción por no pagarlas.',
  'Niñas, niños y adolescentes tienen derecho a opinar sobre lo que pasa en su escuela y a que su opinión se tome en cuenta.',
]

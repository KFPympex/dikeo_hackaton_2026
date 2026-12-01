/**
 * Teoría de cada lección en tarjetas informativas.
 * Cada tarjeta explica lo necesario para contestar las preguntas de su zona.
 *   etiqueta: texto del listón · icono: ilustración · puntos: ideas clave
 *   ejemplo: situación de la vida real · dato: "¿Sabías que...?"
 */
export const TEORIA = {
  decisiones: {
    titulo: 'Decisiones responsables',
    color: 'celeste',
    tarjetas: [
      {
        etiqueta: 'Para empezar',
        icono: 'Brain',
        titulo: '¿Qué es decidir con responsabilidad?',
        puntos: ['Es elegir pensando en lo que puede pasar después.', 'Una buena decisión te cuida a ti y a los demás.'],
        ejemplo: 'Si tus amigos cruzan la calle corriendo, tú esperas el semáforo: eso es decidir con responsabilidad.',
      },
      {
        etiqueta: 'La regla de oro',
        icono: 'Hand',
        titulo: 'Pausa · Piensa · Decide',
        puntos: ['Pausa: respira unos segundos antes de actuar.', 'Piensa: ¿qué puede pasar? ¿a quién afecta?', 'Decide: elige lo que es seguro y justo.'],
        dato: 'Cuando alguien te presiona para que actúes rápido, es justo cuando más necesitas hacer una pausa.',
      },
      {
        etiqueta: 'Saber decir no',
        icono: 'Ban',
        titulo: 'Decir "no" con firmeza y respeto',
        puntos: ['Ser asertivo es decir lo que piensas sin gritar ni insultar.', 'No necesitas dar muchas explicaciones.'],
        ejemplo: '"Prefiero no hacerlo, me voy" es una forma asertiva de decir no.',
      },
      {
        etiqueta: 'No estás solo',
        icono: 'HeartHandshake',
        titulo: 'Pedir ayuda también es decidir bien',
        puntos: ['Si no sabes qué hacer, pregúntale a una persona adulta de confianza.', 'Pedir ayuda es de valientes, no de miedosos.'],
        dato: 'En una emergencia puedes llamar al 911. Es gratis.',
      },
      {
        etiqueta: 'Cuídate en internet',
        icono: 'Lock',
        titulo: 'Tus datos te protegen',
        puntos: ['No compartas tu contraseña, tu ubicación ni fotos privadas.', 'Si alguien insiste, bloquéalo y avisa a un adulto.'],
        ejemplo: 'Un desconocido te pide tu ubicación: no la mandas, lo bloqueas y lo cuentas.',
      },
    ],
  },

  desigualdad: {
    titulo: 'Derechos y desigualdad',
    color: 'coral',
    tarjetas: [
      {
        etiqueta: 'Para empezar',
        icono: 'Earth',
        titulo: '¿Qué son los derechos humanos?',
        puntos: ['Son lo que toda persona necesita para vivir con dignidad.', 'Son de todas las personas, desde que nacen, sin importar edad, origen o apariencia.'],
        dato: 'Nadie vale más que nadie: todas las personas tenemos los mismos derechos.',
      },
      {
        etiqueta: 'No es lo mismo',
        icono: 'Scale',
        titulo: 'Igualdad y equidad',
        puntos: ['Igualdad: dar lo mismo a todas las personas.', 'Equidad: dar a cada quien lo que necesita para que todos tengan las mismas oportunidades.'],
        ejemplo: 'Si un compañero usa silla de ruedas, una rampa es equidad: le da la misma oportunidad de entrar.',
      },
      {
        etiqueta: 'Cuidado con esto',
        icono: 'Ban',
        titulo: '¿Qué es discriminar?',
        puntos: ['Es tratar mal o dejar fuera a alguien por cómo es: su género, color, lengua, discapacidad o dinero.', 'El artículo 1 de la Constitución prohíbe discriminar.'],
        ejemplo: 'No dejar jugar futbol a una niña "por ser niña" es discriminación por género.',
      },
      {
        etiqueta: 'Lo que pasa',
        icono: 'TrendingDown',
        titulo: 'La desigualdad',
        puntos: ['Hay desigualdad cuando algunas personas tienen menos oportunidades por razones injustas.', 'Por ejemplo: pobreza, vivir lejos de una escuela o no tener acceso a servicios.'],
        dato: 'Cuando una escuela no tiene rampa, se afecta el derecho a la educación de quien usa silla de ruedas.',
      },
      {
        etiqueta: 'Tú puedes ayudar',
        icono: 'Handshake',
        titulo: 'Inclusión: que nadie se quede fuera',
        puntos: ['Incluye a quien habla otra lengua o es diferente a ti: la diversidad nos enriquece.', 'Si ves discriminación, apoya a la persona y avisa a un adulto o a CONAPRED.'],
      },
    ],
  },

  aplicadas: {
    titulo: 'Decisiones aplicadas',
    color: 'turquesa',
    tarjetas: [
      {
        etiqueta: 'Del dicho al hecho',
        icono: 'Compass',
        titulo: 'Usar lo aprendido en la vida real',
        puntos: ['Aplicar es usar la Pausa · Piensa · Decide en situaciones de verdad.', 'El primer paso siempre es detenerte y entender qué está pasando.'],
      },
      {
        etiqueta: 'Piensa en todos',
        icono: 'Link',
        titulo: 'Las consecuencias',
        puntos: ['Cada decisión trae consecuencias para ti y para otras personas.', 'Pregúntate: ¿esto lastima a alguien? ¿me pone en riesgo?'],
        ejemplo: 'Mentir para ayudar a un amigo que copió en el examen también te mete en problemas a ti.',
      },
      {
        etiqueta: 'Ser honesto',
        icono: 'Hand',
        titulo: 'Asumir y reparar',
        puntos: ['Si una decisión sale mal, lo responsable es aceptarlo y aprender.', 'Reparar el daño es buscar cómo arreglar lo que salió mal.'],
        ejemplo: 'Si rompes algo sin querer, pides perdón y buscas cómo reponerlo.',
      },
      {
        etiqueta: 'Como un juez',
        icono: 'Gavel',
        titulo: 'Escuchar a las dos partes',
        puntos: ['Antes de juzgar, escucha todas las versiones y revisa las pruebas.', 'Así se decide con justicia y no por lo que "parece".'],
        dato: 'En la Sala de justicia serás juez: escucharás a cada parte y consultarás la libreta de leyes.',
      },
      {
        etiqueta: 'Resolver juntos',
        icono: 'MessageCircle',
        titulo: 'Dialogar en vez de vengarse',
        puntos: ['Responder a un daño con otro daño solo hace más grande el problema.', 'Hablar y llegar a acuerdos es la forma pacífica de resolver.'],
      },
    ],
  },

  civicas: {
    titulo: 'Acciones cívicas',
    color: 'violeta',
    tarjetas: [
      {
        etiqueta: 'Para empezar',
        icono: 'Building2',
        titulo: '¿Qué es una acción cívica?',
        puntos: ['Es todo lo que hacemos para respetar, cuidar y participar en nuestra comunidad.', 'No solo pasa los lunes en la escuela: ¡se practica todos los días!'],
        ejemplo: 'Respetar la fila, cuidar el parque y escuchar otras opiniones son acciones cívicas.',
      },
      {
        etiqueta: 'Símbolos patrios',
        icono: 'Flag',
        titulo: 'La Bandera, el Escudo y el Himno',
        puntos: ['La Bandera tiene tres franjas: verde, blanco y rojo, con el Escudo Nacional al centro.', 'El 24 de febrero es el Día de la Bandera.'],
        dato: 'El Escudo muestra un águila sobre un nopal devorando una serpiente.',
      },
      {
        etiqueta: 'El acto cívico',
        icono: 'Music',
        titulo: 'Honores a la Bandera',
        puntos: ['Orden: honores, juramento, Himno Nacional y despedida de la Bandera.', 'La escolta tiene 6 integrantes: comandante, abanderado, 2 guardias y 2 retaguardias.', 'Durante el Himno estamos de pie, en firmes y en silencio.'],
        dato: 'Saludo civil: mano derecha extendida sobre el pecho, con la palma hacia abajo, a la altura del corazón.',
      },
      {
        etiqueta: 'En la calle',
        icono: 'TrafficCone',
        titulo: 'Cuidar lo que es de todos',
        puntos: ['Los espacios públicos son de todas y todos: tira la basura en su lugar.', 'Cruza por el paso peatonal y solo con el semáforo en verde.'],
      },
      {
        etiqueta: 'Participar',
        icono: 'Vote',
        titulo: 'Votar, denunciar y verificar',
        puntos: ['Desde los 18 años se vota con la credencial del INE. El voto es libre y secreto.', '911 para emergencias · 089 para denuncia anónima.', 'Verifica una noticia antes de compartirla.'],
      },
      {
        etiqueta: 'Fechas importantes',
        icono: 'CalendarDays',
        titulo: 'Efemérides de México',
        puntos: ['5 de febrero: Día de la Constitución.', '21 de marzo: natalicio de Benito Juárez.', '16 de septiembre: inicio de la Independencia.', '20 de noviembre: inicio de la Revolución.'],
      },
    ],
  },
}

/**
 * Preguntas de las misiones del Mapa de Misiones.
 * Lenguaje para 6 a 17 años. `correcta` es el índice de la opción buena.
 * Pareja D: si cambian un dato legal, verifiquen la fuente oficial.
 */
export const BANCOS = {
  justicia: [
    {
      pregunta: '¿Qué significa "acceso a la justicia"?',
      opciones: [
        'Que solo las personas con dinero pueden defender sus derechos',
        'Que todas las personas pueden acudir a las autoridades para defender sus derechos',
        'Que la policía siempre tiene la razón',
      ],
      correcta: 1,
      explicacion: 'La justicia es para todas las personas, sin importar su edad, origen o dinero.',
    },
    {
      pregunta: '¿Hay que pagarle a un juez para que atienda tu caso?',
      opciones: ['Sí, siempre', 'Solo si es urgente', 'No, en México la justicia es gratuita'],
      correcta: 2,
      explicacion: 'La Constitución (artículo 17) dice que el servicio de los tribunales es gratuito.',
    },
    {
      pregunta: 'Si detienen a una persona, ¿qué derecho tiene?',
      opciones: [
        'A saber de qué la acusan, guardar silencio y tener quien la defienda',
        'A ninguno hasta que la juzguen',
        'Solo a hacer una llamada en la noche',
      ],
      correcta: 0,
      explicacion: 'Son derechos de toda persona detenida (Constitución, artículo 20).',
    },
    {
      pregunta: '¿Qué es la presunción de inocencia?',
      opciones: [
        'Que eres culpable hasta que demuestres lo contrario',
        'Que toda persona es inocente mientras no se demuestre lo contrario',
        'Que los menores de edad nunca cometen faltas',
      ],
      correcta: 1,
      explicacion: 'Nadie debe ser tratado como culpable sin pruebas y sin un juicio.',
    },
    {
      pregunta: 'Si una autoridad no respeta tus derechos humanos, ¿a quién puedes acudir?',
      opciones: ['A una comisión de derechos humanos', 'A nadie, no se puede hacer nada', 'A un influencer'],
      correcta: 0,
      explicacion: 'La CNDH y las comisiones estatales reciben quejas cuando una autoridad viola derechos humanos.',
    },
  ],

  denuncias: [
    {
      pregunta: 'Estás viendo una emergencia y alguien corre peligro. ¿A qué número llamas?',
      opciones: ['911', '089', '123'],
      correcta: 0,
      explicacion: 'El 911 es el número de emergencias en todo México y es gratuito.',
    },
    {
      pregunta: 'Quieres denunciar algo sin decir tu nombre. ¿A qué número llamas?',
      opciones: ['911', '089', '066'],
      correcta: 1,
      explicacion: 'El 089 es la línea de denuncia anónima.',
    },
    {
      pregunta: '¿Para qué sirve el folio que te dan al hacer un reporte?',
      opciones: ['Para ganar puntos', 'Para dar seguimiento a tu reporte', 'Para que publiquen tu nombre'],
      correcta: 1,
      explicacion: 'Con el folio puedes consultar cómo va tu reporte sin dar tus datos.',
    },
    {
      pregunta: 'Ves que molestan a un compañero todos los días. ¿Qué es lo mejor?',
      opciones: [
        'Grabarlo y subirlo a redes',
        'Ignorarlo, no es tu problema',
        'Contarle a un docente o adulto de confianza',
      ],
      correcta: 2,
      explicacion: 'Avisar a un adulto de confianza ayuda a detener el acoso sin exponer a nadie.',
    },
    {
      pregunta: '¿Dónde se presenta la denuncia de un delito?',
      opciones: ['En el Ministerio Público o Fiscalía', 'En la tienda de la esquina', 'En un grupo de WhatsApp'],
      correcta: 0,
      explicacion: 'El Ministerio Público (Fiscalía) es la autoridad que investiga los delitos.',
    },
  ],

  prevencion: [
    {
      pregunta: 'Alguien que no conoces te pide fotos por internet y que no le digas a nadie. ¿Qué haces?',
      opciones: [
        'Se las mando para que no se enoje',
        'No respondo, lo bloqueo y le cuento a un adulto de confianza',
        'Le doy mi dirección para conocernos',
      ],
      correcta: 1,
      explicacion: 'Pedir secretos y fotos es una señal de alerta. Bloquea y pide ayuda.',
    },
    {
      pregunta: '¿Qué es el acoso escolar?',
      opciones: [
        'Una broma de una sola vez entre amigos',
        'Molestar, lastimar o excluir a alguien de forma repetida y a propósito',
        'Cuando un maestro deja tarea',
      ],
      correcta: 1,
      explicacion: 'El acoso se repite y busca lastimar. Nadie merece vivirlo.',
    },
    {
      pregunta: 'Te enojaste muchísimo con alguien. ¿Qué te ayuda más?',
      opciones: ['Gritar e insultar', 'Respirar, alejarte un momento y hablar después', 'Romper sus cosas'],
      correcta: 1,
      explicacion: 'Tomarte un respiro te ayuda a pensar con calma y evita que el problema crezca.',
    },
    {
      pregunta: '¿Qué significa prevenir?',
      opciones: ['Actuar antes de que algo malo pase', 'Esperar a que pase y luego ver', 'Echarle la culpa a otra persona'],
      correcta: 0,
      explicacion: 'Prevenir es cuidarte y cuidar a otros antes de que haya un problema.',
    },
    {
      pregunta: '¿Cuál es un dato que NO debes compartir en redes sociales?',
      opciones: ['Tu dibujo favorito', 'La dirección de tu casa', 'Tu canción preferida'],
      correcta: 1,
      explicacion: 'Tu dirección, escuela o contraseñas son datos personales: guárdalos.',
    },
  ],

  paz: [
    {
      pregunta: '¿Qué hace una persona mediadora?',
      opciones: [
        'Decide quién gana la pelea',
        'Ayuda a que dos personas dialoguen y lleguen a un acuerdo, sin tomar partido',
        'Castiga a quien empezó',
      ],
      correcta: 1,
      explicacion: 'Mediar es ayudar a dialogar. Las personas en conflicto deciden la solución.',
    },
    {
      pregunta: '¿Qué es la escucha activa?',
      opciones: [
        'Poner atención, no interrumpir y repetir lo que entendiste',
        'Escuchar música mientras te hablan',
        'Esperar tu turno para contestar rápido',
      ],
      correcta: 0,
      explicacion: 'Cuando alguien se siente escuchado, es más fácil llegar a un acuerdo.',
    },
    {
      pregunta: '¿Cuál de estas frases ayuda a resolver un conflicto?',
      opciones: ['"Tú siempre lo arruinas todo"', '"Yo me sentí triste cuando pasó eso"', '"No te voy a hablar nunca"'],
      correcta: 1,
      explicacion: 'Hablar de cómo te sientes, sin culpar, abre la puerta al diálogo.',
    },
    {
      pregunta: '¿Cómo se llama el Objetivo de Desarrollo Sostenible 16?',
      opciones: ['Hambre cero', 'Paz, justicia e instituciones sólidas', 'Vida submarina'],
      correcta: 1,
      explicacion: 'El ODS 16 busca sociedades pacíficas, con justicia para todas las personas.',
    },
    {
      pregunta: 'Dos amigos quieren el mismo balón. ¿Cuál es una solución pacífica?',
      opciones: ['Que gane el más fuerte', 'Tomar turnos o jugar juntos', 'Esconder el balón para siempre'],
      correcta: 1,
      explicacion: 'Las soluciones donde las dos partes ganan son la base de la paz.',
    },
  ],

  educacion: [
    {
      pregunta: '¿Qué artículo de la Constitución habla del derecho a la educación?',
      opciones: ['Artículo 3', 'Artículo 100', 'Artículo 27'],
      correcta: 0,
      explicacion: 'El artículo 3 dice que toda persona tiene derecho a la educación.',
    },
    {
      pregunta: 'Según la ley, ¿hasta qué edad se es adolescente en México?',
      opciones: ['Hasta los 15 años', 'Hasta antes de cumplir 18 años', 'Hasta los 21 años'],
      correcta: 1,
      explicacion: 'Adolescentes son las personas de 12 años hasta antes de cumplir 18.',
    },
    {
      pregunta: '¿Tienes derecho a dar tu opinión en los asuntos que te afectan?',
      opciones: ['No, solo opinan los adultos', 'Sí, y debe tomarse en cuenta', 'Solo si sacas 10'],
      correcta: 1,
      explicacion: 'Niñas, niños y adolescentes tienen derecho a participar y a ser escuchados.',
    },
    {
      pregunta: '¿Puedes pedir información sobre en qué gasta el dinero tu municipio?',
      opciones: ['No, es secreto', 'Sí, es información pública', 'Solo si eres mayor de 30 años'],
      correcta: 1,
      explicacion: 'El acceso a la información pública es un derecho (Constitución, artículo 6).',
    },
    {
      pregunta: 'En tu escuela no dejan entrar a un compañero por su forma de hablar. ¿Qué es eso?',
      opciones: ['Discriminación', 'Una regla normal', 'Un juego'],
      correcta: 0,
      explicacion: 'Tratar mal o excluir a alguien por cómo es está prohibido (Constitución, artículo 1).',
    },
  ],

  reto: [
    {
      pregunta: 'Emergencia: alguien está herido. ¿Qué número marcas?',
      opciones: ['089', '911', '800'],
      correcta: 1,
      explicacion: '911 para emergencias; 089 para denuncias anónimas.',
    },
    {
      pregunta: '¿Cuál es una forma pacífica de resolver un conflicto?',
      opciones: ['Dialogar', 'Amenazar', 'Ignorar para siempre'],
      correcta: 0,
      explicacion: 'Dialogar permite que todas las partes expresen lo que necesitan.',
    },
    {
      pregunta: 'Un servidor público te pide dinero para hacer su trabajo. ¿Qué es?',
      opciones: ['Una propina normal', 'Corrupción', 'Un regalo'],
      correcta: 1,
      explicacion: 'Pedir dinero por hacer (o no hacer) su trabajo es corrupción y se puede denunciar.',
    },
    {
      pregunta: '¿Quién tiene derechos humanos?',
      opciones: ['Solo los adultos', 'Todas las personas', 'Solo quienes votan'],
      correcta: 1,
      explicacion: 'Los derechos humanos son de todas las personas, desde que nacen.',
    },
    {
      pregunta: 'Si algo en internet te hace sentir incómodo, ¿qué haces primero?',
      opciones: ['Seguir la conversación', 'Contarle a un adulto de confianza', 'Borrar tu cuenta y no decir nada'],
      correcta: 1,
      explicacion: 'Pedir ayuda no es exagerar: es cuidarte.',
    },
    {
      pregunta: '¿Para qué sirven las instituciones como la CNDH o la Fiscalía?',
      opciones: ['Para proteger derechos y procurar justicia', 'Para cobrar multas a estudiantes', 'Para organizar fiestas'],
      correcta: 0,
      explicacion: 'Las instituciones sólidas protegen tus derechos: ¡eso es el ODS 16!',
    },
  ],
}

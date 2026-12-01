/**
 * Preguntas para escribir.
 *   tipo 'completar': frase con espacios "___"; `respuestas` = palabras aceptadas
 *     por cada espacio (se comparan sin acentos ni mayúsculas).
 *   tipo 'abierta': se contesta con tus palabras. La IA revisa la idea con
 *     `ideaClave`; `ejemplo` es una buena respuesta para mostrar después.
 */
export const ABIERTAS = {
  decisiones: [
    {
      tipo: 'completar',
      frase: 'Antes de decidir: ___, piensa y decide.',
      respuestas: [['pausa', 'pausar', 'detente', 'para', 'respira']],
      pista: 'Es lo primero que haces: detenerte unos segundos.',
    },
    {
      tipo: 'completar',
      frase: 'Si alguien me presiona, puedo decir "___" con firmeza y respeto.',
      respuestas: [['no']],
      pista: 'Es una palabra muy corta.',
    },
    {
      tipo: 'abierta',
      pregunta: 'Tus amigos te retan a hacer algo peligroso. ¿Qué harías y por qué?',
      ideaClave: 'Decir que no o alejarse para cuidar su seguridad; pensar en las consecuencias o pedir ayuda a un adulto.',
      ejemplo: 'Les diría que no y me iría, porque mi seguridad es más importante que encajar.',
    },
    {
      tipo: 'abierta',
      pregunta: '¿A qué persona adulta de confianza le pedirías ayuda si no sabes qué hacer?',
      ideaClave: 'Nombra a una persona adulta de confianza (familiar, maestra, orientador, etc.). No debe dar datos personales como dirección o teléfono.',
      ejemplo: 'A mi mamá o a mi maestra, porque me escuchan y me pueden ayudar.',
    },
  ],

  desigualdad: [
    {
      tipo: 'completar',
      frase: 'Los derechos humanos son de ___ las personas.',
      respuestas: [['todas', 'todos', 'toda']],
      pista: 'No importa la edad, el origen ni la apariencia.',
    },
    {
      tipo: 'completar',
      frase: 'Dar a cada quien lo que necesita para tener las mismas oportunidades se llama ___.',
      respuestas: [['equidad']],
      pista: 'Se parece a "igualdad", pero no es lo mismo.',
    },
    {
      tipo: 'completar',
      frase: 'El artículo ___ de la Constitución prohíbe discriminar.',
      respuestas: [['1', 'uno', 'primero']],
      pista: 'Es el primer artículo.',
    },
    {
      tipo: 'abierta',
      pregunta: 'Escribe un ejemplo de discriminación y qué harías para ayudar.',
      ideaClave: 'Un ejemplo de tratar mal o excluir a alguien por cómo es (género, color, lengua, discapacidad, dinero) y una acción para ayudar (apoyar, incluir, avisar a un adulto o institución).',
      ejemplo: 'Que no dejen jugar a una niña por ser niña. Yo la invitaría a jugar y le avisaría a la maestra.',
    },
  ],

  aplicadas: [
    {
      tipo: 'completar',
      frase: 'Antes de juzgar, un buen juez escucha a las ___ partes.',
      respuestas: [['dos', '2', 'ambas']],
      pista: 'Cuántas versiones hay en un conflicto entre dos personas.',
    },
    {
      tipo: 'completar',
      frase: 'Si cometo un error, lo responsable es aceptarlo y ___ el daño.',
      respuestas: [['reparar', 'arreglar', 'reponer', 'corregir']],
      pista: 'Buscar cómo arreglar lo que salió mal.',
    },
    {
      tipo: 'abierta',
      pregunta: 'Rompiste sin querer algo de un compañero. ¿Qué harías?',
      ideaClave: 'Aceptar lo que pasó, pedir perdón y buscar cómo reparar o reponer el daño.',
      ejemplo: 'Le pediría perdón, le diría la verdad y buscaría cómo reponérselo.',
    },
    {
      tipo: 'abierta',
      pregunta: '¿Por qué es importante escuchar a todas las personas antes de decidir quién tiene la razón?',
      ideaClave: 'Para conocer toda la historia, no juzgar sin pruebas y decidir con justicia.',
      ejemplo: 'Porque si solo escucho a uno, puedo culpar a alguien inocente. Escuchar a todos es más justo.',
    },
  ],

  // Zona 4: preguntas de rellenar espacios pequeños
  civicas: [
    {
      tipo: 'completar',
      frase: 'Los colores de la Bandera son verde, ___ y rojo.',
      respuestas: [['blanco']],
      pista: 'Es el color de en medio, donde va el Escudo.',
    },
    {
      tipo: 'completar',
      frase: 'El Día de la Bandera es el 24 de ___.',
      respuestas: [['febrero']],
      pista: 'Es el segundo mes del año.',
    },
    {
      tipo: 'completar',
      frase: 'Durante el Himno Nacional nos ponemos de pie y en posición de ___.',
      respuestas: [['firmes', 'firme']],
      pista: 'Derechos y sin movernos.',
    },
    {
      tipo: 'completar',
      frase: 'La escolta tiene ___ integrantes.',
      respuestas: [['6', 'seis']],
      pista: 'Comandante, abanderado, 2 guardias y 2 retaguardias.',
    },
    {
      tipo: 'completar',
      frase: 'Para emergencias marco al ___ y para denunciar sin dar mi nombre al ___.',
      respuestas: [['911'], ['089']],
      pista: 'Uno empieza con 9 y el otro con 0.',
    },
    {
      tipo: 'completar',
      frase: 'Se puede votar desde los ___ años con la credencial del ___.',
      respuestas: [['18', 'dieciocho'], ['ine']],
      pista: 'Es la mayoría de edad · El instituto electoral tiene tres letras.',
    },
    {
      tipo: 'abierta',
      pregunta: 'Escribe una acción cívica que puedas hacer esta semana en tu casa, escuela o colonia.',
      ideaClave: 'Una acción concreta de respeto, cuidado de lo público o participación (no tirar basura, respetar la fila, ayudar, reciclar, cuidar el parque, etc.).',
      ejemplo: 'Recoger la basura del parque y tirarla en su lugar.',
    },
  ],
}

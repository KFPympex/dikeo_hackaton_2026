/**
 * Historia ramificada de "¿Qué harías tú?".
 * Cada nodo tiene texto y opciones. Una opción apunta a otro nodo (`ir`)
 * y suma puntos (`puntos`: 0, 1 o 2). Los nodos con `final` terminan el juego.
 *
 * Para crear más historias, copien este formato en otro archivo
 * y cambien el import en QueHariasTu.jsx.
 */
export const HISTORIA = {
  titulo: 'El lonche de Leo',
  inicio: 'inicio',
  puntosMax: 6,
  nodos: {
    inicio: {
      icono: 'School',
      texto:
        'En el recreo ves que un grupo le quita el lonche a Leo, un compañero nuevo, y se burlan de él. Ya pasó la semana pasada también.',
      opciones: [
        { texto: 'Me río con ellos para no quedar mal', ir: 'reir', puntos: 0 },
        { texto: 'Me acerco a Leo y le pregunto si está bien', ir: 'apoyo', puntos: 2 },
        { texto: 'Les grito y los amenazo', ir: 'pelea', puntos: 0 },
      ],
    },
    reir: {
      icono: 'Meh',
      texto: 'Leo te mira y se va solo. Al día siguiente no quiere venir a la escuela. ¿Qué haces ahora?',
      opciones: [
        { texto: 'Nada, no es mi problema', ir: 'final_malo', puntos: 0 },
        { texto: 'Le pido una disculpa y le ofrezco juntarnos en el recreo', ir: 'apoyo', puntos: 1 },
      ],
    },
    pelea: {
      icono: 'Angry',
      texto: 'Se arma una discusión y casi terminan a golpes. Un prefecto los separa a todos. ¿Qué le dices?',
      opciones: [
        { texto: 'Que ellos empezaron y que se lo merecían', ir: 'final_regular', puntos: 0 },
        { texto: 'Le explico con calma lo que le están haciendo a Leo desde hace días', ir: 'reporte', puntos: 2 },
      ],
    },
    apoyo: {
      icono: 'Handshake',
      texto: 'Leo te cuenta que pasa seguido y que tiene miedo de decirlo. ¿Qué le propones?',
      opciones: [
        { texto: 'Acompañarlo a hablar con un maestro de confianza u orientación', ir: 'reporte', puntos: 2 },
        { texto: 'Que mejor no diga nada para no empeorar las cosas', ir: 'final_regular', puntos: 0 },
      ],
    },
    reporte: {
      icono: 'Megaphone',
      texto: 'La orientadora los escucha. Propone una mediación con el grupo y avisar a las familias. ¿Qué haces?',
      opciones: [
        { texto: 'Participo en la mediación y cuento lo que vi, con respeto', ir: 'final_bueno', puntos: 2 },
        { texto: 'Prefiero no involucrarme más', ir: 'final_regular', puntos: 1 },
      ],
    },
    final_bueno: {
      final: true,
      icono: 'Bird',
      texto:
        'En la mediación el grupo reconoce el daño y se compromete a parar. Leo ya tiene amigos. Romper el silencio y buscar ayuda fue clave.',
    },
    final_regular: {
      final: true,
      icono: 'CircleHelp',
      texto:
        'La situación se calma un tiempo, pero el problema sigue. El acoso escolar se detiene cuando alguien habla con un adulto de confianza.',
    },
    final_malo: {
      final: true,
      icono: 'HeartCrack',
      texto:
        'Leo se siente solo y el acoso continúa. Quedarse callado también es una decisión. Siempre puedes cambiarla y buscar ayuda.',
    },
  },
}

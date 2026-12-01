/**
 * Pares del juego "Emparejar cartas": una situación y la decisión responsable.
 * `porque` aparece al encontrar el par (así también enseña).
 */
export const PARES = {
  aplicadas: {
    titulo: 'Decisiones aplicadas',
    pares: [
      {
        icono: 'Key',
        situacion: 'Un amigo te pide tu contraseña',
        decision: 'No la compartes con nadie',
        porque: 'Tu contraseña protege tu privacidad. Ni los mejores amigos necesitan saberla.',
      },
      {
        icono: 'Frown',
        situacion: 'Molestan a un compañero todos los días',
        decision: 'Lo apoyas y avisas a un adulto',
        porque: 'Acompañar y pedir ayuda a una persona adulta detiene el acoso sin ponerte en riesgo.',
      },
      {
        icono: 'Smartphone',
        situacion: 'Un desconocido te escribe y pide fotos',
        decision: 'No respondes, lo bloqueas y lo cuentas',
        porque: 'Bloquear y contarlo a alguien de confianza te cuida. No es tu culpa y no estás solo.',
      },
      {
        icono: 'Angry',
        situacion: 'Te enojas muchísimo con alguien',
        decision: 'Respiras y hablas cuando estés en calma',
        porque: 'Tomarte un respiro evita decir o hacer cosas que después lamentes.',
      },
      {
        icono: 'TriangleAlert',
        situacion: 'Te retan a hacer algo peligroso',
        decision: 'Dices "no" con firmeza y te alejas',
        porque: 'Decir no a tiempo protege tu cuerpo y tu seguridad. Un verdadero amigo lo entiende.',
      },
      {
        icono: 'Wallet',
        situacion: 'Encuentras una cartera tirada',
        decision: 'La entregas a un adulto o autoridad',
        porque: 'Devolver lo que no es tuyo es actuar con honestidad y respeto por los demás.',
      },
    ],
  },
}

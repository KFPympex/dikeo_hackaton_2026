/**
 * Tarjetas de "Correcto o Incorrecto".
 *   respuesta: 'derecho' = correcto (se respeta el derecho) | 'chueco' = incorrecto (se viola)
 * Pareja D: revisen las explicaciones con las fuentes del corpus legal.
 */
export const TARJETAS = [
  {
    id: 1,
    situacion: 'Un maestro toma tu celular sin permiso y se pone a leer tus mensajes frente al grupo.',
    respuesta: 'chueco',
    explicacion: 'Tienes derecho a la privacidad. Revisar tus comunicaciones sin tu permiso ni orden de una autoridad competente la viola.',
  },
  {
    id: 2,
    situacion: 'En tu municipio publicas una crítica respetuosa sobre una obra pública mal hecha.',
    respuesta: 'derecho',
    explicacion: 'Es tu libertad de expresión. Puedes opinar sobre asuntos públicos sin ser castigado por ello.',
  },
  {
    id: 3,
    situacion: 'No te dejan entrar a la escuela por tu color de piel o por tu forma de hablar.',
    respuesta: 'chueco',
    explicacion: 'Nadie puede discriminarte por tu origen, apariencia, idioma o condición. Eso viola tu derecho a la igualdad.',
  },
  {
    id: 4,
    situacion: 'Pides información sobre en qué gasta dinero tu municipio y te responden con los datos.',
    respuesta: 'derecho',
    explicacion: 'Tienes derecho de acceso a la información pública. Las autoridades deben responderte.',
  },
  {
    id: 5,
    situacion: 'Un policía te detiene en la calle, no se identifica y no te dice por qué.',
    respuesta: 'chueco',
    explicacion: 'La autoridad debe identificarse y explicarte el motivo. Nadie puede ser molestado sin fundamento legal.',
  },
  {
    id: 6,
    situacion: 'En una escuela pública te condicionan tu boleta a que pagues una "cuota".',
    respuesta: 'chueco',
    explicacion: 'La educación pública es gratuita. Las cuotas son voluntarias y no pueden condicionar tus documentos ni servicios.',
  },
  {
    id: 7,
    situacion: 'Tu escuela organiza una votación para elegir a la sociedad de alumnos y todos pueden participar.',
    respuesta: 'derecho',
    explicacion: 'Tienes derecho a participar y a ser escuchado en los asuntos que te afectan.',
  },
  {
    id: 8,
    situacion: 'En tu trabajo de medio tiempo te obligan a quedarte horas extra sin pagarte.',
    respuesta: 'chueco',
    explicacion: 'El trabajo debe pagarse. Las horas extra no pagadas violan tus derechos laborales.',
  },
]

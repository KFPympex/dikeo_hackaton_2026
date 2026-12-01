/**
 * CAMINO CONSCIENTE (RPG Didáctico) — 8 situaciones sobre el Derecho a Decisiones Conscientes.
 * Cada escena incluye:
 * - derecho: el derecho humano que se ejerce o protege en esa situación.
 * - pistasMapa: 2 puntos de reflexión en el mapa que enseñan herramientas prácticas al caminar por ellos.
 * - opciones: cada camino tiene un resumen reflexivo al pararte encima antes de confirmar, y una lectura educativa después.
 * - tip: consejo concreto para la vida real al superar la escena.
 * - puzzle: mini reto interactivo para poner en práctica la decisión consciente.
 */

export const ESCENAS = [
  {
    id: 'patio',
    derecho: 'Derecho a la integridad personal y a decidir sin presión',
    tip: 'Regla de los 3 pasos: Pausa 5 segundos, evalúa si hay riesgo real y di "NO" con firmeza sin necesidad de justificarte.',
    pistasMapa: [
      { id: 'p1', x: 21, y: 42, titulo: 'Pausa ante la presión', texto: 'Cuando alguien dice "todos ya lo hicieron", busca que actúes rápido sin pensar en las consecuencias.' },
      { id: 'p2', x: 43, y: 55, titulo: 'Tu valor no depende de likes', texto: 'Una amistad real nunca te pide poner en riesgo tu cuerpo o tu seguridad.' },
    ],
    dialogo: [
      { q: 'yo', t: 'Hoy tengo que tomar varias decisiones importantes. Voy a observar, reflexionar y elegir con conciencia.' },
      { q: 'npc', t: '¡Ey! Sube a la azotea y grábate haciendo el reto. ¡Todos ya lo hicieron!' },
      { q: 'yo', t: 'Mmm… siento presión, pero mi seguridad va primero. Voy a revisar los caminos antes de decidir.' },
    ],
    opciones: [
      { id: 'reto', titulo: 'Subir al reto', resumen: 'Aceptar el reto peligroso en la azotea para que te graben.', icono: 'Building2', pensar: ['Video', 'Siren', 'HeartCrack'], buena: false, lectura: 'Hacer algo riesgoso solo por aprobación del grupo no es decidir: es obedecer la presión.' },
      { id: 'salir', titulo: 'Ir al salón', resumen: 'Decir "no" con calma y alejarte hacia un lugar seguro.', icono: 'School', pensar: ['Hand', 'Brain', 'Sun'], buena: true, lectura: '¡Excelente! Decir "no" y alejarte a tiempo protege tu integridad y ejerce tu autonomía.' },
      { id: 'burla', titulo: 'Reírse igual', resumen: 'Reírte del reto para encajar con el grupo.', icono: 'Laugh', pensar: ['Laugh', 'Frown', 'HeartCrack'], buena: false, lectura: 'Reírte para encajar valida la presión y puede hacer que alguien más salga lastimado.' },
      { id: 'presionar', titulo: 'Retar a otro', resumen: 'Señalar a otro compañero para que suba en tu lugar.', icono: 'Megaphone', pensar: ['Megaphone', 'Siren', 'HeartCrack'], buena: false, lectura: 'Pasarle la presión a otra persona la pone en peligro y vulnera sus derechos.' },
    ],
    puzzle: {
      tipo: 'frase',
      icono: 'MessageCircle',
      pista: 'Arma una respuesta asertiva para defender tu decisión',
      slots: [
        { opciones: ['Prefiero no hacerlo,', '¡Dale, lo hago!', 'Eres un cobarde,'], correcta: 0 },
        { opciones: ['y me voy al salón.', 'pero no le cuentes a nadie.', 'si me aplauden.'], correcta: 0 },
      ],
    },
  },
  {
    id: 'celular',
    derecho: 'Derecho a la privacidad y protección de datos personales',
    tip: 'Nunca compartas ubicación en tiempo real, contraseñas o fotos privadas con desconocidos; bloquea y avisa a un adulto de confianza.',
    pistasMapa: [
      { id: 'p1', x: 21, y: 42, titulo: 'Huella digital', texto: 'Lo que envías o publicas en internet deja de estar bajo tu control en segundos.' },
      { id: 'p2', x: 43, y: 55, titulo: 'Consentimiento digital', texto: 'No estás obligada a ser amable con alguien que insiste en pedirte datos privados.' },
    ],
    dialogo: [
      { q: 'npc', t: 'Alguien que no conozco me pide mi ubicación y una foto, y no deja de insistir…' },
      { q: 'yo', t: 'Tranquilo. Vamos a decidir con calma cómo proteger tus datos personales.' },
    ],
    opciones: [
      { id: 'ubicacion', titulo: 'Enviar ubicación', resumen: 'Mandar tu ubicación exacta para que deje de insistir.', icono: 'MapPin', pensar: ['MapPin', 'Eye', 'Frown'], buena: false, lectura: 'Compartir tu ubicación o fotos con desconocidos te quita el control de tu seguridad.' },
      { id: 'bloquear', titulo: 'Bloquear y cuidar', resumen: 'Bloquear al contacto, no enviar nada y avisar a alguien de confianza.', icono: 'ShieldCheck', pensar: ['Ban', 'Lock', 'Sun'], buena: true, lectura: '¡Correcto! Bloquear, reportar y pedir apoyo protege tu intimidad y tus datos.' },
      { id: 'amable', titulo: 'Seguir chateando', resumen: 'Seguir respondiendo mensajes para no parecer grosera.', icono: 'MessageCircle', pensar: ['MessageCircle', 'Camera', 'Frown'], buena: false, lectura: 'Ser amable no te obliga a mantener contacto con alguien que te hace sentir incómoda.' },
      { id: 'publicar', titulo: 'Subir en público', resumen: 'Publicar tus fotos y datos en tu perfil abierto.', icono: 'Globe', pensar: ['Globe', 'Eye', 'Frown'], buena: false, lectura: 'Publicar información personal de forma abierta te expone ante cualquier persona.' },
    ],
    puzzle: {
      tipo: 'interruptores',
      icono: 'Lock',
      pista: 'Configura la privacidad de tu cuenta de forma segura',
      items: [
        { icono: 'Lock', texto: 'Perfil privado', objetivo: true },
        { icono: 'MapPin', texto: 'Mostrar ubicación', objetivo: false },
        { icono: 'Camera', texto: 'Fotos públicas', objetivo: false },
        { icono: 'MessageCircle', texto: 'Mensajes de desconocidos', objetivo: false },
      ],
    },
  },
  {
    id: 'rumor',
    derecho: 'Derecho a una vida libre de violencia digital y a la dignidad',
    tip: 'Si ves ciberacoso: no reenvíes, guarda evidencia si es necesario, acompaña a quien lo sufre y repórtalo.',
    pistasMapa: [
      { id: 'p1', x: 21, y: 42, titulo: 'El efecto cadena', texto: 'Reenviar una burla multiplica el daño aunque tú no hayas tomado la captura.' },
      { id: 'p2', x: 44, y: 56, titulo: 'Empatía activa', texto: 'Acompañar a quien está siendo atacada reduce el impacto emocional del acoso.' },
    ],
    dialogo: [
      { q: 'npc', t: 'Subieron una captura mía al grupo y todos se ríen… me siento fatal.' },
      { q: 'yo', t: 'Esto no puede seguir creciendo. Tengo que decidir cómo frenar el rumor y apoyar.' },
    ],
    opciones: [
      { id: 'reenviar', titulo: 'Reenviar burla', resumen: 'Compartir la captura en otro grupo para ver qué dicen.', icono: 'Send', pensar: ['Send', 'Frown', 'HeartCrack'], buena: false, lectura: 'Reenviar una burla te vuelve parte de la violencia digital, aunque "todos lo hagan".' },
      { id: 'acompanar', titulo: 'Apoyar a Ana', resumen: 'No difundir el rumor, acompañar a Ana y frenar la cadena.', icono: 'HeartHandshake', pensar: ['Handshake', 'Heart', 'Sprout'], buena: true, lectura: '¡Gran decisión! No difundir agresiones y apoyar a la persona afectada cambia la historia.' },
      { id: 'ignorar', titulo: 'Ignorar todo', resumen: 'Ponerse audífonos y hacer como si nada pasara.', icono: 'EyeOff', pensar: ['EyeOff', 'Frown', 'Cloud'], buena: false, lectura: 'Mirar a otro lado también es una decisión y deja sola a la persona que sufre acoso.' },
    ],
    puzzle: {
      tipo: 'atrapar',
      icono: 'Send',
      pista: 'Toca y borra los mensajes antes de que se propaguen',
      total: 8,
      meta: 6,
    },
  },
  {
    id: 'salud',
    derecho: 'Derecho a la salud y a información científica confiable',
    tip: 'Antes de seguir un consejo de salud en redes, verifica quién lo respalda y consulta con profesionales médicos.',
    pistasMapa: [
      { id: 'p1', x: 21, y: 42, titulo: 'Fama ≠ Ciencia', texto: 'Que un influencer tenga millones de seguidores no significa que sepa de medicina.' },
      { id: 'p2', x: 44, y: 56, titulo: 'Fuentes confiables', texto: 'Tienes derecho a recibir orientación clara, gratuita y científica sobre tu salud.' },
    ],
    dialogo: [
      { q: 'npc', t: '¡Prueba este producto! Un influencer dice que cura todo en 3 días.' },
      { q: 'yo', t: 'Mi salud es seria… necesito verificar si esto es real o un engaño.' },
    ],
    opciones: [
      { id: 'milagro', titulo: 'Producto milagro', resumen: 'Comprar y tomar el frasco sin respaldo médico.', icono: 'FlaskConical', pensar: ['FlaskConical', 'Frown', 'Banknote'], buena: false, lectura: 'Tener muchos seguidores no vuelve cierto un consejo de salud y puede dañar tu cuerpo.' },
      { id: 'clinica', titulo: 'Ir a consulta', resumen: 'Acudir con un profesional de salud para informarte bien.', icono: 'Stethoscope', pensar: ['Stethoscope', 'Lightbulb', 'Heart'], buena: true, lectura: '¡Decisión informada! Tienes derecho a información científica para decidir sobre tu cuerpo.' },
      { id: 'rumor', titulo: 'Creer rumores', resumen: 'Hacer caso a lo que escuchaste en el pasillo.', icono: 'MessagesSquare', pensar: ['MessagesSquare', 'Pregunta', 'Frown'], buena: false, lectura: 'Los rumores de pasillo no sustituyen el diagnóstico de una persona profesional.' },
      { id: 'adivinar', titulo: 'Elegir al azar', resumen: 'Probar cualquier remedio a ver si funciona.', icono: 'Dices', pensar: ['Dices', 'Pregunta', 'Frown'], buena: false, lectura: 'Decidir al azar sobre tu salud es dejar tu bienestar a la suerte.' },
    ],
    puzzle: {
      tipo: 'clasificar',
      icono: 'FlaskConical',
      pista: 'Distingue qué es un dato confiable y qué es un mito',
      etiquetas: { si: 'Dato', no: 'Mito' },
      items: [
        { texto: 'Un producto sin respaldo médico puede curar cualquier cosa.', esSi: false },
        { texto: 'Un profesional de salud puede orientarme con información confiable.', esSi: true },
        { texto: 'Si muchas personas lo dicen en redes, ya es verdad.', esSi: false },
      ],
    },
  },
  {
    id: 'asamblea',
    derecho: 'Derecho a la participación y a ser escuchada',
    tip: 'Participar con respeto, ideas claras y trabajo en equipo hace que tu voz cuente en tu escuela y comunidad.',
    pistasMapa: [
      { id: 'p1', x: 21, y: 42, titulo: 'Tu opinión cuenta', texto: 'Las niñas, niños y jóvenes tienen derecho a opinar sobre las reglas que les afectan.' },
      { id: 'p2', x: 44, y: 56, titulo: 'Diálogo con propuestas', texto: 'Explicar tus argumentos con respeto abre puertas; gritar las cierra.' },
    ],
    dialogo: [
      { q: 'npc', t: 'Vamos a cambiar las reglas de la escuela. ¿Alguien quiere proponer algo?' },
      { q: 'yo', t: 'Tengo una idea justa para todas y todos… aunque me dé nervio hablar.' },
    ],
    opciones: [
      { id: 'proponer', titulo: 'Alzar la voz', resumen: 'Levantar la mano y presentar una propuesta respetuosa.', icono: 'Hand', pensar: ['Hand', 'Mic', 'Sun'], buena: true, lectura: '¡Así se participa! Expresar propuestas con respeto es ejercer tu derecho a ser escuchada.' },
      { id: 'callar', titulo: 'Quedarme callada', resumen: 'Guardar silencio y dejar que otros decidan por ti.', icono: 'MicOff', pensar: ['MicOff', 'Cloud', 'Moon'], buena: false, lectura: 'Si guardas silencio por miedo, otras personas tomarán decisiones sin considerar tus necesidades.' },
      { id: 'gritar', titulo: 'Gritar sin diálogo', resumen: 'Enojarte y gritar interrumpiendo a los demás.', icono: 'Flame', pensar: ['Flame', 'Ban', 'CloudLightning'], buena: false, lectura: 'Gritar o agredir rompe el diálogo; las ideas se defienden con argumentos.' },
    ],
    puzzle: {
      tipo: 'orden',
      icono: 'Vote',
      pista: 'Ordena los pasos para presentar una buena propuesta',
      pasos: [
        { icono: 'Pencil', texto: 'Escribir mi idea' },
        { icono: 'Users', texto: 'Sumar apoyo' },
        { icono: 'Hand', texto: 'Presentarla' },
      ],
    },
  },
  {
    id: 'amistad',
    derecho: 'Derecho a la autonomía y a poner límites sanos',
    tip: 'El chantaje ("si me quisieras harías esto") no es amistad ni cariño. Decir NO protege tu dignidad.',
    pistasMapa: [
      { id: 'p1', x: 21, y: 42, titulo: 'Señal de alerta', texto: 'Si alguien usa culpa o miedo para que cedas, está ejerciendo chantaje emocional.' },
      { id: 'p2', x: 44, y: 56, titulo: 'Límites sanos', texto: 'Puedes querer a alguien y al mismo tiempo decirle "no" a lo que invade tu privacidad.' },
    ],
    dialogo: [
      { q: 'npc', t: 'Si de verdad fueras mi amiga, me darías tu contraseña.' },
      { q: 'yo', t: 'La amistad se basa en respeto, no en control. ¿Qué decido?' },
    ],
    opciones: [
      { id: 'dar', titulo: 'Dar contraseña', resumen: 'Entregar tu clave para evitar que se enoje contigo.', icono: 'KeyRound', pensar: ['KeyRound', 'Frown', 'CloudRain'], buena: false, lectura: 'Ceder por culpa o miedo no es confianza: es chantaje emocional.' },
      { id: 'limite', titulo: 'Poner un límite', resumen: 'Decir con respeto que tu privacidad no se negocia.', icono: 'TrafficCone', pensar: ['TrafficCone', 'Handshake', 'Heart'], buena: true, lectura: '¡Muy bien! Poner límites claros con respeto fortalece relaciones sanas.' },
      { id: 'vengar', titulo: 'Enojarse y pelear', resumen: 'Responder con gritos y enojo.', icono: 'Flame', pensar: ['Flame', 'KeyRound', 'Zap'], buena: false, lectura: 'Responder al control con pelea empeora el conflicto sin resolver el límite.' },
      { id: 'pedir', titulo: 'Pedir la suya', resumen: 'Exigirle su contraseña también para "quedar iguales".', icono: 'Repeat', pensar: ['Repeat', 'Frown', 'CloudRain'], buena: false, lectura: 'Intercambiar contraseñas para vigilarse mantiene una relación de control.' },
    ],
    puzzle: {
      tipo: 'frase',
      icono: 'MessageCircle',
      pista: 'Construye una frase firme y respetuosa para poner tu límite',
      slots: [
        { opciones: ['Te aprecio,', 'Si no me la das,', 'Haz lo que digo,'], correcta: 0 },
        { opciones: ['pero mi contraseña es privada.', 'por eso te la doy.', 'y tú me debes la tuya.'], correcta: 0 },
      ],
    },
  },
  {
    id: 'futuro',
    derecho: 'Derecho al libre desarrollo y a elegir tu proyecto de vida',
    tip: 'Escuchar consejos es útil, pero tu vocación y futuro deben basarse en tus intereses, talentos e información real.',
    pistasMapa: [
      { id: 'p1', x: 21, y: 42, titulo: 'Sin estereotipos', texto: 'Ninguna profesión o sueño pertenece a un género o a lo que "todos hacen".' },
      { id: 'p2', x: 44, y: 56, titulo: 'Decisión propia', texto: 'Investigar planes de estudio y hablar con orientadores te da libertad para elegir.' },
    ],
    dialogo: [
      { q: 'npc', t: 'Esa carrera no es para ti. Mejor estudia lo que todos eligen.' },
      { q: 'yo', t: 'Es mi proyecto de vida. Quiero decidir informada y sin prejuicios.' },
    ],
    opciones: [
      { id: 'obedecer', titulo: 'Seguir a todos', resumen: 'Elegir lo mismo que los demás sin cuestionar qué te gusta.', icono: 'Frown', pensar: ['Frown', 'GraduationCap', 'Cloud'], buena: false, lectura: 'Seguir el camino de otros sin pensar en tus metas apaga tus propios talentos.' },
      { id: 'investigar', titulo: 'Explorar opciones', resumen: 'Investigar carreras, hablar con orientadores y decidir por ti.', icono: 'Telescope', pensar: ['Search', 'Compass', 'Sun'], buena: true, lectura: '¡Gran paso! Tienes derecho a construir tu proyecto de vida con información y libertad.' },
      { id: 'rendirse', titulo: 'Dejar de soñar', resumen: 'Rendirse por un comentario negativo.', icono: 'Moon', pensar: ['Moon', 'Cloud', 'Frown'], buena: false, lectura: 'Dejar de intentar por un prejuicio es permitir que otros decidan tu futuro.' },
    ],
    puzzle: {
      tipo: 'orden',
      icono: 'Compass',
      pista: 'Ordena los pasos para construir tu proyecto de vida',
      pasos: [
        { icono: 'Search', texto: 'Investigar opciones' },
        { icono: 'MessagesSquare', texto: 'Platicar con alguien de confianza' },
        { icono: 'Compass', texto: 'Decidir yo' },
      ],
    },
  },
  {
    id: 'comedor',
    derecho: 'Derecho a un entorno escolar seguro y solidario',
    tip: 'Ante el acoso escolar: acompaña a la víctima, no uses violencia y busca apoyo inmediato en un adulto de confianza.',
    pistasMapa: [
      { id: 'p1', x: 21, y: 42, titulo: 'Testigo activo', texto: 'El acoso continúa cuando quienes lo ven prefieren mirar hacia otro lado.' },
      { id: 'p2', x: 44, y: 56, titulo: 'Red de apoyo', texto: 'Acudir con una maestra, orientador o autoridad escolar detiene el problema de forma segura.' },
    ],
    dialogo: [
      { q: 'npc', t: 'Unos chicos me quitan mi lonche todos los días y me da miedo decirlo…' },
      { q: 'yo', t: 'No estás solo. Vamos a tomar la decisión correcta para ayudarte.' },
    ],
    opciones: [
      { id: 'ignorar2', titulo: 'Mirar a otro lado', resumen: 'Seguir caminando porque "no es tu problema".', icono: 'EyeOff', pensar: ['EyeOff', 'Frown', 'Cloud'], buena: false, lectura: 'No hacer nada permite que la injusticia siga ocurriendo todos los días.' },
      { id: 'apoyar', titulo: 'Pedir apoyo adulto', resumen: 'Acompañar a tu compañero y avisar a una maestra o adulto.', icono: 'UserCheck', pensar: ['Handshake', 'UserCheck', 'Sprout'], buena: true, lectura: '¡Decisión solidaria! Acompañar y acudir a un canal seguro protege a toda la comunidad.' },
      { id: 'pelear', titulo: 'Pelear a golpes', resumen: 'Confrontar a golpes a quienes quitan el lonche.', icono: 'Swords', pensar: ['Swords', 'Zap', 'Siren'], buena: false, lectura: 'Responder con violencia física pone en riesgo a todos y no soluciona el acoso.' },
    ],
    puzzle: {
      tipo: 'clasificar',
      icono: 'Handshake',
      pista: 'Identifica qué acciones ayudan y cuáles empeoran el acoso',
      etiquetas: { si: 'Ayuda', no: 'Empeora' },
      items: [
        { texto: 'Reírme con los demás para no quedar mal.', esSi: false },
        { texto: 'Avisar a una persona adulta de confianza.', esSi: true },
        { texto: 'Acompañar a quien lo está viviendo.', esSi: true },
      ],
    },
  },
]

/** Mundo del RPG (porcentajes del escenario; y medido desde abajo). */
export const START = { x: 10, y: 42 }
export const NPC_POS = { x: 32, y: 42 }
export const LIMITES = { xMin: 5, xMax: 94, yMin: 10, yMax: 76 }

/** Coordenadas exactas de las casillas en cada uno de los 8 mapas ilustrados. */
export const POS_FIJAS = {
  patio: {
    burla: { x: 57, y: 69 },
    presionar: { x: 85, y: 64 },
    salir: { x: 81, y: 33 },
    reto: { x: 57, y: 16 },
  },
  celular: {
    bloquear: { x: 57, y: 69 },
    publicar: { x: 85, y: 64 },
    amable: { x: 79, y: 33 },
    ubicacion: { x: 57, y: 16 },
  },
  rumor: {
    acompanar: { x: 57, y: 69 },
    ignorar: { x: 82, y: 45 },
    reenviar: { x: 57, y: 16 },
  },
  salud: {
    rumor: { x: 57, y: 69 },
    adivinar: { x: 81, y: 62 },
    clinica: { x: 76, y: 30 },
    milagro: { x: 56, y: 12 },
  },
  asamblea: {
    gritar: { x: 57, y: 68 },
    proponer: { x: 78, y: 44 },
    callar: { x: 56, y: 16 },
  },
  amistad: {
    pedir: { x: 57, y: 69 },
    dar: { x: 85, y: 63 },
    limite: { x: 81, y: 33 },
    vengar: { x: 57, y: 16 },
  },
  futuro: {
    investigar: { x: 57, y: 69 },
    rendirse: { x: 85, y: 63 },
    obedecer: { x: 57, y: 16 },
  },
  comedor: {
    pelear: { x: 57, y: 69 },
    ignorar2: { x: 85, y: 63 },
    apoyar: { x: 57, y: 16 },
  },
}

/** Casillas de decisión conectadas por caminos reales (evitando la cruceta en la esquina inferior derecha). */
export const SLOTS = {
  2: [
    { x: 64, y: 64 },
    { x: 64, y: 20 },
  ],
  3: [
    { x: 58, y: 68 },
    { x: 82, y: 46 },
    { x: 58, y: 18 },
  ],
  4: [
    { x: 57, y: 69 },
    { x: 85, y: 64 },
    { x: 80, y: 33 },
    { x: 57, y: 16 },
  ],
}

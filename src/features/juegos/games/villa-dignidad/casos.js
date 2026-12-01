// ==========================================================
//  casos.js  -  TODOS los textos del juego (port de casos.py)
//  Para agregar un NPC nuevo, copien un bloque { ... } de CASOS.
//  Minijuegos: "atrapa" (correcta/incorrectas), "elige" (correcta/
//  incorrectas) y "memorama" (pares).
// ==========================================================

export const CASOS = [
  {
    "id": "diego",
    "nombre": "Diego",
    "pos": [
      7,
      10
    ],
    "sprite": "diego",
    "problema": [
      "Diego: ...",
      "Diego: El prefecto no me deja entrar a la secundaria.",
      "Diego: Dice que con el pelo largo no paso, que me lo corte o no entro.",
      "Diego: Hoy tengo examen... ¿de verdad me pueden dejar sin clases por mi pelo?"
    ],
    "minijuego": "atrapa",
    "pregunta": "¿Qué derecho protege a Diego para poder entrar a clases?",
    "correcta": "Art. 3 - Derecho a la educación",
    "incorrectas": [
      "Art. 27 - Tierras y aguas",
      "Art. 130 - Iglesias",
      "Art. 73 - Facultades del Congreso"
    ],
    "derecho": "Art. 3 y Art. 1 de la Constitución",
    "explicacion": "Toda persona tiene derecho a la educación (Art. 3) y el Art. 1 prohíbe discriminar. Tu apariencia es parte de tu libre desarrollo de la personalidad: jueces federales ya resolvieron que obligar a cortarse el pelo para entrar a la escuela viola ese derecho.",
    "que_hacer": "Platica con tus papás o tutores, pidan por escrito el motivo y, si no te dejan entrar, presenten una queja.",
    "acudir": "CONAPRED o la Comisión de Derechos Humanos de tu estado",
    "gracias": [
      "Diego: ¡No sabía que la Constitución me protegía!",
      "Diego: Voy a hablar con mi mamá y con el director. ¡Gracias!"
    ],
    "insignia": "Educación para todos"
  },
  {
    "id": "kevin",
    "nombre": "Kevin",
    "pos": [
      25,
      11
    ],
    "sprite": "kevin",
    "problema": [
      "Kevin: Unos policías me pararon solo por traer paliacate y mochila.",
      "Kevin: Me quieren quitar el cel para revisar mis mensajes...",
      "Kevin: Y me dijeron que si no coopero 'me va a ir peor'. ¿Pueden hacer eso?"
    ],
    "minijuego": "elige",
    "pregunta": "¿Qué artículo dice que nadie puede ser molestado sin un motivo legal?",
    "correcta": "Art. 16 - Nadie puede ser molestado sin orden fundada y motivada",
    "incorrectas": [
      "Art. 4 - Derecho a la protección de la salud",
      "Art. 9 - Derecho de reunión"
    ],
    "derecho": "Art. 16 de la Constitución",
    "explicacion": "El Art. 16 dice que nadie puede ser molestado en su persona, familia, domicilio, papeles o posesiones sin una orden de autoridad que explique el motivo legal. Además, tus comunicaciones privadas (como tus mensajes) son inviolables.",
    "que_hacer": "Mantén la calma y no te resistas. Pregunta con respeto el motivo, fíjate en el nombre, la placa y el número de patrulla, y anótalo.",
    "acudir": "Asuntos Internos de la policía o la Comisión de Derechos Humanos",
    "gracias": [
      "Kevin: Ok... calma, preguntar el motivo y anotar la placa.",
      "Kevin: Ya no me siento tan perdido. ¡Gracias, en serio!"
    ],
    "insignia": "Libertad y seguridad"
  },
  {
    "id": "lupita",
    "nombre": "Lupita",
    "pos": [
      15,
      11
    ],
    "sprite": "lupita",
    "problema": [
      "Lupita: Tengo 15 años y trabajo en esta tienda.",
      "Lupita: Entro a las 8 de la mañana y salgo a las 8 de la noche.",
      "Lupita: Ya casi no voy a la prepa... y el dueño dice que si me quejo, me corre."
    ],
    "minijuego": "memorama",
    "pregunta": "Une cada situación con lo que dice la ley",
    "pares": [
      [
        "Menores de 15 años",
        "No pueden trabajar"
      ],
      [
        "De 15 a 16 años",
        "Máximo 6 horas al día"
      ],
      [
        "Menores de 16 años",
        "Prohibido trabajar después de las 10 p.m."
      ]
    ],
    "derecho": "Art. 123 de la Constitución",
    "explicacion": "El Art. 123 prohíbe el trabajo de menores de 15 años. Si tienes entre 15 y 16, tu jornada máxima es de 6 horas, y antes de los 16 no puedes trabajar después de las 10 de la noche. El trabajo no debe quitarte el derecho a estudiar.",
    "que_hacer": "Platícalo con tu familia o un maestro de confianza. Pueden pedir orientación gratuita y denunciar al patrón.",
    "acudir": "Procuraduría Federal de la Defensa del Trabajo (PROFEDET) o el DIF",
    "gracias": [
      "Lupita: ¡¿12 horas?! Con razón ya no me daba tiempo de nada.",
      "Lupita: Voy a pedir ayuda. Mi escuela va primero. ¡Gracias!"
    ],
    "insignia": "Trabajo digno"
  },
  {
    "id": "mari",
    "nombre": "Doña Mari",
    "pos": [
      34,
      10
    ],
    "sprite": "mari",
    "problema": [
      "Doña Mari habla hñähñu (otomí). Su nieta te traduce:",
      "Nieta: En la clínica no quieren atender a mi abuelita.",
      "Nieta: Dicen que no le entienden y que regrese con alguien que hable bien español.",
      "Nieta: Pero le duele mucho el pecho... ¿qué hacemos?"
    ],
    "minijuego": "atrapa",
    "pregunta": "¿Qué derecho tiene Doña Mari en la clínica?",
    "correcta": "Art. 4 - Protección de la salud",
    "incorrectas": [
      "Art. 123 - Trabajo",
      "Art. 9 - Reunión",
      "Art. 35 - Derechos de la ciudadanía"
    ],
    "derecho": "Art. 4, Art. 2 y Art. 1 de la Constitución",
    "explicacion": "Toda persona tiene derecho a la protección de la salud (Art. 4). El Art. 2 reconoce a los pueblos indígenas y pide asegurar su acceso a los servicios de salud, y el Art. 1 prohíbe discriminar por origen étnico.",
    "que_hacer": "Pidan hablar con el responsable de la clínica y que se busque un intérprete. Si se niegan a atenderla, presenten una queja.",
    "acudir": "Comisión de Derechos Humanos de tu estado o CONAPRED",
    "gracias": [
      "Nieta: ¡Ya la van a atender! Nos consiguieron un intérprete.",
      "Doña Mari sonríe y te da las gracias en hñähñu."
    ],
    "insignia": "Salud sin discriminación"
  },
  {
    "id": "sofia",
    "nombre": "Sofía",
    "pos": [
      12,
      20
    ],
    "sprite": "sofia",
    "problema": [
      "Sofía: En mi colonia llevamos tres semanas sin agua.",
      "Sofía: Con mis compañeros queríamos reunirnos aquí en la plaza para pedir una solución.",
      "Sofía: Pero un señor del municipio dice que está prohibido y que nos van a sacar."
    ],
    "minijuego": "elige",
    "pregunta": "¿Qué artículo protege el derecho a reunirse de forma pacífica?",
    "correcta": "Art. 9 - Derecho de reunión pacífica",
    "incorrectas": [
      "Art. 16 - Nadie puede ser molestado sin orden",
      "Art. 3 - Derecho a la educación"
    ],
    "derecho": "Art. 9 y Art. 8 de la Constitución",
    "explicacion": "El Art. 9 dice que no se puede impedir el derecho de reunirse pacíficamente con un objeto lícito. La reunión debe ser sin armas y sin violencia. Además, el Art. 8 (derecho de petición) les permite entregar un escrito y la autoridad debe responder.",
    "que_hacer": "Manténganse pacíficos y respetuosos. Entreguen al municipio un escrito firmado pidiendo la solución y guarden una copia con sello.",
    "acudir": "Comisión de Derechos Humanos de tu estado",
    "gracias": [
      "Sofía: ¡Reunión pacífica y un escrito con copia sellada!",
      "Sofía: Así sí nos van a tener que escuchar. ¡Gracias!"
    ],
    "insignia": "Voz pacífica"
  },
  {
    "id": "joel",
    "nombre": "Joel",
    "pos": [
      26,
      23
    ],
    "sprite": "joel",
    "problema": [
      "Joel: El guardia de la plaza comercial no me deja entrar.",
      "Joel: A otros chavos sí los dejó pasar... a mí me dijo:",
      "Joel: 'Por tu color y por cómo vienes vestido, aquí no entras'."
    ],
    "minijuego": "memorama",
    "pregunta": "Une cada situación con su respuesta correcta",
    "pares": [
      [
        "Negarte la entrada por tu color de piel",
        "Es discriminación (Art. 1)"
      ],
      [
        "¿Quién recibe quejas por discriminación?",
        "CONAPRED"
      ],
      [
        "Anotar fecha, hora y quién lo hizo",
        "Sirve como prueba"
      ]
    ],
    "derecho": "Art. 1 de la Constitución",
    "explicacion": "El Art. 1 prohíbe toda discriminación por origen étnico, condición social, apariencia o cualquier motivo que atente contra la dignidad. Esto también aplica a negocios privados como una plaza o un antro.",
    "que_hacer": "No te pelees con el guardia. Anota fecha, hora y lo que te dijeron, busca testigos y presenta tu queja.",
    "acudir": "CONAPRED (también PROFECO si fue en un negocio)",
    "gracias": [
      "Joel: No es justo que me traten diferente por cómo me veo.",
      "Joel: Ya sé qué hacer. ¡Gracias por ayudarme!"
    ],
    "insignia": "Igualdad"
  }
]

export const VECINOS = [
  {
    "nombre": "Don Beto",
    "pos": [
      6,
      24
    ],
    "sprite": "gorra",
    "colores": {
      "G": [
        240,
        240,
        240
      ],
      "H": [
        60,
        60,
        60
      ],
      "S": [
        205,
        150,
        105
      ],
      "C": [
        240,
        240,
        240
      ],
      "P": [
        60,
        80,
        120
      ]
    },
    "dialogo": [
      "Don Beto: ¡Elotes, esquites! ¿Con todo, joven?",
      "Don Beto: Oiga, ¿sabía que la CNDH ayuda cuando una autoridad viola sus derechos?"
    ]
  },
  {
    "nombre": "Abuela Chela",
    "pos": [
      16,
      23
    ],
    "sprite": "chongo",
    "colores": {
      "H": [
        230,
        230,
        230
      ],
      "S": [
        240,
        200,
        160
      ],
      "C": [
        170,
        90,
        170
      ],
      "P": [
        90,
        50,
        90
      ]
    },
    "dialogo": [
      "Abuela Chela: Mijo, los derechos humanos son de TODAS las personas.",
      "Abuela Chela: Sin importar tu edad, tu lengua, tu color o cómo te vistas."
    ]
  },
  {
    "nombre": "Oficial Ramírez",
    "pos": [
      27,
      10
    ],
    "sprite": "gorra",
    "colores": {
      "G": [
        30,
        40,
        90
      ],
      "H": [
        30,
        25,
        20
      ],
      "S": [
        205,
        150,
        105
      ],
      "C": [
        40,
        60,
        130
      ],
      "P": [
        30,
        35,
        60
      ]
    },
    "dialogo": [
      "Oficial Ramírez: Nuestro trabajo es cuidar a la gente...",
      "Oficial Ramírez: ...y eso incluye respetar sus derechos. Así debe ser."
    ]
  },
  {
    "nombre": "Guardia",
    "pos": [
      33,
      22
    ],
    "sprite": "gorra",
    "colores": {
      "G": [
        20,
        20,
        20
      ],
      "H": [
        20,
        20,
        20
      ],
      "S": [
        240,
        200,
        160
      ],
      "C": [
        20,
        20,
        20
      ],
      "P": [
        20,
        20,
        20
      ]
    },
    "dialogo": [
      "Guardia: Yo solo sigo órdenes del gerente..."
    ]
  },
  {
    "nombre": "Salva",
    "pos": [
      23,
      16
    ],
    "sprite": "salva",
    "chistes": [
      [
        "¿Qué le dijo un techo a otro techo?",
        "Techo de menos."
      ],
      [
        "¿Por qué la computadora fue al doctor?",
        "Porque tenía un virus."
      ],
      [
        "¿Qué le dijo el 0 al 8?",
        "¡Qué bonito cinturón!"
      ],
      [
        "¿Qué hace una abeja en el gimnasio?",
        "¡Zum-ba!"
      ],
      [
        "¿Cuál es el café más peligroso del mundo?",
        "El ex-preso."
      ],
      [
        "¿Qué le dijo una impresora a otra?",
        "¿Esa hoja es tuya o es impresión mía?"
      ],
      [
        "¿Por qué el libro de mate estaba triste?",
        "Porque tenía muchos problemas."
      ],
      [
        "¿Cómo se despiden los químicos?",
        "Ácido un placer."
      ]
    ]
  }
]

export const DIRECTORIO = [
  "CNDH - Comisión Nacional de los Derechos Humanos",
  "CONAPRED - Consejo Nacional para Prevenir la Discriminación",
  "Comisión de Derechos Humanos de tu estado",
  "PROFEDET - Defensa de las personas trabajadoras"
]

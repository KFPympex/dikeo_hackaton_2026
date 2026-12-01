/**
 * "¿A quién acudo?" — cada problema tiene una institución correcta.
 * Pareja D: ajusten nombres a las instituciones reales de su estado
 * (deben coincidir con las del mapa de red de apoyo).
 */
export const INSTITUCIONES = [
  { id: 'cdh', nombre: 'Comisión de Derechos Humanos', icono: 'ShieldCheck' },
  { id: 'fiscalia', nombre: 'Fiscalía (Ministerio Público)', icono: 'Scale' },
  { id: 'dif', nombre: 'DIF / Procuraduría de Protección de Niñas, Niños y Adolescentes', icono: 'Users' },
  { id: 'anticorrupcion', nombre: 'Órgano de control / Anticorrupción', icono: 'Banknote' },
]

export const PROBLEMAS = [
  { id: 1, texto: 'Un funcionario te pide dinero para agilizar un trámite', institucion: 'anticorrupcion' },
  { id: 2, texto: 'Te roban el celular en la calle', institucion: 'fiscalia' },
  { id: 3, texto: 'Una autoridad te trata de forma humillante por tu origen', institucion: 'cdh' },
  { id: 4, texto: 'Un niño de tu colonia sufre maltrato en su casa', institucion: 'dif' },
  { id: 5, texto: 'Un policía te amenaza sin motivo', institucion: 'cdh' },
]

/**
 * Las 32 entidades federativas con su clave INEGI (cve_ent).
 *   nombre: nombre corto para mostrar
 *   estadoMx: como aparece en ESTADOS_MX (lo usan el buzón y la red de apoyo)
 *   region: agrupa estados para colorear el mapa
 */
export const ENTIDADES = {
  '01': { nombre: 'Aguascalientes', estadoMx: 'Aguascalientes', region: 'centro_norte' },
  '02': { nombre: 'Baja California', estadoMx: 'Baja California', region: 'noroeste' },
  '03': { nombre: 'Baja California Sur', estadoMx: 'Baja California Sur', region: 'noroeste' },
  '04': { nombre: 'Campeche', estadoMx: 'Campeche', region: 'peninsula' },
  '05': { nombre: 'Coahuila', estadoMx: 'Coahuila', region: 'noreste' },
  '06': { nombre: 'Colima', estadoMx: 'Colima', region: 'occidente' },
  '07': { nombre: 'Chiapas', estadoMx: 'Chiapas', region: 'sur' },
  '08': { nombre: 'Chihuahua', estadoMx: 'Chihuahua', region: 'norte' },
  '09': { nombre: 'Ciudad de México', estadoMx: 'Ciudad de México', region: 'centro' },
  '10': { nombre: 'Durango', estadoMx: 'Durango', region: 'norte' },
  '11': { nombre: 'Guanajuato', estadoMx: 'Guanajuato', region: 'centro_norte' },
  '12': { nombre: 'Guerrero', estadoMx: 'Guerrero', region: 'sur' },
  '13': { nombre: 'Hidalgo', estadoMx: 'Hidalgo', region: 'centro' },
  '14': { nombre: 'Jalisco', estadoMx: 'Jalisco', region: 'occidente' },
  '15': { nombre: 'Estado de México', estadoMx: 'Estado de México', region: 'centro' },
  '16': { nombre: 'Michoacán', estadoMx: 'Michoacán', region: 'occidente' },
  '17': { nombre: 'Morelos', estadoMx: 'Morelos', region: 'centro' },
  '18': { nombre: 'Nayarit', estadoMx: 'Nayarit', region: 'occidente' },
  '19': { nombre: 'Nuevo León', estadoMx: 'Nuevo León', region: 'noreste' },
  '20': { nombre: 'Oaxaca', estadoMx: 'Oaxaca', region: 'sur' },
  '21': { nombre: 'Puebla', estadoMx: 'Puebla', region: 'centro' },
  '22': { nombre: 'Querétaro', estadoMx: 'Querétaro', region: 'centro_norte' },
  '23': { nombre: 'Quintana Roo', estadoMx: 'Quintana Roo', region: 'peninsula' },
  '24': { nombre: 'San Luis Potosí', estadoMx: 'San Luis Potosí', region: 'centro_norte' },
  '25': { nombre: 'Sinaloa', estadoMx: 'Sinaloa', region: 'noroeste' },
  '26': { nombre: 'Sonora', estadoMx: 'Sonora', region: 'noroeste' },
  '27': { nombre: 'Tabasco', estadoMx: 'Tabasco', region: 'golfo' },
  '28': { nombre: 'Tamaulipas', estadoMx: 'Tamaulipas', region: 'noreste' },
  '29': { nombre: 'Tlaxcala', estadoMx: 'Tlaxcala', region: 'centro' },
  '30': { nombre: 'Veracruz', estadoMx: 'Veracruz', region: 'golfo' },
  '31': { nombre: 'Yucatán', estadoMx: 'Yucatán', region: 'peninsula' },
  '32': { nombre: 'Zacatecas', estadoMx: 'Zacatecas', region: 'centro_norte' },
}

export const REGION_COLOR = {
  noroeste: '#f4a259',
  norte: '#e9c46a',
  noreste: '#a7c957',
  occidente: '#52b788',
  centro_norte: '#2ec4b6',
  centro: '#48b5e0',
  sur: '#6c8ef5',
  golfo: '#9b7cf6',
  peninsula: '#e07ab8',
}

export const COLOR_SELECCION = '#ffb83d'

export const nombreEntidad = (cve) => ENTIDADES[cve]?.nombre ?? cve
export const colorEntidad = (cve) => REGION_COLOR[ENTIDADES[cve]?.region] ?? '#94a3b8'

export const ENTIDADES_ORDENADAS = Object.entries(ENTIDADES)
  .map(([cve, e]) => ({ cve, ...e }))
  .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

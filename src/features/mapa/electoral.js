/**
 * Utilidades del calendario electoral.
 * Por ley (LGIPE, art. 25) las elecciones ordinarias son el primer domingo de junio
 * del año de la elección; el periodo de quien gobierna termina ese mismo año.
 */

/** Término de la LXVI Legislatura de la Cámara de Diputados (Constitución, art. 65). */
export const TERMINO_DIPUTADOS_FEDERALES = '2027-08-31'

export function primerDomingoJunio(anio) {
  const d = new Date(anio, 5, 1, 12)
  return new Date(anio, 5, 1 + ((7 - d.getDay()) % 7), 12)
}

/**
 * @param {string|null} terminoISO fecha de término del periodo (YYYY-MM-DD)
 * @returns {{ termino: Date, eleccion: Date, yaSeEligio: boolean, terminado: boolean } | null}
 */
export function estatusElectoral(terminoISO) {
  if (!terminoISO) return null
  const termino = new Date(`${terminoISO}T12:00:00`)
  const eleccion = primerDomingoJunio(termino.getFullYear())
  const hoy = new Date()
  return { termino, eleccion, yaSeEligio: hoy > eleccion && hoy <= termino, terminado: hoy > termino }
}

export const fechaLarga = (d) =>
  (typeof d === 'string' ? new Date(`${d}T12:00:00`) : d).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

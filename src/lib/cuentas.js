/**
 * Cuentas de DIKEO. Quien no tiene correo (p. ej. una niña de 7 años que
 * registró su escuela) entra con un nombre de usuario. Por dentro, Supabase
 * necesita un correo, así que se usa uno interno que nunca recibe mensajes
 * (el dominio .invalid está reservado y no existe).
 */
export const DOMINIO_USUARIOS = 'alumnos.dikeo.invalid'

/** "luna.b" → "luna.b@alumnos.dikeo.invalid"; un correo se deja igual. */
export function correoDeAcceso(texto) {
  const t = String(texto ?? '').trim().toLowerCase()
  return t.includes('@') ? t : `${t}@${DOMINIO_USUARIOS}`
}

export const ROLES = {
  estudiante: 'Estudiante',
  docente: 'Docente',
  admin: 'Administrador/a',
}

/** Qué tan segura es una contraseña (0 a 4) y un texto para mostrar. */
export function fuerzaPassword(p = '') {
  let n = 0
  if (p.length >= 8) n++
  if (p.length >= 12) n++
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) n++
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) n++
  else if (/\d/.test(p)) n += 0.5
  const nivel = Math.min(4, Math.floor(n))
  return { nivel, texto: ['Muy débil', 'Débil', 'Regular', 'Buena', 'Muy buena'][nivel] }
}

/**
 * Catálogos compartidos entre módulos. Deben coincidir con los valores
 * que acepta la base de datos (supabase/migrations/0001_init.sql).
 */

export const APP_NAME = 'Alza la Voz'
export const APP_SLOGAN = 'Conoce. Actúa. Participa.'

/** Categorías de casos: las usa el orientador, el buzón y el mapa. */
export const CATEGORIAS = [
  { id: 'corrupcion', label: 'Corrupción', emoji: '💸' },
  { id: 'abuso_autoridad', label: 'Abuso de autoridad', emoji: '🚔' },
  { id: 'violencia', label: 'Violencia', emoji: '🛑' },
  { id: 'acoso_escolar', label: 'Acoso escolar (bullying)', emoji: '🏫' },
  { id: 'discriminacion', label: 'Discriminación', emoji: '⚖️' },
  { id: 'problema_comunitario', label: 'Problema en mi comunidad', emoji: '🏘️' },
  { id: 'sugerencia', label: 'Sugerencia', emoji: '💡' },
]

export const categoriaLabel = (id) => CATEGORIAS.find((c) => c.id === id)?.label ?? id

/** Estados de un reporte del buzón, en orden. */
export const ESTADOS_REPORTE = [
  { id: 'recibido', label: 'Recibido' },
  { id: 'en_revision', label: 'En revisión' },
  { id: 'canalizado', label: 'Canalizado' },
  { id: 'en_seguimiento', label: 'En seguimiento' },
  { id: 'concluido', label: 'Concluido' },
]

export const estadoLabel = (id) => ESTADOS_REPORTE.find((e) => e.id === id)?.label ?? id

export const ESTADOS_MX = [
  'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas',
  'Chihuahua', 'Ciudad de México', 'Coahuila', 'Colima', 'Durango', 'Estado de México',
  'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'Michoacán', 'Morelos', 'Nayarit',
  'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí',
  'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas',
]

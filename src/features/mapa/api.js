import { supabase } from '@/lib/supabase'

/**
 * Instituciones y espacios de apoyo (tabla `institutions`, lectura pública).
 * @param {{ estado?: string, tema?: string }} filtros
 */
export async function obtenerInstituciones({ estado, tema } = {}) {
  let query = supabase
    .from('institutions')
    .select('id, nombre, tipo, temas, estado_mx, municipio, direccion, lat, lng, telefono, url, horario, es_demo, fuente, fecha_consulta')
    .order('nombre')

  // Comillas porque hay estados con espacios ("Ciudad de México"). Las nacionales siempre aparecen.
  if (estado) query = query.or(`estado_mx.eq."${estado}",estado_mx.eq.Nacional`)
  if (tema) query = query.contains('temas', [tema])

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data
}

import { supabase } from '@/lib/supabase'
import { limpiarImagen } from './limpiarImagen'

export const MAX_FOTOS = 3

/**
 * Sube fotos (ya sin metadatos) al bucket privado `evidencias`.
 * Nadie puede leerlas salvo admins (ver políticas de Storage en la migración).
 * @param {File[]} files
 * @returns {Promise<string[]>} rutas dentro del bucket
 */
export async function subirEvidencias(files) {
  const paths = []
  for (const file of files.slice(0, MAX_FOTOS)) {
    const blob = await limpiarImagen(file)
    const path = `pendientes/${crypto.randomUUID()}.jpg`
    const { error } = await supabase.storage.from('evidencias').upload(path, blob, { contentType: 'image/jpeg' })
    if (error) throw new Error('No se pudo subir una de las fotos.')
    paths.push(path)
  }
  return paths
}

/**
 * Crea un reporte con la función RPC `crear_reporte` (funciona sin iniciar sesión).
 * @returns {Promise<{ folio: string }>}
 */
export async function crearReporte({ categoria, descripcion, estado_mx, municipio, es_anonimo, contacto, evidencias = [] }) {
  const { data, error } = await supabase.rpc('crear_reporte', {
    p_categoria: categoria,
    p_descripcion: descripcion,
    p_estado_mx: estado_mx,
    p_municipio: municipio || null,
    p_es_anonimo: es_anonimo,
    p_contacto: es_anonimo ? null : contacto || null,
    p_evidencias: evidencias,
  })
  if (error) throw new Error(error.message)
  return data
}

/**
 * Consulta el estado público de un folio (solo estado e historial, nunca la descripción).
 * @returns {Promise<{ folio, categoria, estado, created_at, historial: {estado, nota_publica, created_at}[] } | null>}
 */
export async function consultarFolio(folio) {
  const { data, error } = await supabase.rpc('consultar_folio', { p_folio: folio.trim().toUpperCase() })
  if (error) throw new Error(error.message)
  return data
}

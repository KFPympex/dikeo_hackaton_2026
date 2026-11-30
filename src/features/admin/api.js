import { supabase } from '@/lib/supabase'

/** Lista de reportes. RLS solo deja leerlos a admins e instituciones con reportes canalizados. */
export async function listarReportes({ estado } = {}) {
  let query = supabase
    .from('reports')
    .select('id, folio, categoria, descripcion, estado_mx, municipio, es_anonimo, contacto, estado, created_at, report_attachments(path)')
    .order('created_at', { ascending: false })
  if (estado) query = query.eq('estado', estado)
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data
}

/** Cambia el estado con la RPC `cambiar_estado_reporte` (deja historial y bitácora). */
export async function cambiarEstado({ reportId, estado, notaPublica, institucionId }) {
  const { error } = await supabase.rpc('cambiar_estado_reporte', {
    p_report_id: reportId,
    p_estado: estado,
    p_nota_publica: notaPublica || null,
    p_institucion_id: institucionId || null,
  })
  if (error) throw new Error(error.message)
}

/** URL temporal (5 min) para ver una evidencia del bucket privado. */
export async function urlEvidencia(path) {
  const { data, error } = await supabase.storage.from('evidencias').createSignedUrl(path, 300)
  if (error) throw new Error(error.message)
  return data.signedUrl
}

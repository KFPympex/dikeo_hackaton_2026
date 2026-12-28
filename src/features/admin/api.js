import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { callFunction, supabase } from '@/lib/supabase'

/**
 * Datos del panel de administración. Todo pasa por funciones de la base que
 * revisan que quien llama sea admin (ver migración 20261204000000_estructura_admin.sql);
 * crear y eliminar cuentas usa la Edge Function `admin-usuarios`.
 */
const CLAVE = ['admin']

async function rpc(nombre, args) {
  const { data, error } = await supabase.rpc(nombre, args)
  if (error) {
    if (/function .* does not exist|Could not find the function/i.test(error.message)) {
      throw new Error('Falta correr la migración 20261204000000_estructura_admin.sql en Supabase.')
    }
    throw new Error(error.message)
  }
  return data
}

export const useResumen = () => useQuery({ queryKey: [...CLAVE, 'resumen'], queryFn: () => rpc('admin_resumen') })

export const useUsuarios = () => useQuery({ queryKey: [...CLAVE, 'usuarios'], queryFn: () => rpc('admin_usuarios') })

export const useProgresoUsuario = (id) =>
  useQuery({ queryKey: [...CLAVE, 'progreso', id], queryFn: () => rpc('admin_usuario_progreso', { p_usuario: id }), enabled: Boolean(id) })

export const useBitacora = () =>
  useQuery({
    queryKey: [...CLAVE, 'bitacora'],
    queryFn: async () => {
      const { data, error } = await supabase.from('admin_bitacora').select('*').order('created_at', { ascending: false }).limit(100)
      if (error) throw new Error(error.message)
      return data
    },
  })

/** Cambios que refrescan el panel al terminar. */
function useCambio(fn) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: CLAVE }) })
}

export const useActualizarUsuario = () =>
  useCambio(({ id, alias, edad, rol, activo }) =>
    rpc('admin_actualizar_usuario', { p_usuario: id, p_alias: alias, p_edad: edad ?? null, p_rol: rol, p_activo: activo }),
  )

export const useCrearUsuario = () => useCambio((datos) => callFunction('admin-usuarios', { accion: 'crear', ...datos }))

export const useEliminarUsuario = () => useCambio((id) => callFunction('admin-usuarios', { accion: 'eliminar', id }))

/** Descarga la lista de usuarios como CSV (se abre en Excel). */
export function descargarCSV(usuarios) {
  const columnas = [
    ['alias', 'Apodo'],
    ['usuario', 'Usuario'],
    ['email', 'Correo'],
    ['edad', 'Edad'],
    ['rol', 'Rol'],
    ['activo', 'Activa'],
    ['xp', 'XP'],
    ['misiones_aprobadas', 'Misiones aprobadas'],
    ['partidas', 'Partidas'],
    ['consentimiento_tutor', 'Consentimiento'],
    ['created_at', 'Registro'],
    ['ultimo_acceso', 'Último acceso'],
  ]
  const celda = (v) => {
    let s = v == null ? '' : typeof v === 'boolean' ? (v ? 'Sí' : 'No') : String(v)
    // El apodo lo escribe cada usuario: sin esto, uno como "=HYPERLINK(...)" se ejecutaría en Excel
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const filas = [columnas.map(([, t]) => t).join(','), ...usuarios.map((u) => columnas.map(([k]) => celda(u[k])).join(','))]
  const blob = new Blob(['﻿' + filas.join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `dikeo-usuarios-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

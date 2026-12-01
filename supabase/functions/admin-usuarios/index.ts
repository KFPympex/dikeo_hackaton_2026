// Edge Function: admin-usuarios
// Registro y baja de cuentas desde el panel de administración.
// Necesita la llave de servicio (solo existe aquí, en el servidor; nunca en el frontend).
//
//   accion "crear":    { alias, edad, rol, correo? , usuario?, password }
//     Con `usuario` (sin correo) la cuenta entra con nombre de usuario: se le
//     asigna un correo interno <usuario>@alumnos.dikeo.invalid que nunca recibe correos.
//   accion "eliminar": { id }  → borra la cuenta y todo su progreso.
//
// Solo responde a una persona con sesión cuyo perfil sea admin y esté activo.
// Cada acción queda en public.admin_bitacora.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, errorResponse, json } from '../_shared/cors.ts'

const DOMINIO_INTERNO = 'alumnos.dikeo.invalid'
const ROLES = ['estudiante', 'docente', 'admin']

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return errorResponse('Método no permitido', 405)

  const url = Deno.env.get('SUPABASE_URL')
  const llaveServicio = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !llaveServicio) return errorResponse('Falta configurar la función en el servidor', 500)
  const admin = createClient(url, llaveServicio, { auth: { persistSession: false, autoRefreshToken: false } })

  // 1) ¿Quién llama? Debe tener sesión y ser admin activo
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  const { data: quien, error: errSesion } = await admin.auth.getUser(token)
  if (errSesion || !quien?.user) return errorResponse('Inicia sesión como administrador', 401)
  const { data: perfil } = await admin.from('profiles').select('rol, activo').eq('id', quien.user.id).single()
  if (perfil?.rol !== 'admin' || !perfil?.activo) return errorResponse('Solo administradores', 403)

  let cuerpo: Record<string, unknown>
  try {
    cuerpo = await req.json()
  } catch {
    return errorResponse('Cuerpo inválido')
  }

  const bitacora = (accion: string, usuarioId: string, detalle: Record<string, unknown>) =>
    admin.from('admin_bitacora').insert({ admin_id: quien.user.id, accion, usuario_id: usuarioId, detalle })

  // 2) Registrar una cuenta
  if (cuerpo.accion === 'crear') {
    const alias = String(cuerpo.alias ?? '').trim().slice(0, 30) || 'Anónimo'
    const edad = cuerpo.edad == null || cuerpo.edad === '' ? null : Number(cuerpo.edad)
    const rol = String(cuerpo.rol ?? 'estudiante')
    const usuario = String(cuerpo.usuario ?? '').trim().toLowerCase()
    const correo = String(cuerpo.correo ?? '').trim().toLowerCase()
    const password = String(cuerpo.password ?? '')

    if (edad !== null && !(Number.isInteger(edad) && edad >= 6 && edad <= 17)) return errorResponse('La edad debe ser de 6 a 17 años')
    if (!ROLES.includes(rol)) return errorResponse('Rol no válido')
    if (password.length < 8) return errorResponse('La contraseña debe tener al menos 8 caracteres')
    if (!correo && !usuario) return errorResponse('Escribe un correo o un nombre de usuario')
    if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return errorResponse('El correo no es válido')
    if (usuario && !/^[a-z0-9_.]{3,20}$/.test(usuario)) return errorResponse('El usuario debe tener de 3 a 20 letras, números, punto o guion bajo')

    if (usuario) {
      const { data: ocupado } = await admin.from('profiles').select('id').eq('usuario', usuario).maybeSingle()
      if (ocupado) return errorResponse('Ese nombre de usuario ya existe')
    }

    const { data: creado, error } = await admin.auth.admin.createUser({
      email: correo || `${usuario}@${DOMINIO_INTERNO}`,
      password,
      email_confirm: true, // lo registra un adulto: no se manda correo de confirmación
      user_metadata: { alias, edad, consentimiento: true },
    })
    if (error || !creado?.user) {
      const msg = /already|registered|exists/i.test(error?.message ?? '') ? 'Ese correo o usuario ya tiene cuenta' : (error?.message ?? 'No se pudo crear')
      return errorResponse(msg)
    }

    // El trigger ya creó el perfil; aquí se completan los datos que solo pone un admin
    const { error: errPerfil } = await admin
      .from('profiles')
      .update({ rol, usuario: usuario || null, creado_por: quien.user.id, edad })
      .eq('id', creado.user.id)
    if (errPerfil) {
      await admin.auth.admin.deleteUser(creado.user.id)
      return errorResponse('No se pudo guardar el perfil: ' + errPerfil.message)
    }

    await bitacora('crear_usuario', creado.user.id, { alias, rol, edad, usuario: usuario || null, con_correo: Boolean(correo) })
    return json({ id: creado.user.id, alias, usuario: usuario || null, correo: correo || null, rol, edad })
  }

  // 3) Eliminar una cuenta (y su progreso, por la llave en cascada)
  if (cuerpo.accion === 'eliminar') {
    const id = String(cuerpo.id ?? '')
    if (!/^[0-9a-f-]{36}$/i.test(id)) return errorResponse('Usuario no válido')
    if (id === quien.user.id) return errorResponse('No puedes eliminar tu propia cuenta')
    const { data: antes } = await admin.from('profiles').select('alias, rol, xp').eq('id', id).maybeSingle()
    const { error } = await admin.auth.admin.deleteUser(id)
    if (error) return errorResponse(error.message)
    await bitacora('eliminar_usuario', id, { alias: antes?.alias ?? null, rol: antes?.rol ?? null, xp: antes?.xp ?? 0 })
    return json({ ok: true })
  }

  return errorResponse('Acción desconocida')
})

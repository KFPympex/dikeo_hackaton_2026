# Contratos entre frontend y backend

Si cambian alguno de estos formatos, avisen a la pareja que lo consume.

## Edge Function `dikeo-ia` (IA adaptada a la edad)
- **Adaptar preguntas:** `{ "accion": "adaptar_preguntas", "edad": 8, "preguntas": [{ "pregunta", "opciones": [...], "correcta": 1, "explicacion" }] }` → `{ "preguntas": [...] }` (misma cantidad, mismas opciones y misma `correcta`).
- **Revisar respuesta abierta:** `{ "accion": "evaluar_respuesta", "edad": 9, "pregunta": "...", "ideaClave": "...", "respuesta": "..." }` → `{ "correcta": true, "retro": "...", "crisis": false }`.
- **Duda:** `{ "accion": "duda", "edad": 11, "mensaje": "...", "historial": [{ "role", "content" }], "tema": "Decisiones Aplicadas" }` → `{ "respuesta": "...", "crisis": false }`.

## Edge Function `mediador` (juego Modo Mediador)
- **Entrada:** `{ "escenarioId": "proyecto-equipo", "historial": [{ "personaje": "Tú", "texto": "..." }] }`
- **Salida:** `{ "respuestas": [{ "personaje": "Sofía", "texto": "..." }], "terminado": false, "evaluacion": null | { "puntaje": 0-10, "comentario": "..." } }`

## RPCs de Supabase (`supabase.rpc(...)`)

| RPC | Quién | Entrada | Salida |
|---|---|---|---|
| `registrar_partida` | con sesión | `p_game_id, p_score, p_total, p_xp` | `{ xp_ganado, xp_total }` |
| `marcar_acceso` | con sesión | — | — (guarda la última vez que abrió la app) |
| `admin_resumen` | admin | — | `{ usuarios, nuevos_7d, activos_7d, pausados, partidas, partidas_7d, aprobadas, xp_total, por_rol, por_edad, registros[], zonas[], misiones_top[] }` |
| `admin_usuarios` | admin | — | filas `{ id, alias, usuario, email, edad, rol, activo, xp, consentimiento_tutor, created_at, ultimo_acceso, misiones_aprobadas, partidas }` |
| `admin_usuario_progreso` | admin | `p_usuario` | filas `{ game_id, titulo, tipo, zona_numero, zona_nombre, es_juego_final, mejor_porcentaje, aprobada, intentos, xp, ultima_vez }` |
| `admin_actualizar_usuario` | admin | `p_usuario, p_alias, p_edad, p_rol, p_activo` | el perfil actualizado (queda en `admin_bitacora`) |

## Edge Function `admin-usuarios` (solo admin, con sesión)
- **Registrar:** `{ "accion": "crear", "alias": "Cometa", "edad": 9, "rol": "estudiante", "usuario": "cometa" | "correo": "x@y.com", "password": "Lunar-4827" }` → `{ id, alias, usuario, correo, rol, edad }`. Con `usuario`, la cuenta usa el correo interno `<usuario>@alumnos.dikeo.invalid` y se entra con el usuario.
- **Eliminar:** `{ "accion": "eliminar", "id": "<uuid>" }` → `{ ok: true }` (borra la cuenta y su progreso).

## Progreso del Mapa de Misiones
- Con sesión: se lee `game_progress` (select propio por RLS) y se guarda con `registrar_partida`.
- Sin sesión: `localStorage` → `dikeo:misiones:invitado:v1` = `{ [gameId]: { score, total } }`; se sube a la cuenta al iniciar sesión.
- Una misión está completada con `score / total >= 0.6` (`UMBRAL_MISION` en `src/features/misiones/zonas.js`).

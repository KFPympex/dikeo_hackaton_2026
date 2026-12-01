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

## Progreso del Mapa de Misiones
- Con sesión: se lee `game_progress` (select propio por RLS) y se guarda con `registrar_partida`.
- Sin sesión: `localStorage` → `dikeo:misiones:invitado:v1` = `{ [gameId]: { score, total } }`; se sube a la cuenta al iniciar sesión.
- Una misión está completada con `score / total >= 0.6` (`UMBRAL_MISION` en `src/features/misiones/zonas.js`).

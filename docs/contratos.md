# Contratos entre frontend y backend

Si cambian alguno de estos formatos, avisen a la pareja que lo consume.

## Edge Function `orientador` (Pareja A → la consume Pareja A)

**Entrada**
```json
{
  "mensaje": "Un policía me pidió dinero para no llevarme",
  "historial": [{ "role": "user", "content": "..." }, { "role": "assistant", "content": "..." }]
}
```

**Salida**
```json
{
  "respuesta": "Texto breve y empático",
  "categoria": "corrupcion",
  "crisis": false,
  "ruta": {
    "derecho": "Derecho a no ser molestado sin motivo legal",
    "articulos": [{ "id": "uuid", "ley": "Código Penal Federal", "articulo": "222", "resumen": "...", "url_fuente": "https://..." }],
    "instituciones": [{ "id": "uuid", "nombre": "...", "telefono": "...", "url": "..." }],
    "pasos": ["...", "..."],
    "borrador": "Texto del escrito con [fecha] y [lugar]"
  },
  "aviso": "Esta orientación es informativa..."
}
```
- `ruta` puede ser `null` cuando la IA necesita más información (entonces `respuesta` trae una pregunta).
- `articulos` e `instituciones` **solo** contienen registros que existen en la BD: la función descarta cualquier ID inventado.
- Si `crisis` es `true`, el frontend muestra `CrisisBanner` antes de todo.

## Edge Function `transcribir`
- **Entrada:** `multipart/form-data` con el campo `audio` (webm/mp4, máx. 10 MB).
- **Salida:** `{ "texto": "..." }`

## Edge Function `mediador` (juego Modo Mediador)
- **Entrada:** `{ "escenarioId": "proyecto-equipo", "historial": [{ "personaje": "Tú", "texto": "..." }] }`
- **Salida:** `{ "respuestas": [{ "personaje": "Sofía", "texto": "..." }], "terminado": false, "evaluacion": null | { "puntaje": 0-10, "comentario": "..." } }`

## RPCs de Supabase (`supabase.rpc(...)`)

| RPC | Quién | Entrada | Salida |
|---|---|---|---|
| `crear_reporte` | cualquiera | `p_categoria, p_descripcion, p_estado_mx, p_municipio, p_es_anonimo, p_contacto, p_evidencias[]` | `{ folio }` |
| `consultar_folio` | cualquiera | `p_folio` | `{ folio, categoria, estado, created_at, historial[] }` o `null` |
| `cambiar_estado_reporte` | admin / institución | `p_report_id, p_estado, p_nota_publica, p_institucion_id` | — |
| `registrar_partida` | con sesión | `p_game_id, p_score, p_total, p_xp` | `{ xp_ganado, xp_total }` |

## Valores de catálogo
Deben coincidir en `src/config/constants.js` y en la migración SQL.

- **Categorías:** `corrupcion`, `abuso_autoridad`, `violencia`, `acoso_escolar`, `discriminacion`, `problema_comunitario`, `sugerencia`
- **Estados de reporte:** `recibido` → `en_revision` → `canalizado` → `en_seguimiento` → `concluido`
- **Roles:** `ciudadano`, `admin`, `institucion`

-- =====================================================================
-- DIKEO · Juego final de la Zona 5 (Educación): "Mochila del Saber"
-- Lo registra en el catálogo de misiones para que el panel de
-- administración cuente quién terminó la zona 5.
-- Requiere 20261204000000_estructura_admin.sql.
-- =====================================================================

insert into public.misiones (id, zona_id, titulo, tipo, orden, xp_max, opcional, es_juego_final)
values ('mochila-del-saber', 'educacion', 'Mochila del Saber', 'juego', 3, 100, false, true)
on conflict (id) do update set
  zona_id = excluded.zona_id,
  titulo = excluded.titulo,
  tipo = excluded.tipo,
  orden = excluded.orden,
  xp_max = excluded.xp_max,
  opcional = excluded.opcional,
  es_juego_final = excluded.es_juego_final;

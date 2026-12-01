-- =====================================================================
-- DIKEO · Limpieza de la base de datos
--
-- La app ahora solo usa:
--   * profiles        → apodo y XP de cada cuenta
--   * game_progress   → resultado de cada misión / juego
--   * registrar_partida() → guarda la partida y suma XP (con límite)
--   * handle_new_user()   → crea el perfil al registrarse
--
-- Se eliminan las tablas, funciones y tipos de la versión anterior
-- (orientador, buzón ciudadano y panel de administración).
--
-- ATENCIÓN: BORRA DATOS: reportes, historial, adjuntos, artículos legales,
--    instituciones y la bitácora. No se puede deshacer.
--    El progreso de juego y los perfiles NO se tocan.
--
-- Después de correrlo: en Supabase > Storage, vacíen y borren el bucket
-- "evidencias" (Supabase no permite borrar archivos desde SQL).
-- =====================================================================
begin;

-- 1) Políticas del bucket de evidencias (dependen de es_admin)
drop policy if exists "evidencias subir" on storage.objects;
drop policy if exists "evidencias ver admin" on storage.objects;

-- 2) Funciones del buzón
drop function if exists public.crear_reporte;
drop function if exists public.consultar_folio;
drop function if exists public.cambiar_estado_reporte;

-- 3) Tablas que ya no se usan (cascade quita sus políticas, índices y llaves)
drop table if exists
  public.report_attachments,
  public.report_status_history,
  public.reports,
  public.admin_audit_log,
  public.legal_articles
  cascade;
drop sequence if exists public.report_folio_seq;

-- 4) Perfiles sin roles ni instituciones
drop policy if exists "perfil propio o admin" on public.profiles;
drop policy if exists "perfil propio" on public.profiles;
create policy "perfil propio" on public.profiles
  for select to authenticated using (id = auth.uid());

alter table public.profiles drop column if exists institution_id;
drop table if exists public.institutions cascade;

drop function if exists public.es_admin();
drop function if exists public.mi_rol();
drop function if exists public.mi_institucion();
alter table public.profiles drop column if exists role;

-- 5) Tipos que solo usaban las tablas eliminadas
drop type if exists public.report_status;
drop type if exists public.case_category;
drop type if exists public.app_role;

commit;

-- Para revisar que solo quedaron las tablas de DIKEO:
--   select table_name from information_schema.tables where table_schema = 'public';
--   → game_progress, profiles

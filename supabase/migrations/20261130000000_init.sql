-- =====================================================================
-- ALZA LA VOZ · Esquema inicial
-- Dueño del esquema: líder técnico. Después de la hora 1, los cambios
-- van en una migración NUEVA (no editen este archivo).
--
-- Principios de seguridad:
--   * RLS activado en TODAS las tablas.
--   * Los reportes NO se insertan directo: se usa la RPC crear_reporte
--     (permite reportes anónimos sin exponer la tabla).
--   * El seguimiento público (consultar_folio) solo devuelve estado e
--     historial, nunca la descripción ni el contacto.
--   * El XP solo se suma por RPC con límite por partida.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.app_role as enum ('ciudadano', 'admin', 'institucion');

create type public.report_status as enum (
  'recibido', 'en_revision', 'canalizado', 'en_seguimiento', 'concluido'
);

create type public.case_category as enum (
  'corrupcion', 'abuso_autoridad', 'violencia', 'acoso_escolar',
  'discriminacion', 'problema_comunitario', 'sugerencia'
);

-- ---------------------------------------------------------------------
-- Instituciones (red de apoyo + destinos de canalización)
-- ---------------------------------------------------------------------
create table public.institutions (
  id              uuid primary key default gen_random_uuid(),
  nombre          text not null,
  tipo            text not null check (tipo in (
                    'derechos_humanos', 'justicia', 'proteccion_infancia',
                    'mediacion', 'anticorrupcion', 'apoyo_comunitario')),
  temas           text[] not null default '{}',   -- valores de case_category
  estado_mx       text not null default 'Nacional',
  municipio       text,
  direccion       text,
  lat             double precision,
  lng             double precision,
  telefono        text,
  url             text,
  horario         text,
  es_demo         boolean not null default true,  -- true = dato demostrativo / sin verificar
  fuente          text,
  fecha_consulta  date,
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Perfiles (1 a 1 con auth.users)
-- ---------------------------------------------------------------------
create table public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  alias           text not null default 'Anónimo' check (char_length(alias) <= 30),
  role            public.app_role not null default 'ciudadano',
  institution_id  uuid references public.institutions (id) on delete set null,
  xp              integer not null default 0 check (xp >= 0),
  created_at      timestamptz not null default now()
);

-- Crea el perfil automáticamente al registrarse
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, alias)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'alias'), ''), 'Anónimo'), 30)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helpers de rol (security definer para poder usarlos dentro de políticas RLS)
create or replace function public.mi_rol()
returns public.app_role
language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.es_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false) $$;

create or replace function public.mi_institucion()
returns uuid
language sql stable security definer set search_path = public
as $$ select institution_id from public.profiles where id = auth.uid() $$;

-- ---------------------------------------------------------------------
-- Corpus legal curado (lo usa el orientador; la IA solo puede citar esto)
-- ---------------------------------------------------------------------
create table public.legal_articles (
  id              uuid primary key default gen_random_uuid(),
  categoria       public.case_category not null,
  ley             text not null,
  articulo        text not null,
  resumen         text not null,      -- explicación en lenguaje sencillo
  texto_oficial   text,               -- copiar del DOF / Cámara de Diputados
  url_fuente      text,
  fecha_consulta  date,
  verificado      boolean not null default false,
  created_at      timestamptz not null default now()
);

create index legal_articles_categoria_idx on public.legal_articles (categoria);

-- ---------------------------------------------------------------------
-- Reportes del buzón
-- ---------------------------------------------------------------------
create sequence public.report_folio_seq;

create table public.reports (
  id              uuid primary key default gen_random_uuid(),
  -- Ej. ALV-2026-00042-A3F9 (el sufijo aleatorio evita adivinar folios ajenos)
  folio           text not null unique default (
                    'ALV-' || to_char(now(), 'YYYY') || '-' ||
                    lpad(nextval('public.report_folio_seq')::text, 5, '0') || '-' ||
                    upper(substr(md5(gen_random_uuid()::text), 1, 4))),
  categoria       public.case_category not null,
  descripcion     text not null check (char_length(descripcion) between 20 and 3000),
  estado_mx       text not null,
  municipio       text,
  es_anonimo      boolean not null default true,
  contacto        text check (char_length(contacto) <= 160),
  user_id         uuid references auth.users (id) on delete set null,
  estado          public.report_status not null default 'recibido',
  institution_id  uuid references public.institutions (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index reports_estado_idx on public.reports (estado);

create table public.report_status_history (
  id              bigint generated always as identity primary key,
  report_id       uuid not null references public.reports (id) on delete cascade,
  estado          public.report_status not null,
  nota_publica    text check (char_length(nota_publica) <= 500),
  created_by      uuid references auth.users (id) on delete set null,
  created_at      timestamptz not null default now()
);

create table public.report_attachments (
  id              uuid primary key default gen_random_uuid(),
  report_id       uuid not null references public.reports (id) on delete cascade,
  path            text not null,   -- ruta en el bucket privado `evidencias`
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Juegos
-- ---------------------------------------------------------------------
create table public.game_progress (
  id              bigint generated always as identity primary key,
  user_id         uuid not null references auth.users (id) on delete cascade,
  game_id         text not null,
  score           integer not null check (score >= 0),
  total           integer not null check (total > 0),
  xp_ganado       integer not null default 0,
  created_at      timestamptz not null default now()
);

create index game_progress_user_idx on public.game_progress (user_id, game_id, created_at);

-- ---------------------------------------------------------------------
-- Bitácora de acciones administrativas
-- ---------------------------------------------------------------------
create table public.admin_audit_log (
  id              bigint generated always as identity primary key,
  actor           uuid references auth.users (id) on delete set null,
  accion          text not null,
  entidad         text not null,
  entidad_id      uuid,
  detalle         jsonb,
  created_at      timestamptz not null default now()
);

-- =====================================================================
-- RLS
-- =====================================================================
alter table public.profiles              enable row level security;
alter table public.institutions          enable row level security;
alter table public.legal_articles        enable row level security;
alter table public.reports               enable row level security;
alter table public.report_status_history enable row level security;
alter table public.report_attachments    enable row level security;
alter table public.game_progress         enable row level security;
alter table public.admin_audit_log       enable row level security;

-- profiles: cada quien ve el suyo; admin ve todos. Solo se puede editar el alias.
create policy "perfil propio o admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.es_admin());
create policy "editar perfil propio" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated;
grant update (alias) on public.profiles to authenticated;

-- institutions y legal_articles: lectura pública, escritura solo admin
create policy "instituciones lectura publica" on public.institutions
  for select to anon, authenticated using (true);
create policy "instituciones admin" on public.institutions
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

create policy "articulos lectura publica" on public.legal_articles
  for select to anon, authenticated using (true);
create policy "articulos admin" on public.legal_articles
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- reports: sin insert directo (usar crear_reporte). Lectura: admin,
-- institución a la que se canalizó, o quien lo creó sin anonimato.
create policy "reportes lectura" on public.reports
  for select to authenticated using (
    public.es_admin()
    or (public.mi_rol() = 'institucion' and institution_id = public.mi_institucion())
    or user_id = auth.uid()
  );

create policy "historial lectura" on public.report_status_history
  for select to authenticated using (
    exists (select 1 from public.reports r where r.id = report_id)  -- hereda RLS de reports
  );

create policy "adjuntos lectura" on public.report_attachments
  for select to authenticated using (
    public.es_admin()
    or exists (
      select 1 from public.reports r
      where r.id = report_id
        and public.mi_rol() = 'institucion'
        and r.institution_id = public.mi_institucion()
    )
  );

create policy "progreso propio" on public.game_progress
  for select to authenticated using (user_id = auth.uid());

create policy "bitacora admin" on public.admin_audit_log
  for select to authenticated using (public.es_admin());

-- =====================================================================
-- RPCs (security definer = corren con permisos del dueño, validando todo)
-- =====================================================================

-- Crear reporte (funciona con o sin sesión)
create or replace function public.crear_reporte(
  p_categoria   public.case_category,
  p_descripcion text,
  p_estado_mx   text,
  p_municipio   text default null,
  p_es_anonimo  boolean default true,
  p_contacto    text default null,
  p_evidencias  text[] default '{}'
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_report public.reports;
  v_path   text;
begin
  if char_length(trim(coalesce(p_descripcion, ''))) < 20 then
    raise exception 'La descripción es muy corta';
  end if;
  if coalesce(array_length(p_evidencias, 1), 0) > 3 then
    raise exception 'Máximo 3 evidencias';
  end if;

  insert into public.reports (categoria, descripcion, estado_mx, municipio, es_anonimo, contacto, user_id)
  values (
    p_categoria,
    trim(p_descripcion),
    p_estado_mx,
    nullif(trim(p_municipio), ''),
    p_es_anonimo,
    case when p_es_anonimo then null else nullif(trim(p_contacto), '') end,
    case when p_es_anonimo then null else auth.uid() end
  )
  returning * into v_report;

  insert into public.report_status_history (report_id, estado, nota_publica)
  values (v_report.id, 'recibido', 'Tu reporte fue recibido. Lo revisaremos pronto.');

  foreach v_path in array coalesce(p_evidencias, '{}') loop
    if v_path like 'pendientes/%' then
      insert into public.report_attachments (report_id, path) values (v_report.id, v_path);
    end if;
  end loop;

  return json_build_object('folio', v_report.folio);
end;
$$;

-- Consulta pública de folio: SOLO estado e historial
create or replace function public.consultar_folio(p_folio text)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'folio', r.folio,
    'categoria', r.categoria,
    'estado', r.estado,
    'created_at', r.created_at,
    'historial', coalesce((
      select json_agg(json_build_object('estado', h.estado, 'nota_publica', h.nota_publica, 'created_at', h.created_at)
                      order by h.created_at)
      from public.report_status_history h
      where h.report_id = r.id
    ), '[]'::json)
  )
  from public.reports r
  where r.folio = upper(trim(p_folio))
$$;

-- Cambiar estado (admin, o institución sobre reportes canalizados a ella)
create or replace function public.cambiar_estado_reporte(
  p_report_id      uuid,
  p_estado         public.report_status,
  p_nota_publica   text default null,
  p_institucion_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_report public.reports;
begin
  select * into v_report from public.reports where id = p_report_id;
  if not found then
    raise exception 'Reporte no encontrado';
  end if;

  if not (
    public.es_admin()
    or (public.mi_rol() = 'institucion' and v_report.institution_id = public.mi_institucion())
  ) then
    raise exception 'Sin permisos';
  end if;

  update public.reports
     set estado = p_estado,
         institution_id = coalesce(p_institucion_id, institution_id),
         updated_at = now()
   where id = p_report_id;

  insert into public.report_status_history (report_id, estado, nota_publica, created_by)
  values (p_report_id, p_estado, nullif(trim(p_nota_publica), ''), auth.uid());

  insert into public.admin_audit_log (actor, accion, entidad, entidad_id, detalle)
  values (auth.uid(), 'cambiar_estado', 'reports', p_report_id,
          jsonb_build_object('de', v_report.estado, 'a', p_estado, 'institucion', p_institucion_id));
end;
$$;

-- Registrar partida y sumar XP (máx. 100 por partida y 3 partidas con XP por juego al día)
create or replace function public.registrar_partida(
  p_game_id text,
  p_score   integer,
  p_total   integer,
  p_xp      integer
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_xp       integer := greatest(0, least(coalesce(p_xp, 0), 100));
  v_hoy      integer;
  v_total_xp integer;
begin
  if auth.uid() is null then
    raise exception 'Inicia sesión para guardar tu progreso';
  end if;

  select count(*) into v_hoy
    from public.game_progress
   where user_id = auth.uid() and game_id = p_game_id and xp_ganado > 0
     and created_at > now() - interval '1 day';
  if v_hoy >= 3 then
    v_xp := 0;
  end if;

  insert into public.game_progress (user_id, game_id, score, total, xp_ganado)
  values (auth.uid(), p_game_id, greatest(p_score, 0), greatest(p_total, 1), v_xp);

  update public.profiles set xp = xp + v_xp where id = auth.uid()
  returning xp into v_total_xp;

  return json_build_object('xp_ganado', v_xp, 'xp_total', v_total_xp);
end;
$$;

-- Quién puede ejecutar cada RPC (Supabase da EXECUTE a anon/authenticated
-- por defecto, así que primero se quita y luego se da solo lo necesario)
revoke execute on function public.crear_reporte, public.consultar_folio,
  public.cambiar_estado_reporte, public.registrar_partida from public, anon, authenticated;
grant execute on function public.crear_reporte   to anon, authenticated;
grant execute on function public.consultar_folio to anon, authenticated;
grant execute on function public.cambiar_estado_reporte to authenticated;
grant execute on function public.registrar_partida      to authenticated;

-- =====================================================================
-- Storage: bucket privado para evidencias
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('evidencias', 'evidencias', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Cualquiera puede SUBIR a pendientes/ (no puede leer, sobrescribir ni borrar)
create policy "evidencias subir" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'evidencias' and (storage.foldername(name))[1] = 'pendientes');

-- Solo admins pueden verlas (con URL firmada temporal)
create policy "evidencias ver admin" on storage.objects
  for select to authenticated
  using (bucket_id = 'evidencias' and public.es_admin());

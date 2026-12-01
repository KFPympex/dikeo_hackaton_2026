-- =====================================================================
-- DIKEO · Base de datos estructurada y panel de administración
--
-- Antes: correr 20261202000000_limpieza_dikeo.sql (este archivo ya
-- incluye lo de 20261203000000_edad.sql, así que esa es opcional).
--
-- Queda así:
--   zonas            → las 5 lecciones del mapa
--   misiones         → cada actividad del catálogo (teoría, quiz, juego…)
--   profiles         → cuenta: apodo, edad, rol, estado, consentimiento
--   game_progress    → cada partida (con % y si se aprobó, calculados)
--   progreso_mejor   → vista: mejor resultado de cada quien por misión
--   admin_bitacora   → qué hizo cada administrador y cuándo
--
-- Roles: estudiante (por defecto) · docente · admin. Nadie puede subirse
-- de rol solo: el rol lo cambia un admin desde el panel.
--
-- Primer administrador (cambia el correo y córrelo una vez):
--   update public.profiles set rol = 'admin'
--    where id = (select id from auth.users where email = 'correo@ejemplo.com');
-- =====================================================================

do $$
begin
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'profiles' and column_name = 'role') then
    raise exception 'Primero corre supabase/migrations/20261202000000_limpieza_dikeo.sql';
  end if;
end $$;

begin;

-- ---------------------------------------------------------------------
-- 1) Catálogo: zonas y misiones
-- ---------------------------------------------------------------------
create table if not exists public.zonas (
  id          text primary key,
  numero      smallint not null unique check (numero > 0),
  nombre      text not null,
  lugar       text,
  created_at  timestamptz not null default now()
);

create table if not exists public.misiones (
  id              text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  zona_id         text references public.zonas (id) on update cascade on delete set null,
  titulo          text not null,
  tipo            text not null check (tipo in ('teoria', 'quiz', 'practica', 'escritura', 'juego', 'otro')),
  orden           smallint check (orden > 0),
  xp_max          smallint not null default 100 check (xp_max between 0 and 100),
  opcional        boolean not null default false,
  es_juego_final  boolean not null default false,
  created_at      timestamptz not null default now()
);
create index if not exists misiones_zona_idx on public.misiones (zona_id, orden);
-- Una zona tiene a lo más un juego final
create unique index if not exists misiones_un_final_por_zona on public.misiones (zona_id) where es_juego_final;

insert into public.zonas (id, numero, nombre, lugar) values
  ('justicia', 1, 'Decisiones Responsables', 'Palacio de Justicia'),
  ('denuncias', 2, 'Derechos y Desigualdad', 'Centro de Orientación'),
  ('prevencion', 3, 'Decisiones Aplicadas', 'Centro Comunitario'),
  ('paz', 4, 'Acciones Cívicas', 'Plaza de Convivencia'),
  ('educacion', 5, 'Educación', 'Escuela y Biblioteca')
on conflict (id) do update set numero = excluded.numero, nombre = excluded.nombre, lugar = excluded.lugar;

insert into public.misiones (id, zona_id, titulo, tipo, orden, xp_max, opcional, es_juego_final) values
  ('teoria-decisiones', 'justicia', 'Teoría: Decisiones responsables', 'teoria', 1, 20, false, false),
  ('quiz-decisiones', 'justicia', 'Preguntas: Decidir bien', 'quiz', 2, 60, false, false),
  ('derecho-o-chueco', 'justicia', 'Correcto o Incorrecto', 'practica', 3, 80, false, false),
  ('abiertas-decisiones', 'justicia', 'Responde con tus palabras', 'escritura', 4, 60, false, false),
  ('toma-de-decisiones', 'justicia', 'Toma de Decisiones Responsables', 'juego', 5, 100, false, true),

  ('teoria-desigualdad', 'denuncias', 'Teoría: Derechos y desigualdad', 'teoria', 1, 20, false, false),
  ('quiz-desigualdad', 'denuncias', 'Preguntas: Derechos e igualdad', 'quiz', 2, 70, false, false),
  ('sopa-desigualdad', 'denuncias', 'Sopa de letras', 'practica', 3, 60, false, false),
  ('abiertas-desigualdad', 'denuncias', 'Responde con tus palabras', 'escritura', 4, 60, false, false),
  ('quiz-justicia', 'denuncias', 'Quiz: Acceso a la Justicia', 'quiz', 5, 50, true, false),
  ('villa-dignidad', 'denuncias', 'Villa Dignidad', 'juego', 6, 100, false, true),

  ('teoria-aplicadas', 'prevencion', 'Teoría: Decisiones aplicadas', 'teoria', 1, 20, false, false),
  ('emparejar-decisiones', 'prevencion', 'Emparejar cartas', 'practica', 2, 60, false, false),
  ('test-aplicadas', 'prevencion', 'Test: Decisiones aplicadas', 'quiz', 3, 60, false, false),
  ('abiertas-aplicadas', 'prevencion', 'Responde con tus palabras', 'escritura', 4, 60, false, false),
  ('que-harias-tu', 'prevencion', '¿Qué harías tú?', 'practica', 5, 60, true, false),
  ('a-quien-acudo', 'prevencion', '¿A quién acudo?', 'practica', 6, 50, true, false),
  ('sala-de-justicia', 'prevencion', 'Sala de justicia', 'juego', 7, 100, false, true),

  ('teoria-civicas', 'paz', 'Teoría: Acciones cívicas', 'teoria', 1, 20, false, false),
  ('crucigrama-civicas', 'paz', 'Crucigrama cívico', 'practica', 2, 60, false, false),
  ('completar-civicas', 'paz', 'Completa los espacios', 'escritura', 3, 70, false, false),
  ('quiz-paz', 'paz', 'Quiz: Red para la Paz', 'quiz', 4, 60, true, false),
  ('modo-mediador', 'paz', 'Modo Mediador', 'practica', 5, 100, true, false),
  ('reto-civico', 'paz', '¡Reto Cívico Relámpago!', 'juego', 6, 100, false, true),

  ('quiz-educacion', 'educacion', 'Quiz: Educación', 'quiz', 1, 70, false, false),
  ('reto-final', 'educacion', 'Reto final de Dikeo', 'quiz', 2, 100, false, false),

  ('quiz-denuncias', null, 'Quiz: Denuncias', 'quiz', null, 50, false, false),
  ('quiz-prevencion', null, 'Quiz: Prevención', 'quiz', null, 60, false, false)
on conflict (id) do update set zona_id = excluded.zona_id, titulo = excluded.titulo, tipo = excluded.tipo,
  orden = excluded.orden, xp_max = excluded.xp_max, opcional = excluded.opcional, es_juego_final = excluded.es_juego_final;

-- ---------------------------------------------------------------------
-- 2) Perfiles
-- ---------------------------------------------------------------------
alter table public.profiles
  add column if not exists edad                 smallint check (edad between 6 and 17),
  add column if not exists rol                  text not null default 'estudiante',
  add column if not exists usuario              text,
  add column if not exists activo               boolean not null default true,
  add column if not exists consentimiento_tutor boolean not null default false,
  add column if not exists consentimiento_at    timestamptz,
  add column if not exists creado_por           uuid references auth.users (id) on delete set null,
  add column if not exists ultimo_acceso        timestamptz,
  add column if not exists updated_at           timestamptz not null default now();

alter table public.profiles drop constraint if exists profiles_rol_check;
alter table public.profiles add constraint profiles_rol_check check (rol in ('estudiante', 'docente', 'admin'));
alter table public.profiles drop constraint if exists profiles_usuario_check;
alter table public.profiles add constraint profiles_usuario_check check (usuario ~ '^[a-z0-9_.]{3,20}$');
create unique index if not exists profiles_usuario_key on public.profiles (usuario);
create index if not exists profiles_created_idx on public.profiles (created_at);

create or replace function public.tocar_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.tocar_updated_at();

-- Cada quien edita solo su apodo y su edad (rol, estado y XP no)
revoke update on public.profiles from authenticated;
grant update (alias, edad) on public.profiles to authenticated;

-- El perfil se crea al registrarse. El rol siempre empieza en "estudiante".
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_edad text := v_meta ->> 'edad';
  v_ok   boolean := coalesce(v_meta ->> 'consentimiento', '') = 'true';
begin
  insert into public.profiles (id, alias, edad, consentimiento_tutor, consentimiento_at)
  values (
    new.id,
    left(coalesce(nullif(trim(v_meta ->> 'alias'), ''), 'Anónimo'), 30),
    case when v_edad ~ '^\d{1,2}$' and v_edad::int between 6 and 17 then v_edad::smallint end,
    v_ok,
    case when v_ok then now() end
  );
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 3) Partidas
-- ---------------------------------------------------------------------
-- Misiones viejas que ya tengan partidas pero no estén en el catálogo
insert into public.misiones (id, titulo, tipo)
select distinct gp.game_id, gp.game_id, 'otro'
  from public.game_progress gp
 where gp.game_id ~ '^[a-z0-9-]{2,40}$'
on conflict (id) do nothing;
delete from public.game_progress where game_id !~ '^[a-z0-9-]{2,40}$';

alter table public.game_progress drop constraint if exists game_progress_game_id_fkey;
alter table public.game_progress
  add constraint game_progress_game_id_fkey foreign key (game_id) references public.misiones (id) on update cascade;

alter table public.game_progress
  add column if not exists porcentaje smallint
    generated always as (least(100, round(score * 100.0 / total))::smallint) stored,
  add column if not exists aprobada boolean
    generated always as (score * 100 >= total * 60) stored;

create index if not exists game_progress_game_idx on public.game_progress (game_id, created_at);
create index if not exists game_progress_fecha_idx on public.game_progress (created_at);

-- Mejor resultado por persona y misión (respeta los permisos de quien consulta)
create or replace view public.progreso_mejor with (security_invoker = true) as
select gp.user_id,
       gp.game_id,
       max(gp.porcentaje)       as mejor_porcentaje,
       bool_or(gp.aprobada)     as aprobada,
       count(*)::int            as intentos,
       sum(gp.xp_ganado)::int   as xp,
       min(gp.created_at)       as primera_vez,
       max(gp.created_at)       as ultima_vez
  from public.game_progress gp
 group by gp.user_id, gp.game_id;

-- ---------------------------------------------------------------------
-- 4) Bitácora de administración
-- ---------------------------------------------------------------------
create table if not exists public.admin_bitacora (
  id          bigint generated always as identity primary key,
  admin_id    uuid references auth.users (id) on delete set null,
  accion      text not null check (accion in ('crear_usuario', 'editar_usuario', 'eliminar_usuario')),
  usuario_id  uuid,              -- sin llave: el usuario puede haberse eliminado
  detalle     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists admin_bitacora_fecha_idx on public.admin_bitacora (created_at desc);

-- ---------------------------------------------------------------------
-- 5) Permisos (RLS)
-- ---------------------------------------------------------------------
create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$ select coalesce((select rol = 'admin' and activo from public.profiles where id = auth.uid()), false) $$;

alter table public.zonas          enable row level security;
alter table public.misiones       enable row level security;
alter table public.admin_bitacora enable row level security;

drop policy if exists "zonas lectura" on public.zonas;
create policy "zonas lectura" on public.zonas for select to anon, authenticated using (true);
drop policy if exists "misiones lectura" on public.misiones;
create policy "misiones lectura" on public.misiones for select to anon, authenticated using (true);

drop policy if exists "perfil propio" on public.profiles;
drop policy if exists "perfil propio o admin" on public.profiles;
create policy "perfil propio o admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.es_admin());

drop policy if exists "progreso propio" on public.game_progress;
drop policy if exists "progreso propio o admin" on public.game_progress;
create policy "progreso propio o admin" on public.game_progress
  for select to authenticated using (user_id = auth.uid() or public.es_admin());

drop policy if exists "bitacora admin" on public.admin_bitacora;
create policy "bitacora admin" on public.admin_bitacora
  for select to authenticated using (public.es_admin());

grant select on public.zonas, public.misiones to anon, authenticated;
grant select on public.progreso_mejor, public.admin_bitacora to authenticated;

-- ---------------------------------------------------------------------
-- 6) Funciones de la app
-- ---------------------------------------------------------------------
-- Guarda una partida y suma XP (tope: el xp_max de la misión y 3 veces al día)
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
  v_max      integer;
  v_xp       integer;
  v_hoy      integer;
  v_total_xp integer;
begin
  if auth.uid() is null then
    raise exception 'Inicia sesión para guardar tu progreso';
  end if;
  if not coalesce((select activo from public.profiles where id = auth.uid()), false) then
    raise exception 'Tu cuenta está pausada. Pide ayuda a una persona adulta.';
  end if;
  if p_game_id is null or p_game_id !~ '^[a-z0-9-]{2,40}$' then
    raise exception 'Misión no válida';
  end if;

  -- Misión nueva del catálogo que aún no está en la tabla
  insert into public.misiones (id, titulo, tipo) values (p_game_id, p_game_id, 'otro')
  on conflict (id) do nothing;
  select xp_max into v_max from public.misiones where id = p_game_id;
  v_xp := greatest(0, least(coalesce(p_xp, 0), coalesce(v_max, 100), 100));

  select count(*) into v_hoy
    from public.game_progress
   where user_id = auth.uid() and game_id = p_game_id and xp_ganado > 0
     and created_at > now() - interval '1 day';
  if v_hoy >= 3 then
    v_xp := 0;
  end if;

  insert into public.game_progress (user_id, game_id, score, total, xp_ganado)
  values (auth.uid(), p_game_id, least(greatest(p_score, 0), greatest(p_total, 1)), greatest(p_total, 1), v_xp);

  update public.profiles set xp = xp + v_xp, ultimo_acceso = now() where id = auth.uid()
  returning xp into v_total_xp;

  return json_build_object('xp_ganado', v_xp, 'xp_total', v_total_xp);
end;
$$;

-- Marca la última vez que la persona abrió la app
create or replace function public.marcar_acceso()
returns void
language sql
security definer
set search_path = public
as $$ update public.profiles set ultimo_acceso = now() where id = auth.uid() $$;

-- ---------------------------------------------------------------------
-- 7) Funciones del panel de administración (validan que seas admin)
-- ---------------------------------------------------------------------
create or replace function public.admin_resumen()
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v json;
begin
  if not public.es_admin() then
    raise exception 'Solo administradores';
  end if;

  select json_build_object(
    'usuarios',     (select count(*) from profiles),
    'nuevos_7d',    (select count(*) from profiles where created_at > now() - interval '7 days'),
    'activos_7d',   (select count(*) from profiles where ultimo_acceso > now() - interval '7 days'),
    'pausados',     (select count(*) from profiles where not activo),
    'partidas',     (select count(*) from game_progress),
    'partidas_7d',  (select count(*) from game_progress where created_at > now() - interval '7 days'),
    'aprobadas',    (select count(*) from progreso_mejor where aprobada),
    'xp_total',     (select coalesce(sum(xp), 0) from profiles),
    'por_rol',      (select coalesce(json_object_agg(rol, n), '{}'::json)
                       from (select rol, count(*) as n from profiles group by rol) r),
    'por_edad',     (select json_build_object(
                       '6 a 9',    count(*) filter (where edad between 6 and 9),
                       '10 a 13',  count(*) filter (where edad between 10 and 13),
                       '14 a 17',  count(*) filter (where edad between 14 and 17),
                       'Sin edad', count(*) filter (where edad is null)) from profiles),
    'registros',    (select json_agg(json_build_object('dia', d::date, 'n',
                       (select count(*) from profiles p where p.created_at::date = d::date)) order by d)
                       from generate_series(current_date - 13, current_date, interval '1 day') d),
    'zonas',        (select json_agg(json_build_object(
                       'id', z.id, 'numero', z.numero, 'nombre', z.nombre,
                       'iniciaron',  (select count(distinct pm.user_id) from progreso_mejor pm
                                        join misiones m on m.id = pm.game_id where m.zona_id = z.id),
                       'terminaron', (select count(distinct pm.user_id) from progreso_mejor pm
                                        join misiones m on m.id = pm.game_id
                                       where m.zona_id = z.id and m.es_juego_final and pm.aprobada)
                     ) order by z.numero) from zonas z),
    'misiones_top', (select coalesce(json_agg(t), '[]'::json) from (
                       select m.id, m.titulo, count(*) as partidas, round(avg(gp.porcentaje)) as promedio
                         from game_progress gp join misiones m on m.id = gp.game_id
                        group by m.id, m.titulo
                        order by count(*) desc
                        limit 6) t)
  ) into v;
  return v;
end;
$$;

create or replace function public.admin_usuarios()
returns table (
  id uuid, alias text, usuario text, email text, edad smallint, rol text, activo boolean,
  xp integer, consentimiento_tutor boolean, created_at timestamptz, ultimo_acceso timestamptz,
  misiones_aprobadas integer, partidas integer
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.es_admin() then
    raise exception 'Solo administradores';
  end if;
  return query
  select p.id, p.alias, p.usuario,
         -- Las cuentas con nombre de usuario usan un correo interno que no se muestra
         case when u.email like '%@alumnos.dikeo.invalid' then null else u.email::text end,
         p.edad, p.rol, p.activo, p.xp, p.consentimiento_tutor, p.created_at,
         coalesce(p.ultimo_acceso, u.last_sign_in_at),
         (select count(*)::int from progreso_mejor pm where pm.user_id = p.id and pm.aprobada),
         (select count(*)::int from game_progress gp where gp.user_id = p.id)
    from profiles p
    join auth.users u on u.id = p.id
   order by p.created_at desc
   limit 1000;
end;
$$;

create or replace function public.admin_usuario_progreso(p_usuario uuid)
returns table (
  game_id text, titulo text, tipo text, zona_numero smallint, zona_nombre text, es_juego_final boolean,
  mejor_porcentaje smallint, aprobada boolean, intentos integer, xp integer, ultima_vez timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.es_admin() then
    raise exception 'Solo administradores';
  end if;
  return query
  select pm.game_id, m.titulo, m.tipo, z.numero, z.nombre, m.es_juego_final,
         pm.mejor_porcentaje::smallint, pm.aprobada, pm.intentos, pm.xp, pm.ultima_vez
    from progreso_mejor pm
    join misiones m on m.id = pm.game_id
    left join zonas z on z.id = m.zona_id
   where pm.user_id = p_usuario
   order by z.numero nulls last, m.orden nulls last;
end;
$$;

create or replace function public.admin_actualizar_usuario(
  p_usuario uuid,
  p_alias   text,
  p_edad    smallint,
  p_rol     text,
  p_activo  boolean
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_antes   public.profiles;
  v_despues public.profiles;
begin
  if not public.es_admin() then
    raise exception 'Solo administradores';
  end if;
  if p_rol is null or p_rol not in ('estudiante', 'docente', 'admin') then
    raise exception 'Rol no válido';
  end if;
  if p_edad is not null and p_edad not between 6 and 17 then
    raise exception 'La edad debe ser de 6 a 17 años';
  end if;
  if p_usuario = auth.uid() and (p_rol <> 'admin' or not coalesce(p_activo, false)) then
    raise exception 'No puedes quitarte el rol de admin ni pausar tu propia cuenta';
  end if;

  select * into v_antes from public.profiles where id = p_usuario;
  if not found then
    raise exception 'Usuario no encontrado';
  end if;

  update public.profiles
     set alias  = left(coalesce(nullif(trim(p_alias), ''), 'Anónimo'), 30),
         edad   = p_edad,
         rol    = p_rol,
         activo = coalesce(p_activo, true)
   where id = p_usuario
  returning * into v_despues;

  insert into public.admin_bitacora (admin_id, accion, usuario_id, detalle)
  values (auth.uid(), 'editar_usuario', p_usuario, jsonb_build_object(
    'alias',   v_despues.alias,
    'antes',   jsonb_build_object('alias', v_antes.alias, 'edad', v_antes.edad, 'rol', v_antes.rol, 'activo', v_antes.activo),
    'despues', jsonb_build_object('alias', v_despues.alias, 'edad', v_despues.edad, 'rol', v_despues.rol, 'activo', v_despues.activo)
  ));

  return row_to_json(v_despues);
end;
$$;

-- Solo usuarios con sesión pueden llamar a las funciones; las de admin validan el rol adentro
revoke execute on function
  public.registrar_partida(text, integer, integer, integer),
  public.marcar_acceso(),
  public.admin_resumen(),
  public.admin_usuarios(),
  public.admin_usuario_progreso(uuid),
  public.admin_actualizar_usuario(uuid, text, smallint, text, boolean)
  from public, anon;
grant execute on function
  public.es_admin(),
  public.registrar_partida(text, integer, integer, integer),
  public.marcar_acceso(),
  public.admin_resumen(),
  public.admin_usuarios(),
  public.admin_usuario_progreso(uuid),
  public.admin_actualizar_usuario(uuid, text, smallint, text, boolean)
  to authenticated;

commit;

-- Para revisar:
--   select table_name from information_schema.tables where table_schema = 'public' order by 1;
--   → admin_bitacora, game_progress, misiones, profiles, progreso_mejor, zonas

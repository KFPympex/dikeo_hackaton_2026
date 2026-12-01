-- =====================================================================
-- DIKEO · Edad de cada cuenta (6 a 17 años)
-- La IA usa la edad para adaptar las preguntas y responder dudas con
-- palabras adecuadas. Se elige al registrarse y se puede cambiar.
-- =====================================================================

alter table public.profiles
  add column if not exists edad smallint check (edad between 6 and 17);

-- Cada quien puede editar su apodo y su edad (el XP solo lo cambia el servidor)
revoke update on public.profiles from authenticated;
grant update (alias, edad) on public.profiles to authenticated;

-- El perfil se crea al registrarse con el apodo y la edad que eligió
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_edad text := new.raw_user_meta_data ->> 'edad';
begin
  insert into public.profiles (id, alias, edad)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'alias'), ''), 'Anónimo'), 30),
    case when v_edad ~ '^\d{1,2}$' and v_edad::int between 6 and 17 then v_edad::smallint end
  );
  return new;
end;
$$;

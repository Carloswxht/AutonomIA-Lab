-- 28 dic 2026 · Carlos: «Sí, cámbialo». La cuenta de plataforma pasa de carloswxht+plataforma@gmail.com
-- a carloswxht@gmail.com (libre desde 2026-12-28-bajas-y-correos-libres.sql), para poder entrar con Google.
-- Misma cuenta (mismo id y auth_id), misma contraseña: el disparador de comun.usuarios copia el correo
-- a auth.users y a su identidad de correo. Supabase une sola la cuenta de Google al entrar (mismo correo).
begin;

do $$
begin
  if exists (select 1 from comun.usuarios where lower(email) = 'carloswxht@gmail.com')
     or exists (select 1 from auth.users where lower(email) = 'carloswxht@gmail.com')
     or exists (select 1 from auth.identities where lower(identity_data ->> 'email') = 'carloswxht@gmail.com') then
    raise exception 'CORREO_EN_USO';
  end if;
  update comun.usuarios u
     set email = 'carloswxht@gmail.com'
    from comun.negocios n
   where n.id = u.negocio_id and n.tipo = 'plataforma' and n.slug = 'autonomialab'
     and u.email = 'carloswxht+plataforma@gmail.com';
  if not found then raise exception 'CUENTA_NO_ENCONTRADA'; end if;
end $$;


-- Pruebas: se pega entero; aplica el cambio en una transacción, comprueba y lo deshace todo.
do $$
declare v uuid;
begin
  select u.auth_id into v from comun.usuarios u join comun.negocios n on n.id = u.negocio_id where n.tipo = 'plataforma' and u.email = 'carloswxht@gmail.com' and u.active;
  if v is null then raise exception 'FALLO 1 comun'; end if;
  if (select email from auth.users where id = v) <> 'carloswxht@gmail.com' then raise exception 'FALLO 2 auth.users'; end if;
  if (select identity_data ->> 'email' from auth.identities where user_id = v and provider = 'email') <> 'carloswxht@gmail.com' then raise exception 'FALLO 3 identidad'; end if;
  if (select banned_until from auth.users where id = v) is not null then raise exception 'FALLO 4 bloqueada'; end if;
  if exists (select 1 from comun.usuarios where email = 'carloswxht+plataforma@gmail.com') or exists (select 1 from auth.users where email = 'carloswxht+plataforma@gmail.com') then raise exception 'FALLO 5 correo viejo'; end if;
  if (select encrypted_password from auth.users where id = v) is distinct from (select password_hash from comun.usuarios where auth_id = v) then raise exception 'FALLO 6 contraseña'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v::text, 'role', 'authenticated')::text, true);
  if not privado.es_plataforma() then raise exception 'FALLO 7 es_plataforma'; end if;
  raise exception 'PRUEBAS_OK';
end $$;

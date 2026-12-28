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

commit;

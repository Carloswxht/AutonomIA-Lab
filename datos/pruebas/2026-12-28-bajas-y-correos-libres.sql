-- 28 dic 2026 · Carlos: «Sí, hazlo así sin borrar nada».
-- Da de baja 6 empresas de prueba y libera sus correos para volver a usarlos. No borra nada:
-- las empresas pasan a «de baja» (con otro slug, para dejar libre el suyo), sus apps se apagan,
-- y cada cuenta pasa a un correo de archivo y queda bloqueada (el disparador de comun.usuarios
-- lo copia a auth.users y a su identidad de correo). Los accesos con Google enganchados a esas
-- cuentas se marcan como archivados (provider_id con prefijo), para que el mismo Gmail pueda
-- entrar después en una cuenta nueva. Los datos de cada app (su carpeta) no se tocan.
-- Empresas: 3 La Torre Bar (multibar), 21 Suelos El Roble [Prueba] y 23 Parquet Mix (suelos),
-- 24 Timón y 25 Colaboramos (turnos), 29 Prueba (fichaje).
begin;

do $$
declare
  ids constant integer[] := array[3, 21, 23, 24, 25, 29];
begin
  -- Solo si siguen siendo las de antes (por si algo cambió desde la revisión).
  if (select count(*) from comun.negocios n
       where n.id = any(ids) and n.activo
         and (n.id, n.slug) in ((3, 'la-torre-bar'), (21, 'suelos-el-roble-prueba'), (23, 'parquet-mix'),
                                (24, 'timon'), (25, 'colaboramos'), (29, 'prueba'))) <> 6 then
    raise exception 'EMPRESAS_CAMBIADAS';
  end if;

  -- Accesos con Google de esas cuentas: archivados (no se borran).
  update auth.identities i
     set provider_id = 'archivado-' || i.provider_id,
         identity_data = i.identity_data || jsonb_build_object('email', 'archivo-' || u.id || '@autonomialab.invalid',
                                                               'email_archivado', i.identity_data ->> 'email'),
         updated_at = now()
    from comun.usuarios u
   where u.negocio_id = any(ids) and i.user_id = u.auth_id and i.provider <> 'email'
     and i.provider_id not like 'archivado-%';

  -- Cuentas: correo de archivo y bloqueadas (el disparador lo pasa a auth.users).
  update comun.usuarios u
     set email = 'archivo-' || u.id || '@autonomialab.invalid', active = false
   where u.negocio_id = any(ids) and u.email not like 'archivo-%@autonomialab.invalid';

  -- Apps apagadas.
  update comun.productos_contratados pc set activo = false where pc.negocio_id = any(ids) and pc.activo;

  -- Empresas de baja, con su slug libre.
  update comun.negocios n
     set activo = false, baja_at = now(), slug = left('archivo-' || n.id || '-' || n.slug, 40)
   where n.id = any(ids);
end $$;


-- Pruebas: se pega entero; aplica el cambio dentro de una transacción, comprueba y lo deshace todo.
do $$
declare
  ids constant integer[] := array[3, 21, 23, 24, 25, 29];
  libres constant text[] := array['carloswxht@gmail.com', 'compraswxht@gmail.com', 'carloswxht+instalador1@gmail.com',
    'carloswxht+parquetmix@gmail.com', 'carloswxht+turnos@gmail.com', 'ventaswxht@gmail.com', 'ventaswxht+encargado@gmail.com',
    'ventaswxht+administracion@gmail.com', 'ventaswxht+conserje@gmail.com', 'crodriguez9090@gmail.com'];
begin
  if exists (select 1 from comun.negocios where id = any(ids) and (activo or baja_at is null or slug not like 'archivo-%')) then raise exception 'FALLO 1 empresas'; end if;
  if exists (select 1 from comun.productos_contratados where negocio_id = any(ids) and activo) then raise exception 'FALLO 2 apps'; end if;
  if exists (select 1 from comun.usuarios where lower(email) = any(libres)) then raise exception 'FALLO 3 comun'; end if;
  if exists (select 1 from auth.users where lower(email) = any(libres)) then raise exception 'FALLO 4 auth.users'; end if;
  if exists (select 1 from auth.identities where lower(identity_data ->> 'email') = any(libres) or lower(email) = any(libres)) then raise exception 'FALLO 5 identidades'; end if;
  if exists (select 1 from auth.identities where provider = 'google' and user_id in (select auth_id from comun.usuarios where negocio_id = any(ids)) and provider_id not like 'archivado-%') then raise exception 'FALLO 6 google'; end if;
  if exists (select 1 from comun.usuarios u join auth.users a on a.id = u.auth_id where u.negocio_id = any(ids) and (u.active or a.banned_until is null or a.banned_until < now() + interval '50 years')) then raise exception 'FALLO 7 bloqueo'; end if;
  if (select count(*) from comun.usuarios where negocio_id = any(ids)) <> 10 then raise exception 'FALLO 8 cuentas perdidas'; end if;
  -- Lo demás sigue igual.
  if exists (select 1 from comun.negocios where id not in (3, 21, 23, 24, 25, 29) and not activo) then raise exception 'FALLO 9 otras empresas'; end if;
  if (select count(*) from comun.negocios where activo and tipo = 'multibar') <> 1 or not (select activo from comun.negocios where slug = 'lamardegambas') then raise exception 'FALLO 10 multibar'; end if;
  if exists (select 1 from comun.negocios where activo and tipo in ('turnos', 'fichaje')) then raise exception 'FALLO 11 turnos/fichaje'; end if;
  if public.marca_publica_turnos('timon') <> public.marca_publica_turnos('no-existe-xyz') then raise exception 'FALLO 12 timon visible'; end if;
  if public.marca_publica_fichaje('prueba') <> public.marca_publica_fichaje('no-existe-xyz') then raise exception 'FALLO 13 prueba visible'; end if;
  raise exception 'PRUEBAS_OK';
end $$;

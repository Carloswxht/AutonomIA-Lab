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

commit;

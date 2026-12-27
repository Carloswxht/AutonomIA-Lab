-- Pruebas de datos/cambios/2026-12-27-apps-de-la-empresa.sql (aplicado antes). Crean sus propias empresas y cuentas
-- con productos de mentira y al final lanzan 'PRUEBAS_OK', que deshace TODO (no queda nada en la base).
do $pruebas$
declare
  v_s text := substr(md5(random()::text), 1, 8);
  v_a int; v_b int; v_baja int; v_plat_neg int;
  v_ana uuid; v_ana_baja uuid; v_beto uuid; v_carla uuid; v_plat uuid;
  v_r jsonb;
begin
  -- Empresa A: app principal «pruebaturnos», también «pruebafichaje»; «pruebarutas» apagada.
  insert into comun.negocios (slug, nombre, tipo) values ('apps-a-' || v_s, 'Empresa A', 'pruebaturnos') returning id into v_a;
  -- Empresa B: solo «pruebaturnos».
  insert into comun.negocios (slug, nombre, tipo) values ('apps-b-' || v_s, 'Empresa B', 'pruebaturnos') returning id into v_b;
  -- Empresa de baja con «pruebafichaje».
  insert into comun.negocios (slug, nombre, tipo, activo) values ('apps-baja-' || v_s, 'Empresa de baja', 'pruebafichaje', false)
  returning id into v_baja;
  insert into comun.productos_contratados (negocio_id, producto, activo) values
    (v_a, 'pruebaturnos', true), (v_a, 'pruebafichaje', true), (v_a, 'pruebarutas', false),
    (v_b, 'pruebaturnos', true), (v_baja, 'pruebafichaje', true);
  insert into comun.usuarios (negocio_id, email, name, password_hash)
  values (v_a, 'ana-' || v_s || '@ejemplo.test', 'Ana', privado.crypt('clave-1', privado.gen_salt('bf', 4)))
  returning auth_id into v_ana;
  insert into comun.usuarios (negocio_id, email, name, password_hash, active)
  values (v_a, 'ana-baja-' || v_s || '@ejemplo.test', 'Ana de baja', privado.crypt('clave-1', privado.gen_salt('bf', 4)), false)
  returning auth_id into v_ana_baja;
  insert into comun.usuarios (negocio_id, email, name, password_hash)
  values (v_b, 'beto-' || v_s || '@ejemplo.test', 'Beto', privado.crypt('clave-1', privado.gen_salt('bf', 4)))
  returning auth_id into v_beto;
  insert into comun.usuarios (negocio_id, email, name, password_hash)
  values (v_baja, 'carla-' || v_s || '@ejemplo.test', 'Carla', privado.crypt('clave-1', privado.gen_salt('bf', 4)))
  returning auth_id into v_carla;
  select u.auth_id into v_plat from comun.usuarios u join comun.negocios n on n.id = u.negocio_id
   where n.tipo = 'plataforma' and u.active and u.auth_id is not null limit 1;
  if v_plat is null then raise exception 'FALLO 0: no hay cuenta de plataforma para probar'; end if;

  -- 1. privado.tiene_app: solo lo contratado y activo, de la propia empresa.
  if not privado.tiene_app(v_ana, 'pruebaturnos') or not privado.tiene_app(v_ana, ' PruebaFichaje ') then
    raise exception 'FALLO 1: Ana no tiene sus apps'; end if;
  if privado.tiene_app(v_ana, 'pruebarutas') then raise exception 'FALLO 1: app apagada cuenta'; end if;
  if privado.tiene_app(v_beto, 'pruebafichaje') then raise exception 'FALLO 1: Beto tiene la app de otra empresa'; end if;
  if not privado.tiene_app(v_beto, 'pruebaturnos') then raise exception 'FALLO 1: Beto sin su app'; end if;
  if privado.tiene_app(v_ana_baja, 'pruebaturnos') then raise exception 'FALLO 1: cuenta de baja'; end if;
  if privado.tiene_app(v_carla, 'pruebafichaje') then raise exception 'FALLO 1: empresa de baja'; end if;
  if privado.tiene_app(v_plat, 'pruebaturnos') then raise exception 'FALLO 1: plataforma'; end if;
  if privado.tiene_app(null, 'pruebaturnos') or privado.tiene_app(v_ana, null)
     or privado.tiene_app(gen_random_uuid(), 'pruebaturnos') then raise exception 'FALLO 1: nulos o inexistente'; end if;

  -- 2. public.tiene_app y public.mis_apps con la sesión de cada uno.
  perform set_config('request.jwt.claims', json_build_object('sub', v_ana, 'role', 'authenticated')::text, true);
  if not public.tiene_app('pruebafichaje') or public.tiene_app('pruebarutas') then raise exception 'FALLO 2: Ana'; end if;
  v_r := public.mis_apps();
  if v_r is distinct from '{"principal":"pruebaturnos","apps":["pruebafichaje","pruebaturnos"]}'::jsonb then
    raise exception 'FALLO 2: mis_apps de Ana %', v_r; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v_beto, 'role', 'authenticated')::text, true);
  if public.mis_apps() is distinct from '{"principal":"pruebaturnos","apps":["pruebaturnos"]}'::jsonb then
    raise exception 'FALLO 2: mis_apps de Beto %', public.mis_apps(); end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v_ana_baja, 'role', 'authenticated')::text, true);
  if public.mis_apps() is not null or public.tiene_app('pruebaturnos') then raise exception 'FALLO 2: cuenta de baja'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v_plat, 'role', 'authenticated')::text, true);
  if public.mis_apps() is not null then raise exception 'FALLO 2: plataforma con apps'; end if;
  perform set_config('request.jwt.claims', '{}', true);
  if public.mis_apps() is not null or public.tiene_app('pruebaturnos') then raise exception 'FALLO 2: sin sesión'; end if;

  -- 3. Solo la plataforma enciende o apaga apps.
  perform set_config('request.jwt.claims', json_build_object('sub', v_ana, 'role', 'authenticated')::text, true);
  begin
    perform public.admin_app_negocio_autonomialab(v_b, 'pruebafichaje', true);
    raise exception 'FALLO 3: Ana encendió una app';
  exception when others then
    if sqlerrm <> 'No tienes permiso para esto.' then raise; end if;
  end;

  -- 4. La plataforma enciende Fichaje en B: Beto entra; Ana no cambia.
  perform set_config('request.jwt.claims', json_build_object('sub', v_plat, 'role', 'authenticated')::text, true);
  perform public.admin_app_negocio_autonomialab(v_b, ' PruebaFichaje ', true);
  if not privado.tiene_app(v_beto, 'pruebafichaje') then raise exception 'FALLO 4: no se encendió'; end if;
  if (select count(*) from comun.productos_contratados where negocio_id = v_b) <> 2 then raise exception 'FALLO 4: filas'; end if;

  -- 5. Apagar no borra: la fila sigue con activo = false y su fecha; al encender vuelve igual.
  perform public.admin_app_negocio_autonomialab(v_a, 'pruebafichaje', false);
  if privado.tiene_app(v_ana, 'pruebafichaje') then raise exception 'FALLO 5: sigue encendida'; end if;
  if not exists (select 1 from comun.productos_contratados where negocio_id = v_a and producto = 'pruebafichaje' and not activo) then
    raise exception 'FALLO 5: se borró la fila'; end if;
  if not privado.tiene_app(v_ana, 'pruebaturnos') then raise exception 'FALLO 5: apagar una quitó otra'; end if;
  perform public.admin_app_negocio_autonomialab(v_a, 'pruebafichaje', true);
  if not privado.tiene_app(v_ana, 'pruebafichaje') then raise exception 'FALLO 5: no volvió'; end if;

  -- 6. Datos malos: app con nombre raro, «plataforma», sin decir encender/apagar, negocio inexistente o de plataforma.
  select n.id into v_plat_neg from comun.negocios n where n.tipo = 'plataforma' limit 1;
  begin perform public.admin_app_negocio_autonomialab(v_a, 'x; drop', true); raise exception 'FALLO 6a';
  exception when others then if sqlerrm <> 'Esa app no existe.' then raise; end if; end;
  begin perform public.admin_app_negocio_autonomialab(v_a, 'plataforma', true); raise exception 'FALLO 6b';
  exception when others then if sqlerrm <> 'Esa app no existe.' then raise; end if; end;
  begin perform public.admin_app_negocio_autonomialab(v_a, 'pruebarutas', null); raise exception 'FALLO 6c';
  exception when others then if sqlerrm <> 'Falta decir si se enciende o se apaga.' then raise; end if; end;
  begin perform public.admin_app_negocio_autonomialab(-1, 'pruebarutas', true); raise exception 'FALLO 6d';
  exception when others then if sqlerrm <> 'Ese negocio no existe.' then raise; end if; end;
  begin perform public.admin_app_negocio_autonomialab(v_plat_neg, 'pruebarutas', true); raise exception 'FALLO 6e';
  exception when others then if sqlerrm <> 'Ese negocio no existe.' then raise; end if; end;

  -- 7. Permisos: la web anónima no puede llamar a nada; privado.tiene_app no la llama la web.
  if has_function_privilege('anon', 'public.tiene_app(text)', 'execute')
     or has_function_privilege('anon', 'public.mis_apps()', 'execute')
     or has_function_privilege('anon', 'public.admin_app_negocio_autonomialab(integer, text, boolean)', 'execute')
     or has_function_privilege('authenticated', 'privado.tiene_app(uuid, text)', 'execute')
     or has_function_privilege('anon', 'privado.tiene_app(uuid, text)', 'execute') then
    raise exception 'FALLO 7: permisos';
  end if;
  if not has_function_privilege('authenticated', 'public.mis_apps()', 'execute') then raise exception 'FALLO 7: mis_apps'; end if;

  raise exception 'PRUEBAS_OK';
end;
$pruebas$;

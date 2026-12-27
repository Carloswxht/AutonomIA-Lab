-- Pruebas de datos/cambios/2026-12-27-yo-con-slug.sql (aplicado antes). Crean su propia empresa, un miembro cliente
-- y un dueño automático (producto de mentira «pruebaslug» con su es_dueno_pruebaslug) y acaban en 'PRUEBAS_OK',
-- que deshace TODO.
do $pruebas$
declare
  v_s text := substr(md5(random()::text), 1, 8);
  v_a int; v_dueno uuid; v_miembro uuid; v_yo jsonb;
begin
  execute $f$create function public.es_dueno_pruebaslug(p_usuario integer) returns boolean language sql stable
    as $c$ select exists (select 1 from comun.usuarios u where u.id = p_usuario and u.name like 'Dueño%') $c$$f$;
  insert into comun.negocios (slug, nombre, tipo) values ('slug-a-' || v_s, 'Empresa A', 'pruebaslug') returning id into v_a;
  insert into comun.productos_contratados (negocio_id, producto) values (v_a, 'pruebaslug'), (v_a, 'pruebaotra');
  insert into comun.usuarios (negocio_id, email, name, password_hash)
  values (v_a, 'dueno-slug-' || v_s || '@ejemplo.test', 'Dueño A', privado.crypt('clave-1', privado.gen_salt('bf', 4)))
  returning auth_id into v_dueno;

  -- 1. Dueño automático: cliente con el slug de su empresa y sus dos apps.
  perform set_config('request.jwt.claims', json_build_object('sub', v_dueno, 'role', 'authenticated')::text, true);
  v_yo := public.yo_autonomialab();
  if v_yo->'cliente'->>'slug' is distinct from 'slug-a-' || v_s
     or v_yo->'cliente'->'productos' <> '["pruebaotra","pruebaslug"]'::jsonb
     or not (v_yo->>'automatico')::boolean or v_yo->'cliente'->>'rol' <> 'admin' then
    raise exception 'FALLO 1: %', v_yo;
  end if;

  -- 2. Miembro de la web enlazado como cliente: también con el slug.
  v_miembro := gen_random_uuid();
  insert into auth.users (id, email, aud, role) values (v_miembro, 'miembro-slug-' || v_s || '@ejemplo.test', 'authenticated', 'authenticated');
  insert into autonomialab.miembros_autonomialab (auth_id, nombre) values (v_miembro, 'Miembro');
  insert into autonomialab.clientes_autonomialab (auth_id, negocio_id, rol) values (v_miembro, v_a, 'empleado');
  perform set_config('request.jwt.claims', json_build_object('sub', v_miembro, 'role', 'authenticated')::text, true);
  v_yo := public.yo_autonomialab();
  if v_yo->'cliente'->>'slug' is distinct from 'slug-a-' || v_s or v_yo->'cliente'->>'rol' <> 'empleado'
     or v_yo ? 'automatico' then
    raise exception 'FALLO 2: %', v_yo;
  end if;

  -- 3. Empresa de baja: el miembro deja de ver su empresa; sin sesión, nada.
  update comun.negocios set activo = false where id = v_a;
  if public.yo_autonomialab()->'cliente' <> 'null'::jsonb then raise exception 'FALLO 3: %', public.yo_autonomialab(); end if;
  perform set_config('request.jwt.claims', '{}', true);
  if public.yo_autonomialab() is not null then raise exception 'FALLO 3: sin sesión'; end if;

  -- 4. Permisos: la web anónima no la llama.
  if has_function_privilege('anon', 'public.yo_autonomialab()', 'execute') then raise exception 'FALLO 4'; end if;

  raise exception 'PRUEBAS_OK';
end;
$pruebas$;

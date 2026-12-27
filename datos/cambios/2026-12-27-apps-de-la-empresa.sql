-- autonomIA Lab · 27 dic 2026 · Apps que se suman (bases v30, Carlos: «sí a todo», 26 dic).
-- Base: autonomialab-db. Repositorio dueño: AutonomIA-Lab (carpetas comun, privado y autonomialab).
--
-- Regla: una cuenta (comun.usuarios) entra en las apps que su empresa tenga contratadas
-- (comun.productos_contratados con activo = true), no solo en la de comun.negocios.tipo, que pasa a ser la app principal.
-- Cuenta y empresa activas siempre. Nadie ve nunca las apps de otra empresa.
-- La cuenta de plataforma de Carlos no tiene apps contratadas: cada app la sigue reconociendo con privado.es_plataforma().
--
-- Nuevas (no cambia ninguna función que ya existe; sin DELETE, DROP ni TRUNCATE; se puede volver a aplicar):
--   · privado.tiene_app(auth_id, producto)   → para las funciones de cada app y sus ventanillas (no la llama la web).
--   · public.tiene_app(producto)             → la persona que llama (auth.uid()): ¿su empresa tiene esta app?
--   · public.mis_apps()                      → app principal y lista de apps de la empresa de quien llama.
--   · public.admin_app_negocio_autonomialab(negocio, producto, activo) → Carlos enciende o apaga una app de una
--     empresa desde /admin. Apagar no borra nada: pone activo = false y al encenderla sigue todo como estaba.

-- ¿La empresa de esta cuenta de Supabase tiene contratada esta app? (cuenta activa, empresa activa, contrato activo)
create or replace function privado.tiene_app(p_auth uuid, p_producto text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select p_auth is not null and p_producto is not null and exists (
    select 1
      from comun.usuarios u
      join comun.negocios n on n.id = u.negocio_id
      join comun.productos_contratados p on p.negocio_id = n.id
     where u.auth_id = p_auth and u.active and n.activo and n.tipo <> 'plataforma'
       and p.producto = lower(btrim(p_producto)) and p.activo);
$$;
comment on function privado.tiene_app(uuid, text) is
  'Bases v30: true si la empresa de la cuenta tiene contratada la app (cuenta y empresa activas). Para las funciones de cada app.';
revoke all on function privado.tiene_app(uuid, text) from public, anon, authenticated;

-- La persona que llama: ¿su empresa tiene esta app?
create or replace function public.tiene_app(p_producto text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select privado.tiene_app(auth.uid(), p_producto);
$$;
comment on function public.tiene_app(text) is 'Bases v30: ¿la empresa de quien llama tiene contratada esta app?';

-- La persona que llama: app principal y apps contratadas de su empresa (null si no es personal de ninguna empresa).
create or replace function public.mis_apps() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
           'principal', n.tipo,
           'apps', coalesce((select jsonb_agg(p.producto order by p.producto)
                               from comun.productos_contratados p
                              where p.negocio_id = n.id and p.activo), '[]'::jsonb))
    from comun.usuarios u join comun.negocios n on n.id = u.negocio_id
   where u.auth_id = auth.uid() and auth.uid() is not null and u.active and n.activo and n.tipo <> 'plataforma';
$$;
comment on function public.mis_apps() is 'Bases v30: app principal y apps contratadas de la empresa de quien llama.';

-- Plataforma: encender (p_activo = true) o apagar una app de una empresa. No borra nada.
create or replace function public.admin_app_negocio_autonomialab(p_negocio integer, p_producto text, p_activo boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_producto text := lower(btrim(coalesce(p_producto, '')));
begin
  perform privado.exigir_plataforma_autonomialab();
  if v_producto !~ '^[a-z0-9_]{2,40}$' or v_producto = 'plataforma' then
    raise exception 'Esa app no existe.';
  end if;
  if p_activo is null then
    raise exception 'Falta decir si se enciende o se apaga.';
  end if;
  if not exists (select 1 from comun.negocios n where n.id = p_negocio and n.tipo <> 'plataforma') then
    raise exception 'Ese negocio no existe.';
  end if;
  insert into comun.productos_contratados (negocio_id, producto, activo) values (p_negocio, v_producto, p_activo)
  on conflict (negocio_id, producto) do update set activo = excluded.activo;
end;
$$;

revoke all on function public.tiene_app(text) from public, anon;
grant execute on function public.tiene_app(text) to authenticated;
revoke all on function public.mis_apps() from public, anon;
grant execute on function public.mis_apps() to authenticated;
revoke all on function public.admin_app_negocio_autonomialab(integer, text, boolean) from public, anon;
grant execute on function public.admin_app_negocio_autonomialab(integer, text, boolean) to authenticated;

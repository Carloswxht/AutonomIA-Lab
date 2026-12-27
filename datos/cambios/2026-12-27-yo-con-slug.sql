-- autonomIA Lab · 27 dic 2026 · «Tus aplicaciones» abre cada app con la imagen de la empresa (Carlos: «indispensable»).
-- Base: autonomialab-db. Repositorio dueño: AutonomIA-Lab.
--
-- yo_autonomialab devuelve además el slug de la empresa (cliente.slug), para que la web abra cada app con el enlace
-- propio de la empresa (Regla 1 del 13 dic: ?bar= en MultiBar, ?g= en Gymbro, ?empresa= en SueloPro, ?e= en Turnos),
-- y la app enseñe su nombre, sus colores y su logo antes de entrar.
-- Solo añade una clave a la respuesta: lo que ya leía la web sigue igual. No borra nada.

create or replace function public.yo_autonomialab() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_res jsonb;
  v_neg integer;
begin
  if v_uid is null then
    return null;
  end if;
  if privado.es_plataforma() then
    select jsonb_build_object('tipo', 'plataforma', 'nombre', u.name, 'email', u.email, 'cliente', null)
      into v_res from comun.usuarios u where u.auth_id = v_uid;
    return v_res;
  end if;
  select jsonb_build_object(
           'tipo', 'miembro', 'nombre', m.nombre, 'email', au.email,
           'cliente', (
             select jsonb_build_object(
                      'negocio_id', n.id, 'nombre', n.nombre, 'tipo', n.tipo, 'rol', c.rol, 'slug', n.slug,
                      'productos', coalesce((select jsonb_agg(p.producto order by p.producto)
                                               from comun.productos_contratados p
                                              where p.negocio_id = n.id and p.activo), '[]'::jsonb))
               from autonomialab.clientes_autonomialab c join comun.negocios n on n.id = c.negocio_id
              where c.auth_id = m.auth_id and c.activo and n.activo))
    into v_res
    from autonomialab.miembros_autonomialab m join auth.users au on au.id = m.auth_id
   where m.auth_id = v_uid;
  if v_res is not null then
    return v_res;
  end if;

  -- Dueño de un negocio activo con producto contratado (24 oct): entra con su misma cuenta, como cliente.
  v_neg := privado.dueno_autonomialab(v_uid);
  if v_neg is null then
    return null;
  end if;
  select jsonb_build_object(
           'tipo', 'miembro', 'nombre', u.name, 'email', au.email, 'automatico', true,
           'cliente', jsonb_build_object(
                        'negocio_id', n.id, 'nombre', n.nombre, 'tipo', n.tipo, 'rol', 'admin', 'slug', n.slug,
                        'productos', coalesce((select jsonb_agg(p.producto order by p.producto)
                                                 from comun.productos_contratados p
                                                where p.negocio_id = n.id and p.activo), '[]'::jsonb)))
    into v_res
    from comun.usuarios u join comun.negocios n on n.id = u.negocio_id join auth.users au on au.id = u.auth_id
   where u.auth_id = v_uid and n.id = v_neg;
  return v_res;
end;
$$;

revoke all on function public.yo_autonomialab() from public, anon;
grant execute on function public.yo_autonomialab() to authenticated;

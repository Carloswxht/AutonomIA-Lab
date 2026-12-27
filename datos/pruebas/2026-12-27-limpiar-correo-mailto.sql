-- Pruebas de datos/cambios/2026-12-27-limpiar-correo-mailto.sql. Solo leen: acaban en 'PRUEBAS_OK'.
do $pruebas$
declare
  c record;
begin
  for c in select * from (values
    -- Lo de antes sigue igual.
    ('Ana@Ejemplo.es', 'ana@ejemplo.es'),
    ('  ana@ejemplo.es  ', 'ana@ejemplo.es'),
    ('ana@ejemplo.es.', 'ana@ejemplo.es'),
    ('ana@ejemplo.es . ', 'ana@ejemplo.es'),
    ('nombre+rol@gmail.com', 'nombre+rol@gmail.com'),
    ('', ''),
    -- Lo nuevo: «mailto:» al principio.
    ('mailto:ana@ejemplo.es', 'ana@ejemplo.es'),
    ('MAILTO:Ana@Ejemplo.es', 'ana@ejemplo.es'),
    ('  mailto: ana@ejemplo.es.', 'ana@ejemplo.es'),
    -- «mailto» en otra parte no se toca.
    ('mailtoana@ejemplo.es', 'mailtoana@ejemplo.es'),
    ('ana.mailto:@ejemplo.es', 'ana.mailto:@ejemplo.es')
  ) as t(entra, sale) loop
    if privado.limpiar_correo(c.entra) is distinct from c.sale then
      raise exception 'FALLO: «%» da «%» y debería dar «%»', c.entra, privado.limpiar_correo(c.entra), c.sale;
    end if;
  end loop;
  if privado.limpiar_correo(null) <> '' then raise exception 'FALLO: null'; end if;
  raise exception 'PRUEBAS_OK';
end;
$pruebas$;

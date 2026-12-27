-- autonomIA Lab · 27 dic 2026 · limpiar_correo quita también «mailto:» del principio.
-- Base: autonomialab-db. Repositorio dueño: AutonomIA-Lab. Pedido por SueloPro (8 dic): al pegar un correo copiado de
-- un enlace se coló «mailto:ana@ejemplo.es» y así no llegan los correos ni se puede entrar. Carlos: «hazlo» (27 dic).
--
-- Igual que antes (espacios alrededor, espacios y puntos del final del dictado, minúsculas) y además quita «mailto:»
-- (en mayúsculas o minúsculas, con espacios detrás) al principio. La usan las altas de todas las apps: un correo que
-- antes salía bien sale igual. Antes de aplicarla: sin índices ni reglas que la usen, y ningún correo guardado lleva
-- «mailto:». No borra nada.

create or replace function privado.limpiar_correo(p text) returns text
language sql immutable set search_path = ''
as $$ select lower(regexp_replace(regexp_replace(btrim(coalesce(p, '')), '^mailto:\s*', '', 'i'), '[\s.]+$', '')) $$;

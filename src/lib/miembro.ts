import { producto, urlEmpresa, type Producto } from "./productos";
import type { Yo } from "./sesion";

/**
 * Lo que ve el miembro con sesión: su nombre, las aplicaciones de su empresa y si tiene acceso total.
 * Acceso total = cuenta de plataforma (Carlos) o cliente de un negocio activo.
 */
export function resumenMiembro(yo: Yo) {
  const plataforma = yo.tipo === "plataforma";
  // Bases v30: todas las apps encendidas de su empresa, la principal (comun.negocios.tipo) la primera. Las que aún no
  // están en el registro de productos (sin dirección) no salen, para no enseñar un botón que no lleva a ninguna parte.
  const principal = yo.cliente?.tipo;
  const aplicaciones: Producto[] = (yo.cliente?.productos ?? [])
    .map(producto)
    .filter((p) => p.url)
    .sort((a, b) => Number(b.clave === principal) - Number(a.clave === principal))
    // «Abrir» lleva al enlace de su empresa: la app sale ya con su nombre, sus colores y su logo.
    .map((p) => ({ ...p, url: urlEmpresa(p, yo.cliente?.slug) }));
  return {
    nombre: yo.nombre,
    email: yo.email,
    superadmin: plataforma,
    negocio: yo.cliente?.nombre ?? null,
    aplicaciones,
    accesoTotal: plataforma || yo.cliente !== null,
  };
}

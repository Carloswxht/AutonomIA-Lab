/**
 * Productos de autonomIA Lab (registro de productos de PLATAFORMA.md). Cada uno es una aplicación aparte, con su
 * dirección; la SaaS solo los enlaza. La clave es la de `comun.productos_contratados.producto` y `comun.negocios.tipo`.
 */
export type Producto = {
  clave: string;
  nombre: string;
  descripcion: string;
  url: string;
  /**
   * Enlace de cada empresa (Regla 1 de las bases, 13 dic): abre la app con el nombre, los colores y el logo de la
   * empresa antes de entrar. Cada app mantiene su parámetro (?bar=, ?g=, ?empresa=, ?e=).
   */
  enlace?: (slug: string) => string;
};

export const PRODUCTOS: Producto[] = [
  {
    clave: "multibar",
    nombre: "MultiBar",
    descripcion: "Carta digital por QR, pedidos desde la mesa y panel de barra.",
    url: "https://carta.autonomialab.es",
    enlace: (slug) => `https://carta.autonomialab.es/panel/?bar=${slug}`,
  },
  {
    clave: "gymbro",
    nombre: "Gymbro",
    descripcion: "Rutinas y registro de entrenos para gimnasios.",
    url: "https://gymbro.autonomialab.es",
    enlace: (slug) => `https://gymbro.autonomialab.es/?g=${slug}`,
  },
  {
    clave: "suelos",
    nombre: "SueloPro",
    descripcion: "Presupuestos, obras, agenda y cobros para empresas de suelos.",
    url: "https://suelos.autonomialab.es",
    enlace: (slug) => `https://suelos.autonomialab.es/panel.html?empresa=${slug}`,
  },
  {
    clave: "turnos",
    nombre: "Turnos",
    descripcion: "Cuadrantes de turnos con preguntas por voz para conserjería, limpieza y seguridad.",
    url: "https://turnos.autonomialab.es",
    enlace: (slug) => `https://turnos.autonomialab.es/?e=${slug}`,
  },
  {
    clave: "fichaje",
    nombre: "Fichaje",
    descripcion: "Entradas y salidas de tu equipo desde el móvil, también sin internet, y el registro de jornada en PDF y hoja de cálculo.",
    url: "https://fichaje.autonomialab.es",
    enlace: (slug) => `https://fichaje.autonomialab.es/?e=${slug}`,
  },
];

export const producto = (clave: string): Producto =>
  PRODUCTOS.find((p) => p.clave === clave) ?? { clave, nombre: clave, descripcion: "", url: "" };

/**
 * Dirección para abrir una app ya con la imagen de la empresa. Si el slug no es válido o la app no tiene enlace por
 * empresa, la dirección general de la app (nunca la imagen de otra empresa).
 */
export function urlEmpresa(p: Producto, slug: string | null | undefined): string {
  if (!p.url) return "";
  if (!slug || !/^[a-z0-9][a-z0-9-]{1,59}$/.test(slug) || !p.enlace) return p.url;
  return p.enlace(encodeURIComponent(slug));
}

/** Panel de plataforma de cada producto (solo para la cuenta de plataforma de Carlos). */
export const panelPlataforma = (clave: string) => {
  const url = producto(clave).url;
  return url ? `${url}/plataforma/` : "";
};

/** Una app tal como se ve en la ficha de un negocio de /admin (bases v30: apps que se suman). */
export type AppDelNegocio = {
  producto: Producto;
  /** true = encendida; false = apagada (contratada antes); null = nunca contratada. */
  activa: boolean | null;
  desde: string | null;
  principal: boolean;
  /** Solo las apps del registro se pueden encender o apagar desde aquí. */
  registrada: boolean;
};

/**
 * Todas las apps del registro para la ficha de un negocio, más las que tenga en la base con otra clave (antiguas),
 * con la app principal (comun.negocios.tipo) la primera y luego las encendidas.
 */
export function appsDelNegocio(
  contratos: { producto: string; activo: boolean; desde: string }[],
  tipo: string,
): AppDelNegocio[] {
  const deContrato = new Map(contratos.map((c) => [c.producto, c]));
  const claves = [...PRODUCTOS.map((p) => p.clave), ...contratos.map((c) => c.producto)].filter(
    (c, i, todas) => todas.indexOf(c) === i,
  );
  const orden = (a: AppDelNegocio) => (a.principal ? 0 : a.activa ? 1 : a.activa === false ? 2 : 3);
  return claves
    .map((clave) => {
      const c = deContrato.get(clave);
      return {
        producto: producto(clave),
        activa: c ? c.activo : null,
        desde: c ? c.desde : null,
        principal: clave === tipo,
        registrada: PRODUCTOS.some((p) => p.clave === clave),
      };
    })
    .filter((a) => a.registrada || a.activa !== null)
    .sort((a, b) => orden(a) - orden(b));
}

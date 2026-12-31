import type { MetadataRoute } from "next";

export const dynamic = "force-static";

// Solo las páginas públicas; las de cuenta, miembros y administración no van (y llevan noindex).
// Aviso legal, privacidad y cookies se añaden cuando tengan su texto (hoy llevan noindex).
const PAGINAS = ["/", "/autonomos/", "/pymes/", "/servicios/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGINAS.map((ruta) => ({
    url: `https://autonomialab.es${ruta}`,
    changeFrequency: "monthly",
    priority: ruta === "/" ? 1 : 0.8,
  }));
}

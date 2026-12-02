import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/miembros/", "/auth/", "/solicitud/"] },
    sitemap: "https://autonomialab.es/sitemap.xml",
  };
}

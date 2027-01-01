import type { MetadataRoute } from "next";

export const dynamic = "force-static";

// Para añadir la web a la pantalla de inicio (Carlos, 31 dic). Iconos de scripts/iconos.mjs; el «maskable» deja
// la marca dentro de la zona segura para que Android lo recorte a su forma sin cortar los corchetes.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "autonomIA Lab",
    short_name: "autonomIA Lab",
    description: "Herramientas para autónomos y pymes.",
    lang: "es",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0A0B0D",
    theme_color: "#0A0B0D",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

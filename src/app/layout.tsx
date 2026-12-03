import type { Metadata, Viewport } from "next";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/work-sans/400.css";
import "@fontsource/work-sans/600.css";
import "@fontsource/ibm-plex-mono/600.css";
import { Pie } from "@/components/Pie";
import "./globals.css";

// Las fuentes van dentro de la app (no se cargan desde Google) por RGPD.

const TITULO = "autonomIA Lab | Compite como los grandes";
const DESCRIPCION =
  "Tu negocio, con su propia app. Aplicaciones sencillas para bares, entrenadores y negocios de Sevilla: te la montamos en una semana, te la explicamos y la mantenemos. Sin permanencia.";

export const metadata: Metadata = {
  metadataBase: new URL("https://autonomialab.es"),
  title: TITULO,
  description: DESCRIPCION,
  alternates: { canonical: "/" },
  // Imagen para WhatsApp y redes (public/og.jpg, 1200×630; se rehace con la portada si cambia el texto).
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "autonomIA Lab",
    url: "/",
    title: TITULO,
    description: DESCRIPCION,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "autonomIA Lab | Compite como los grandes. Tu negocio, con su propia app." }],
  },
  twitter: { card: "summary_large_image", title: TITULO, description: DESCRIPCION, images: ["/og.jpg"] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0A0B0D",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>
        {children}
        <Pie />
      </body>
    </html>
  );
}

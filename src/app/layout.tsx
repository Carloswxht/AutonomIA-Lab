import type { Metadata, Viewport } from "next";
import { Pie } from "@/components/Pie";
import "./globals.css";

// Las fuentes van dentro de la app (no se cargan desde Google) por RGPD, con la «a» redonda (globals.css).

const TITULO = "autonomIA Lab | Compite como los grandes";
const DESCRIPCION =
  "Trabaja como una gran empresa, sin pagar como una. Herramientas potentes y sencillas para autónomos y pymes de toda España: precio claro, sin permanencia y tus datos son tuyos.";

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
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "autonomIA Lab | Compite como los grandes. Trabaja como una gran empresa, sin pagar como una.",
      },
    ],
  },
  // Icono (Carlos, 31 dic; sale de scripts/icono-svg.py y scripts/iconos.mjs): favicon.ico (16, 32 y 48 px) por
  // convención de Next en src/app/; en la pestaña, el SVG sin corchetes; en el iPhone, apple-touch-icon.
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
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

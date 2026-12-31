import type { Metadata } from "next";
import { EJEMPLOS, PaginaCaso } from "@/components/PaginaCaso";

export const metadata: Metadata = {
  title: "Autónomos — autonomIA Lab",
  alternates: { canonical: "/autonomos/" },
  description:
    "Herramientas para autónomos: clientes, trabajos, presupuestos y cobros al día desde tu móvil. Desde 19 €/mes, sin permanencia y prueba antes de pagar.",
};

// Página de Autónomos (textos de Carlos, 31 dic).
export default function Autonomos() {
  return (
    <PaginaCaso
      caso={{
        etiqueta: "Autónomos",
        titulo: "Deja de apagar fuegos todo el día.",
        subtitulo: "Organiza tu jornada para que todo marche. Y al acabar, sabrás todo lo que has resuelto.",
        teSuena: [
          "Vas de un lado a otro resolviendo imprevistos.",
          "Te llaman mientras trabajas y se te olvidan cosas.",
          "Pierdes tiempo buscando presupuestos y mensajes.",
          "No sabes bien quién te debe dinero.",
          "Llegas a casa sin saber qué has dejado hecho.",
        ],
        cambia: [
          "Empiezas sabiendo qué toca hoy.",
          "Trabajos, clientes y citas en orden y a mano. Todo marcha.",
          "Al acabar, sabes todo lo que has resuelto.",
        ],
        ejemplos: EJEMPLOS,
      }}
    />
  );
}

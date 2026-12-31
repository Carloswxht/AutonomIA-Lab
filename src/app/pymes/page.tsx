import type { Metadata } from "next";
import { EJEMPLOS, PaginaCaso } from "@/components/PaginaCaso";

export const metadata: Metadata = {
  title: "Pymes — autonomIA Lab",
  alternates: { canonical: "/pymes/" },
  description:
    "Herramientas para pymes: sabes quién hace qué y qué está hecho desde tu móvil, sin estar encima. Sin permanencia y prueba antes de pagar.",
};

// Página de Pymes (textos de Carlos, 31 dic). Ejemplos como en Autónomos hasta que Turnos y Fichaje tengan una
// empresa de demostración activa (sus empresas de prueba están de baja desde el 28 dic).
export default function Pymes() {
  return (
    <PaginaCaso
      caso={{
        etiqueta: "Pymes",
        titulo: "Deja de perseguir a tu equipo para saber cómo va todo.",
        subtitulo:
          "Tu empresa funcionando aunque no estés encima. Sabes quién hace qué y qué está hecho, sin preguntar.",
        teSuena: [
          "Te pasas el día preguntando «¿esto está hecho?».",
          "Cada uno lo apunta a su manera, o no lo apunta.",
          "Si falta alguien, nadie sabe cómo iba lo suyo.",
          "Te enteras de los problemas cuando el cliente ya se ha quejado.",
          "No puedes irte un día sin que suene el teléfono.",
          "El control horario, en papel o en un Excel que nadie rellena.",
        ],
        cambia: [
          "Abres el móvil y ves quién hace qué y qué está hecho.",
          "Tu equipo sabe qué le toca sin que se lo digas.",
          "Te enteras de los retrasos antes que el cliente.",
          "Al acabar el día, sabes todo lo que ha hecho tu equipo.",
        ],
        ejemplos: EJEMPLOS,
      }}
    />
  );
}

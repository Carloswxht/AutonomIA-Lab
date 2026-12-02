import type { Metadata } from "next";
import { PantallaCuenta } from "@/components/PantallaCuenta";

// Sin indexar hasta que tenga su texto.
export const metadata: Metadata = { title: "Aviso legal — autonomIA Lab", robots: { index: false } };

// Texto pendiente: lo da Carlos (revisado por un asesor).
export default function AvisoLegal() {
  return <PantallaCuenta titulo="Aviso legal" intro="Estamos preparando este texto." />;
}

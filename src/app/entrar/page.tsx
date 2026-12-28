import type { Metadata } from "next";
import Link from "next/link";
import { PantallaCuenta } from "@/components/PantallaCuenta";
import styles from "@/components/Cuenta.module.css";
import { Acceso } from "./Acceso";

export const metadata: Metadata = { title: "Acceso miembros — autonomIA Lab", robots: { index: false } };

// Antes estaba arriba de la portada; desde el 26 oct se llega con «Acceso miembros» del pie. Con Google desde el 28 dic.
export default function Entrar() {
  return (
    <PantallaCuenta titulo="Acceso miembros" intro="Entra en tu cuenta.">
      <Acceso />
      <p className={styles.alternativa}>
        ¿Aún no eres miembro? <Link href="/solicitar">Solicitar acceso</Link>
      </p>
    </PantallaCuenta>
  );
}

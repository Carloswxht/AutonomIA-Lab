"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "@/components/Cuenta.module.css";
import { googleEncendido, leerVueltaGoogle } from "@/lib/google";
import { consultarYo } from "@/lib/sesion";
import { supabase } from "@/lib/supabase/cliente";
import { FormularioEntrar } from "./FormularioEntrar";
import propios from "./Acceso.module.css";

const FALLO = "No se pudo entrar con Google. Inténtalo otra vez o usa otro método.";
const SIN_ACCESO =
  "Este correo no tiene acceso a la web de autonomIA Lab. Si es de la app de tu negocio, entra desde allí.";

// Arriba «Acceder con Google» y debajo «Otro método de ingreso» (bases v29). Sin Google (apagado, sin conexión), el
// formulario de siempre. Mientras se comprueba no se enseña nada, para que no parpadee (lo aprendió Fichaje, v0.1.1).
export function Acceso() {
  const [google, setGoogle] = useState<"comprobando" | "si" | "no">("comprobando");
  const [otro, setOtro] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [yendo, setYendo] = useState(false);

  useEffect(() => {
    const vuelta = leerVueltaGoogle(window.location.hash);
    // Se limpia la dirección sin dejar otra pantalla en el historial (fallo F7).
    if (vuelta) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    const encendido = googleEncendido();
    (async () => {
      if (vuelta && "error" in vuelta) setError(FALLO);
      else if (vuelta) {
        // Mientras se comprueba, «Cargando…»: el formulario no llega a verse.
        try {
          const { error: e } = await supabase().auth.setSession(vuelta);
          if (!e && (await consultarYo())) return window.location.replace("/miembros/");
          await supabase().auth.signOut({ scope: "local" });
          setError(e ? FALLO : SIN_ACCESO);
        } catch {
          await supabase()
            .auth.signOut({ scope: "local" })
            .catch(() => undefined);
          setError(FALLO);
        }
      }
      setGoogle((await encendido) ? "si" : "no");
    })();
  }, []);

  async function conGoogle() {
    setError(null);
    setYendo(true);
    const { error: e } = await supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/entrar/`, queryParams: { prompt: "select_account" } },
    });
    if (e) {
      setYendo(false);
      setError("No se pudo abrir Google. Inténtalo otra vez o usa otro método.");
    }
  }

  if (google === "comprobando") return <p className={propios.cargando}>Cargando…</p>;

  const formulario = (
    <>
      <FormularioEntrar />
      <p className={styles.alternativa}>
        <Link href="/recuperar">¿Olvidaste tu contraseña?</Link>
      </p>
    </>
  );

  return (
    <>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {google === "si" ? (
        <>
          <button type="button" className={propios.google} onClick={conGoogle} disabled={yendo}>
            <svg aria-hidden="true" viewBox="0 0 48 48" width="20" height="20">
              <path
                fill="#EA4335"
                d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.1z"
              />
              <path
                fill="#FBBC05"
                d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.2z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.2C6.6 42.6 14.6 48 24 48z"
              />
            </svg>
            {yendo ? "Un momento…" : "Acceder con Google"}
          </button>
          <button type="button" className={propios.otro} aria-expanded={otro} onClick={() => setOtro(!otro)}>
            Otro método de ingreso
          </button>
          {otro && formulario}
        </>
      ) : (
        formulario
      )}
    </>
  );
}

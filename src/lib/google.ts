import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./supabase/cliente";

/**
 * Entrar con la cuenta de Google (bases v29, 28 dic). Como en Turnos (`docs/entrar-con-google.md` de su repositorio):
 * flujo «implicit» (el cliente tiene `detectSessionInUrl: false`), así que Google vuelve a /entrar/ con
 * `#access_token=…&refresh_token=…` y la página los pasa a `auth.setSession`. La contraseña se mantiene siempre.
 * Interruptor para apagarlo sin borrar nada: poner `false` aquí.
 */
export const ENTRAR_GOOGLE = true;

export type VueltaGoogle = { access_token: string; refresh_token: string } | { error: string } | null;

/** Lee lo que deja Google en la dirección al volver (null si no viene de Google). */
export function leerVueltaGoogle(hash: string): VueltaGoogle {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  const error = p.get("error_description") ?? p.get("error_code") ?? p.get("error");
  if (error) return { error };
  const access_token = p.get("access_token");
  const refresh_token = p.get("refresh_token");
  return access_token && refresh_token ? { access_token, refresh_token } : null;
}

/** ¿Está Google encendido en Supabase? Sin conexión o si tarda, no: se enseña el formulario de siempre. */
export async function googleEncendido(espera = 4000): Promise<boolean> {
  if (!ENTRAR_GOOGLE) return false;
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
      signal: AbortSignal.timeout(espera),
    });
    if (!r.ok) return false;
    const ajustes = (await r.json()) as { external?: { google?: boolean } };
    return ajustes.external?.google === true;
  } catch {
    return false;
  }
}

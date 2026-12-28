import { expect, test, type Page } from "@playwright/test";

// Entrar con Google en /entrar/ (bases v29). Supabase y Google se imitan: no sale nada a la red.

const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
const llave = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: "00000000-0000-4000-8000-000000000001", exp: Math.floor(Date.now() / 1000) + 3600, role: "authenticated" })}.ZmlybWE`;
const usuario = {
  id: "00000000-0000-4000-8000-000000000001",
  aud: "authenticated",
  role: "authenticated",
  email: "ejemplo@gmail.com",
  app_metadata: {},
  user_metadata: {},
  created_at: "2026-12-28T00:00:00Z",
};

async function imitar(page: Page, { google, yo }: { google: boolean; yo?: unknown }) {
  await page.route("**/*.supabase.co/**", (r) => {
    const url = r.request().url();
    if (url.includes("/auth/v1/settings")) return r.fulfill({ json: { external: { google } } });
    if (url.includes("/auth/v1/user")) return r.fulfill({ json: usuario });
    if (url.includes("/rpc/yo_autonomialab")) return r.fulfill({ json: yo ?? null });
    if (url.includes("/auth/v1/authorize")) return r.fulfill({ status: 200, body: "Google (imitado)" });
    return r.fulfill({ json: null });
  });
}

test("con Google encendido: botón arriba y la contraseña en «Otro método de ingreso»", async ({ page }) => {
  await imitar(page, { google: true });
  await page.goto("/entrar/");
  await expect(page.getByRole("button", { name: "Acceder con Google" })).toBeVisible();
  await expect(page.getByPlaceholder("Contraseña")).toHaveCount(0);
  await page.screenshot({ path: "test-results/entrar-google-390.png", fullPage: true });
  await page.getByRole("button", { name: "Otro método de ingreso" }).click();
  await expect(page.getByPlaceholder("Correo")).toBeVisible();
  await expect(page.getByPlaceholder("Contraseña")).toBeVisible();
  await expect(page.getByRole("link", { name: "¿Olvidaste tu contraseña?" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Solicitar acceso" })).toBeVisible();
  await page.screenshot({ path: "test-results/entrar-google-otro-390.png", fullPage: true });
});

test("con Google apagado o sin conexión: el formulario de siempre", async ({ page }) => {
  await imitar(page, { google: false });
  await page.goto("/entrar/");
  await expect(page.getByPlaceholder("Contraseña")).toBeVisible();
  await expect(page.getByRole("button", { name: "Acceder con Google" })).toHaveCount(0);
});

test("el botón lleva a Google y vuelve a /entrar/", async ({ page }) => {
  await imitar(page, { google: true });
  await page.goto("/entrar/");
  await page.getByRole("button", { name: "Acceder con Google" }).click();
  await page.waitForURL(/\/auth\/v1\/authorize/);
  const u = new URL(page.url());
  expect(u.searchParams.get("provider")).toBe("google");
  expect(u.searchParams.get("redirect_to")).toMatch(/\/entrar\/$/);
  expect(u.searchParams.get("prompt")).toBe("select_account");
});

test("vuelta de Google con un correo sin acceso: aviso, sin sesión y la dirección limpia", async ({ page }) => {
  await imitar(page, { google: true, yo: null });
  await page.goto(`/entrar/#access_token=${llave}&refresh_token=r1&expires_in=3600&token_type=bearer`);
  await expect(page.getByRole("alert").filter({ hasText: "Este correo no tiene acceso" })).toBeVisible();
  expect(new URL(page.url()).hash).toBe("");
  expect(await page.evaluate(() => localStorage.getItem("autonomialab.sesion"))).toBeNull();
});

test("vuelta de Google con la cuenta de plataforma: entra y atrás no vuelve a la vuelta de Google", async ({
  page,
}) => {
  await imitar(page, {
    google: true,
    yo: { tipo: "plataforma", nombre: "Ejemplo", email: "ejemplo@gmail.com", cliente: null },
  });
  await page.goto("/");
  await page.goto(`/entrar/#access_token=${llave}&refresh_token=r1&expires_in=3600&token_type=bearer`);
  await page.waitForURL(/\/miembros\/$/);
  await page.goBack();
  expect(page.url()).not.toContain("access_token");
});

test("vuelta de Google con error: aviso y se puede seguir", async ({ page }) => {
  await imitar(page, { google: true });
  await page.goto("/entrar/#error=access_denied&error_description=cancelado");
  await expect(page.getByRole("alert").filter({ hasText: "No se pudo entrar con Google" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Acceder con Google" })).toBeVisible();
});

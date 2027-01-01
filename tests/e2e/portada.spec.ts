import { expect, test } from "@playwright/test";

// Estos tests funcionan con o sin conexión a Supabase: comprueban pantallas, validaciones y errores.

const sinScrollLateral = async (page: import("@playwright/test").Page) => {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(extra).toBeLessThanOrEqual(0);
};

test("las apps para probar y la garantía están en servicios", async ({ page }) => {
  await page.goto("/servicios/");
  await expect(page.getByRole("heading", { name: "Pruébalas ahora" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ver la demo de MultiBar" })).toHaveAttribute(
    "href",
    "https://carta.autonomialab.es",
  );
  await expect(page.getByRole("link", { name: "Ver la demo de Gymbro" })).toHaveAttribute(
    "href",
    "https://gymbro.autonomialab.es",
  );
  await expect(page.getByRole("link", { name: "Ver la demo de SueloPro" })).toHaveAttribute(
    "href",
    "https://suelos.autonomialab.es",
  );
  await expect(page.getByRole("link", { name: "Ver la demo de Turnos" })).toHaveAttribute(
    "href",
    "https://turnos.autonomialab.es",
  );
  await expect(page.getByRole("link", { name: "Ver la demo de Fichaje" })).toHaveAttribute(
    "href",
    "https://fichaje.autonomialab.es",
  );
  await expect(page.getByText("Desde 59 €/mes · Sin permanencia · 15 días de prueba")).toBeVisible();
  await expect(page.getByText("Pruébala", { exact: true })).toHaveCount(5);
  await expect(page.getByRole("heading", { name: "Sin letra pequeña" })).toBeVisible();
  await expect(page.getByText("Si algo falla, lo arreglamos en 24 horas")).toBeVisible();
});

test("la portada muestra qué hacemos, las apps, la garantía y el pie", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("autonomIA Lab").first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Trabaja como una gran empresa, sin pagar como una.",
  );
  await expect(page).toHaveTitle("autonomIA Lab | Compite como los grandes");
  // 1 ene: barra de arriba con el icono (vuelve a la portada) e «Iniciar sesión», que lleva a /entrar/.
  const barra = page.getByRole("navigation", { name: "Cuenta" });
  await expect(barra.getByRole("link", { name: "autonomIA Lab, inicio" })).toHaveAttribute("href", "/");
  const entrar = barra.getByRole("link", { name: "Iniciar sesión" });
  await expect(entrar).toHaveAttribute("href", "/entrar/");
  expect((await entrar.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(page.getByText("Compite como los grandes")).toHaveCount(2); // arriba y en el pie
  const subtitulo = page.getByText("Herramientas potentes para autónomos y pymes. Hechas para tu forma de trabajar.");
  await expect(subtitulo).toBeVisible();
  // 1 ene: titular en dos colores («sin pagar como una.» en azul) y subtítulo en blanco suave, no en azul.
  await expect(page.locator("h1 span")).toHaveText("sin pagar como una.");
  await expect(page.locator("h1 span")).toHaveCSS("color", "rgb(91, 156, 255)");
  await expect(subtitulo).toHaveCSS("color", "rgb(215, 218, 224)");
  for (const v of [
    "Sabes en qué punto está todo.",
    "Fácil desde el primer día.",
    "Precio claro y sin permanencia.",
    "Tus datos son tuyos.",
    "Ayuda rápida por WhatsApp.",
  ])
    await expect(page.getByText(v)).toBeVisible();
  await expect(page.getByText("Ayuda a cualquier hora")).toHaveCount(0); // hasta que funcione el asistente de IA
  await expect(page.getByText(/Sevilla|robot|celular/)).toHaveCount(0);
  await expect(page.getByPlaceholder("Contraseña")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Escríbenos por WhatsApp" })).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\/34665315582\?text=/,
  );
  // 31 dic (Carlos): fuera de la portada «Ver ejemplos», las apps, «Sin letra pequeña» y la frase de servicios.
  for (const fuera of [
    "Ver ejemplos",
    "Pruébalas ahora",
    "Sin letra pequeña",
    "Inteligencia artificial y aplicaciones a medida",
  ])
    await expect(page.getByText(fuera)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "¿Cuál es tu caso?" })).toBeVisible();
  await expect(page.getByText("Ver precios y herramientas")).toHaveCount(2);
  await expect(page.getByText("«Lo hago todo yo.»")).toBeVisible();
  await expect(page.getByText("«Tengo gente trabajando conmigo.»")).toBeVisible();
  // 31 dic: diseño editorial, sin cajas ni iconos.
  await expect(page.locator("#t-servicios ~ ul svg")).toHaveCount(0);
  const caja = await page
    .getByRole("link", { name: /^Autónomos / })
    .evaluate((e) => [getComputedStyle(e).borderTopWidth, getComputedStyle(e).backgroundColor]);
  expect(caja).toEqual(["0px", "rgba(0, 0, 0, 0)"]);
  // Cierre alineado a la izquierda (31 dic).
  await expect(page.locator("#t-cierre")).toHaveCSS("text-align", "left");
  await expect(
    page.getByText("Deja de apagar fuegos. Tu día organizado y bajo control, para que todo marche."),
  ).toBeVisible();
  await expect(page.getByText("Tu equipo coordinado: sabes quién hace qué y qué está hecho.")).toBeVisible();
  // Cierre (31 dic): mismo fondo que la cabecera y su botón de WhatsApp.
  await expect(
    page.getByRole("heading", { name: "Tu negocio merece funcionar como el de los grandes." }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Cuéntanos tu caso por WhatsApp" })).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\/34665315582\?text=/,
  );
  await expect(page.getByRole("link", { name: /^Autónomos / })).toHaveAttribute("href", "/autonomos/");
  await expect(page.getByRole("link", { name: /^Pymes / })).toHaveAttribute("href", "/pymes/");
  await expect(page.getByRole("link", { name: /^Empresas / })).toHaveCount(0); // 31 dic: solo Autónomos y Pymes
  const pie = page.getByRole("contentinfo");
  await expect(pie.getByRole("link", { name: "Aviso legal" })).toHaveAttribute("href", "/aviso-legal/");
  await expect(pie.getByRole("link", { name: "Política de privacidad" })).toHaveAttribute("href", "/privacidad/");
  await expect(pie.getByRole("link", { name: "Política de cookies" })).toHaveAttribute("href", "/cookies/");
  await expect(pie.getByText("hola@autonomialab.es")).toHaveCount(0); // apagado hasta que exista el buzón
  await expect(pie.getByRole("link", { name: "Acceso miembros" })).toHaveAttribute("href", "/entrar/");
  await sinScrollLateral(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "test-results/portada-390.png", fullPage: true });
});

// Sin Google (apagado o sin conexión), /entrar/ enseña directamente el formulario de siempre.
const sinGoogle = (page: import("@playwright/test").Page) =>
  page.route("**/auth/v1/settings", (r) => r.fulfill({ json: { external: { google: false } } }));

test("Acceso miembros lleva a entrar, solicitar acceso y recuperar", async ({ page }) => {
  await sinGoogle(page);
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Acceso miembros" }).click();
  await expect(page).toHaveURL(/\/entrar\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Acceso miembros");
  await expect(page.getByRole("link", { name: "Solicitar acceso" })).toHaveAttribute("href", "/solicitar/");
  await expect(page.getByRole("link", { name: "¿Olvidaste tu contraseña?" })).toHaveAttribute("href", "/recuperar/");
  await sinScrollLateral(page);
  await page.screenshot({ path: "test-results/entrar-390.png", fullPage: true });
});

test("las páginas legales existen con su título", async ({ page }) => {
  for (const [ruta, titulo] of [
    ["/aviso-legal/", "Aviso legal"],
    ["/privacidad/", "Política de privacidad"],
    ["/cookies/", "Política de cookies"],
  ]) {
    await page.goto(ruta);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(titulo);
    await expect(page.getByRole("contentinfo")).toBeVisible();
  }
  await page.screenshot({ path: "test-results/cookies-390.png", fullPage: true });
});

test("Entrar con datos incorrectos (o sin conexión) muestra un error claro", async ({ page }) => {
  await sinGoogle(page);
  await page.goto("/entrar/");
  await page.getByPlaceholder("Correo").fill("ejemplo@ejemplo.com");
  await page.getByPlaceholder("Contraseña").fill("ejemplo");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: /Correo o contraseña incorrectos|Inténtalo de nuevo/ }),
  ).toBeVisible();
});

test("sin sesión, miembros y administración llevan a Acceso miembros", async ({ page }) => {
  await page.goto("/miembros");
  await expect(page).toHaveURL(/\/entrar\/$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/entrar\/$/);
});

test("/registro lleva a solicitar acceso", async ({ page }) => {
  await page.goto("/registro");
  await expect(page).toHaveURL(/\/solicitar\/$/);
});

test("Solicitar acceso pide un correo válido y lo conserva", async ({ page }) => {
  await page.goto("/solicitar");
  await expect(page.getByRole("heading", { name: "Solicitar acceso" })).toBeVisible();
  await page.screenshot({ path: "test-results/solicitar-390.png", fullPage: true });
  await page.getByLabel("Correo").fill("ejemplo@sin-punto");
  await page.getByRole("button", { name: "Solicitar acceso" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Revisa el correo" })).toBeVisible();
  await expect(page.getByLabel("Correo")).toHaveValue("ejemplo@sin-punto");
  await sinScrollLateral(page);
});

test("Nueva contraseña comprueba que coincidan", async ({ page }) => {
  await page.goto("/nueva-contrasena");
  await page.getByLabel("Contraseña", { exact: true }).fill("unaclave8");
  await page.getByLabel("Repite la contraseña").fill("otraclave8");
  await page.getByRole("button", { name: "Guardar contraseña" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Las contraseñas no coinciden." })).toBeVisible();
});

test("los enlaces caducados se explican", async ({ page }) => {
  await page.goto("/auth/confirmar?error=access_denied&error_code=otp_expired");
  await expect(page).toHaveURL(/\/confirmado\/\?motivo=caducado$/);
  await expect(page.getByRole("heading", { name: "El enlace ha caducado" })).toBeVisible();
  await page.goto("/auth/confirmar?siguiente=/nueva-contrasena&code=falso");
  await expect(page.getByRole("heading", { name: "El enlace no sirve" })).toBeVisible();
});

test("un enlace de correo que llega a la portada pasa a /auth/confirmar", async ({ page }) => {
  await page.goto("/?token_hash=falso&type=recovery");
  await expect(page).toHaveURL(/\/confirmado\/\?motivo=contrasena$/);
});

test("Recuperar contraseña pide un correo válido", async ({ page }) => {
  await page.goto("/recuperar");
  await page.getByLabel("Correo").fill("ejemplo@sin-punto");
  await page.getByRole("button", { name: "Enviar enlace" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Revisa el correo" })).toBeVisible();
});

test("la página de servicios enseña los 9 servicios, los productos y lleva a WhatsApp", async ({ page }) => {
  await page.goto("/servicios/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("en tu negocio");
  for (const t of [
    "Agentes de IA",
    "Automatizaciones",
    "Diagnóstico de IA",
    "Formación en IA",
    "Aplicaciones web empresariales a medida",
    "CRM a medida",
    "Páginas web profesionales",
    "Alojamiento y mantenimiento",
    "Ficha de Google y reseñas",
  ])
    await expect(page.getByRole("heading", { name: t, exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "¿Agente o automatización?" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ver la demo de MultiBar" })).toHaveAttribute(
    "href",
    "https://carta.autonomialab.es",
  );
  await expect(page.getByRole("heading", { name: "Pruébalas ahora" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sin letra pequeña" })).toBeVisible();
  await expect(page.getByText("Próximamente")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Pedir un diagnóstico" })).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\/34665315582\?text=/,
  );
  await sinScrollLateral(page);
  await page.screenshot({ path: "test-results/servicios-390.png", fullPage: true });
});

test("servicios cambia según el perfil, lo recuerda y se puede volver a la versión para todos", async ({ page }) => {
  await page.goto("/servicios/?para=autonomos"); // desde el 31 dic la portada lleva a /autonomos/
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Haces de todo. Que lo repetitivo se haga solo.");
  await expect(
    page.getByRole("group", { name: "Ver para:" }).getByRole("button", { name: "Autónomos" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("h3").first()).toHaveText("Diagnóstico de IA");
  await expect(page.getByText("Para ti").first()).toBeVisible();
  await sinScrollLateral(page);
  await page.screenshot({ path: "test-results/servicios-autonomos-390.png", fullPage: true });

  await page.getByRole("button", { name: "Empresas" }).click();
  await expect(page).toHaveURL(/\?para=empresas$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("integradas en cómo ya trabajáis");
  await expect(page.locator("h3").nth(1)).toHaveText("Aplicaciones web empresariales a medida");
  await expect(page.getByRole("link", { name: "Contactar por WhatsApp" })).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\/34665315582\?text=/,
  );
  await page.screenshot({ path: "test-results/servicios-empresas-390.png", fullPage: true });

  // Sin ?para=, el móvil recuerda el último perfil.
  await page.goto("/servicios/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("integradas en cómo ya trabajáis");
  await page.getByRole("button", { name: "Ver la página para todos" }).click();
  await expect(page).toHaveURL(/\/servicios\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("en tu negocio");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("en tu negocio");

  await page.goto("/servicios/?para=pymes");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tu equipo, tus clientes y tus datos, en orden.");
  await page.goto("/servicios/?para=otra");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("en tu negocio");
});

// 31 dic: en el móvil el efecto de «¿Cuál es tu caso?» no se queda pegado tras tocar (el :hover solo en ordenador).
test.describe("en pantalla táctil", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test("tras tocar una fila, la frase vuelve a blanco y la flecha a su sitio", async ({ page }) => {
    await page.goto("/");
    const fila = page.getByRole("link", { name: /^Pymes / });
    await fila.evaluate((e) => e.addEventListener("click", (ev) => ev.preventDefault()));
    const antes = await fila
      .locator("span")
      .nth(1)
      .evaluate((e) => getComputedStyle(e).color);
    await fila.tap();
    await page.waitForTimeout(300);
    expect(
      await fila
        .locator("span")
        .nth(1)
        .evaluate((e) => getComputedStyle(e).color),
    ).toBe(antes);
    expect(await fila.locator("span[aria-hidden]").evaluate((e) => getComputedStyle(e).transform)).toMatch(
      /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/,
    );
  });
});

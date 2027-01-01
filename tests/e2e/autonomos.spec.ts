import { expect, test } from "@playwright/test";

const WHATSAPP = /^https:\/\/wa\.me\/34665315582\?text=/;

test("la tarjeta Autónomos de la portada abre su página", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /^Autónomos / }).click();
  await expect(page).toHaveURL(/\/autonomos\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Deja de apagar fuegos todo el día.");
});

test("la página de Autónomos tiene sus textos, enlaces y el pie", async ({ page }) => {
  await page.goto("/autonomos/");
  await expect(page).toHaveTitle("Autónomos — autonomIA Lab");
  await expect(
    page.getByText("Organiza tu jornada para que todo marche. Y al acabar, sabrás todo lo que has resuelto."),
  ).toBeVisible();

  const botones = page.getByRole("link", { name: "Cuéntanos tu caso por WhatsApp" });
  await expect(botones).toHaveCount(2); // cabecera y cierre
  for (const b of await botones.all()) await expect(b).toHaveAttribute("href", WHATSAPP);
  const flotante = page.getByRole("link", { name: "Escríbenos por WhatsApp" });
  await expect(flotante).toHaveAttribute("href", WHATSAPP);
  await expect(flotante).toHaveCSS("position", "fixed");

  for (const t of [
    "¿Te suena?",
    "Así cambia tu día",
    "Cómo funciona",
    "Precios",
    "Ejemplos de lo que hacemos",
    "Lo que más nos preguntan",
    "Tu negocio merece funcionar como el de los grandes.",
  ])
    await expect(page.getByRole("heading", { name: t, exact: true })).toBeVisible();
  for (const t of [
    "Vas de un lado a otro resolviendo imprevistos.",
    "Te llaman mientras trabajas y se te olvidan cosas.",
    "Pierdes tiempo buscando presupuestos y mensajes.",
    "No sabes bien quién te debe dinero.",
    "Llegas a casa sin saber qué has dejado hecho.",
    "No es culpa tuya. Es que nadie te ha dado las herramientas.",
    "Empiezas sabiendo qué toca hoy.",
    "Trabajos, clientes y citas en orden y a mano. Todo marcha.",
    "Al acabar, sabes todo lo que has resuelto.",
    "Herramientas listas para usar",
    "Desde 19 €/mes",
    "Herramientas a medida",
    "Presupuesto cerrado y sin compromiso",
    "Sin permanencia · Sin costes ocultos · Prueba antes de pagar",
  ])
    await expect(page.getByText(t, { exact: true })).toBeVisible();

  const pasos = page.getByRole("list").filter({ hasText: "Nos cuentas" }).getByRole("listitem");
  await expect(pasos).toHaveText([
    "01Nos cuentas por WhatsApp qué te quita tiempo.",
    "02Te preparamos una prueba funcionando.",
    "03Si te convence, la usas. Sin permanencia.",
  ]);

  for (const [nombre, url] of [
    ["Gymbro", "https://gymbro.autonomialab.es"],
    ["MultiBar", "https://carta.autonomialab.es"],
    ["SueloPro", "https://suelos.autonomialab.es"],
  ])
    await expect(page.getByRole("link", { name: `Probar demo de ${nombre}` })).toHaveAttribute("href", url);

  // Preguntas desplegables: cerradas al principio, se abren al tocarlas.
  for (const [p, r] of [
    ["¿Y si no sé usarla?", "Te la dejamos montada y te enseñamos."],
    ["¿Y si me quiero ir?", "Te vas cuando quieras, y tus datos son tuyos."],
  ]) {
    await expect(page.getByText(r)).toBeHidden();
    await page.getByText(p).click();
    await expect(page.getByText(r)).toBeVisible();
  }

  await expect(page.getByLabel("Ir a la portada")).toHaveAttribute("href", "/");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Acceso miembros" })).toHaveAttribute(
    "href",
    "/entrar/",
  );
  await expect(page.locator("body")).not.toContainText(/papeleo/i);
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(extra).toBeLessThanOrEqual(0);
});

// El brillo azul de la imagen para compartir: si el navegador no acepta el degradado, no se pinta nada.
test("la cabecera y el cierre llevan el fondo de la marca", async ({ page }) => {
  for (const ruta of ["/", "/autonomos/", "/pymes/"]) {
    await page.goto(ruta);
    const fondos = await page.evaluate(() =>
      [...document.querySelectorAll(".fondo-marca")].map((e) => getComputedStyle(e).backgroundImage),
    );
    expect(fondos.length).toBe(2); // cabecera y cierre
    for (const f of fondos) expect(f).toContain("radial-gradient");
  }
});

test("la tarjeta Pymes de la portada abre su página", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /^Pymes / }).click();
  await expect(page).toHaveURL(/\/pymes\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Deja de perseguir a tu equipo para saber cómo va todo.",
  );
});

test("la página de Pymes tiene sus textos, enlaces y el pie", async ({ page }) => {
  await page.goto("/pymes/");
  await expect(page).toHaveTitle("Pymes — autonomIA Lab");
  await expect(page.getByText("Pymes", { exact: true })).toBeVisible();
  await expect(
    page.getByText(
      "Tu empresa funcionando aunque no estés encima. Sabes quién hace qué y qué está hecho, sin preguntar.",
    ),
  ).toBeVisible();
  const botones = page.getByRole("link", { name: "Cuéntanos tu caso por WhatsApp" });
  await expect(botones).toHaveCount(2);
  for (const b of await botones.all()) await expect(b).toHaveAttribute("href", WHATSAPP);
  const flotante = page.getByRole("link", { name: "Escríbenos por WhatsApp" });
  await expect(flotante).toHaveAttribute("href", WHATSAPP);
  await expect(flotante).toHaveCSS("position", "fixed");
  for (const t of [
    "Te pasas el día preguntando «¿esto está hecho?».",
    "Cada uno lo apunta a su manera, o no lo apunta.",
    "Si falta alguien, nadie sabe cómo iba lo suyo.",
    "Te enteras de los problemas cuando el cliente ya se ha quejado.",
    "No puedes irte un día sin que suene el teléfono.",
    "El control horario, en papel o en un Excel que nadie rellena.",
    "No es culpa tuya. Es que nadie te ha dado las herramientas.",
    "Abres el móvil y ves quién hace qué y qué está hecho.",
    "Tu equipo sabe qué le toca sin que se lo digas.",
    "Te enteras de los retrasos antes que el cliente.",
    "Al acabar el día, sabes todo lo que ha hecho tu equipo.",
    "Desde 19 €/mes",
    "Sin permanencia · Sin costes ocultos · Prueba antes de pagar",
  ])
    await expect(page.getByText(t, { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Tu negocio merece funcionar como el de los grandes." }),
  ).toBeVisible();
  for (const nombre of ["Gymbro", "MultiBar", "SueloPro"])
    await expect(page.getByRole("link", { name: `Probar demo de ${nombre}` })).toHaveAttribute("href", /^https:\/\//);
  await page.getByText("¿Y si me quiero ir?").click();
  await expect(page.getByText("Te vas cuando quieras, y tus datos son tuyos.")).toBeVisible();
  await expect(page.getByLabel("Ir a la portada")).toHaveAttribute("href", "/");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Acceso miembros" })).toHaveAttribute(
    "href",
    "/entrar/",
  );
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(extra).toBeLessThanOrEqual(0);
});

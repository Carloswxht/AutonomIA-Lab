import { expect, test } from "@playwright/test";

// Icono de autonomIA Lab (31 dic): enlazado en el <head> de todas las páginas y en el manifest.
for (const ruta of ["/", "/autonomos/", "/pymes/", "/servicios/", "/entrar/"]) {
  test(`${ruta} enlaza el icono y el manifest`, async ({ page }) => {
    await page.goto(ruta);
    const cabeza = page.locator("head");
    await expect(cabeza.locator('link[rel="icon"][href^="/favicon.ico"]')).toHaveCount(1);
    await expect(cabeza.locator('link[rel="icon"][href="/favicon.svg"][type="image/svg+xml"]')).toHaveCount(1);
    await expect(cabeza.locator('link[rel="apple-touch-icon"][href="/apple-touch-icon.png"]')).toHaveCount(1);
    await expect(cabeza.locator('link[rel="manifest"][href="/manifest.webmanifest"]')).toHaveCount(1);
  });
}

test("los iconos existen con su tamaño y el manifest los lista", async ({ page, request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.name).toBe("autonomIA Lab");
  expect(manifest.icons.map((i: { src: string }) => i.src)).toEqual([
    "/icon-192.png",
    "/icon-512.png",
    "/icon-maskable-512.png",
  ]);
  await page.goto("/");
  for (const [src, lado] of [
    ["/apple-touch-icon.png", 180],
    ["/icon-192.png", 192],
    ["/icon-512.png", 512],
    ["/icon-maskable-512.png", 512],
    ["/favicon.svg", 512],
  ] as const) {
    const medida = await page.evaluate(async (s) => {
      const img = new Image();
      img.src = s;
      await img.decode();
      return img.naturalWidth;
    }, src);
    expect(medida, src).toBe(lado);
  }
  const ico = await request.get("/favicon.ico");
  expect(ico.ok()).toBe(true);
  const datos = await ico.body();
  expect(datos.readUInt16LE(4)).toBe(3); // 16, 32 y 48 px
});

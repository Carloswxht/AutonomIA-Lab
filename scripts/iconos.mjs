// Hace los PNG y el favicon.ico del icono de autonomIA Lab a partir de public/iconos/. Uso: node scripts/iconos.mjs
// Icono de la app y del acceso directo (Carlos, 2 ene): «[a]» de la foto de perfil, public/iconos/icono-app.png
// (1024 px, cuadrado entero: Android e iPhone le ponen su forma). Desde ese mismo día, también la pestaña (favicon).
// Se dibujan con Chromium (Playwright), igual que los ve el navegador.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const RAIZ = new URL("..", import.meta.url);
const fuente = (nombre) =>
  nombre.endsWith(".png")
    ? `data:image/png;base64,${readFileSync(new URL(`public/iconos/${nombre}`, RAIZ)).toString("base64")}`
    : `data:image/svg+xml;base64,${Buffer.from(readFileSync(new URL(`public/iconos/${nombre}.svg`, RAIZ))).toString("base64")}`;

// [fuente, tamaño, destino]. La marca de icono-app.png ya cae dentro de la zona segura de Android (círculo del 80 %),
// así que sirve también de «maskable».
const PNG = [
  ["icono-app.png", 180, "public/apple-touch-icon.png"], // el iPhone le pone él las esquinas
  ["icono-app.png", 192, "public/icon-192.png"],
  ["icono-app.png", 512, "public/icon-512.png"],
  ["icono-app.png", 512, "public/icon-maskable-512.png"], // Android lo recorta a su forma (redondo en la mayoría)
];
// Pestaña (Carlos, 2 ene: «nuestro icono es la a con los corchetes»): también el «[a]», en todos los tamaños.
// public/favicon.svg lleva dentro ese mismo dibujo (PNG de 256 px).
const ICO = [
  ["icono-app.png", 16],
  ["icono-app.png", 32],
  ["icono-app.png", 48],
];

const navegador = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
// esquinas: en la pestaña, esquinas redondeadas al 22 % (como el icono anterior); además, el .ico necesita PNG con
// transparencia (RGBA) o Next no compila.
async function dibujar(nombre, lado, esquinas = false) {
  const pagina = await navegador.newPage({ viewport: { width: lado, height: lado }, deviceScaleFactor: 1 });
  await pagina.setContent(
    `<style>html,body{margin:0;background:transparent}img{display:block${esquinas ? ";border-radius:22%" : ""}}</style>` +
      `<img src="${fuente(nombre)}" width="${lado}" height="${lado}">`,
  );
  await pagina.waitForFunction(() => document.images[0].complete);
  const png = await pagina.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: lado, height: lado } });
  await pagina.close();
  return png;
}

for (const [nombre, lado, destino] of PNG) writeFileSync(new URL(destino, RAIZ), await dibujar(nombre, lado));

const p256 = (await dibujar("icono-app.png", 256, true)).toString("base64");
writeFileSync(
  new URL("public/favicon.svg", RAIZ),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><title>autonomIA Lab</title>` +
    `<image width="512" height="512" href="data:image/png;base64,${p256}"/></svg>\n`,
);

// ICO con PNG dentro (lo leen todos los navegadores actuales).
const imagenes = [];
for (const [nombre, lado] of ICO) imagenes.push([lado, await dibujar(nombre, lado, true)]);
const cabecera = Buffer.alloc(6 + 16 * imagenes.length);
cabecera.writeUInt16LE(0, 0);
cabecera.writeUInt16LE(1, 2);
cabecera.writeUInt16LE(imagenes.length, 4);
let desplazamiento = cabecera.length;
imagenes.forEach(([lado, png], i) => {
  const o = 6 + 16 * i;
  cabecera.writeUInt8(lado, o);
  cabecera.writeUInt8(lado, o + 1);
  cabecera.writeUInt16LE(1, o + 4); // planos
  cabecera.writeUInt16LE(32, o + 6); // bits por píxel
  cabecera.writeUInt32LE(png.length, o + 8);
  cabecera.writeUInt32LE(desplazamiento, o + 12);
  desplazamiento += png.length;
});
writeFileSync(new URL("src/app/favicon.ico", RAIZ), Buffer.concat([cabecera, ...imagenes.map(([, p]) => p)]));
await navegador.close();
console.log("Iconos hechos");

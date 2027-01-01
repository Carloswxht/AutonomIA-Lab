// Hace los PNG y el favicon.ico del icono de autonomIA Lab a partir de los SVG de public/iconos/
// (que salen de scripts/icono-svg.py). Uso: node scripts/iconos.mjs
// Se dibujan con Chromium (Playwright), igual que los ve el navegador.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const RAIZ = new URL("..", import.meta.url);
const svg = (nombre) => readFileSync(new URL(`public/iconos/${nombre}.svg`, RAIZ), "utf8");

// [svg, tamaño, destino]. En 32 px o menos, sin corchetes (icono-pequeno) para que se vea nítido.
const PNG = [
  ["icono-cuadrado", 180, "public/apple-touch-icon.png"], // el iPhone le pone él las esquinas
  ["icono", 192, "public/icon-192.png"],
  ["icono", 512, "public/icon-512.png"],
  ["icono-maskable", 512, "public/icon-maskable-512.png"], // Android lo recorta a su forma
];
const ICO = [
  ["icono-pequeno", 16],
  ["icono-pequeno", 32],
  ["icono", 48],
];

const navegador = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
async function dibujar(nombre, lado) {
  const pagina = await navegador.newPage({ viewport: { width: lado, height: lado }, deviceScaleFactor: 1 });
  const datos = Buffer.from(svg(nombre)).toString("base64");
  await pagina.setContent(
    `<style>html,body{margin:0;background:transparent}img{display:block}</style>` +
      `<img src="data:image/svg+xml;base64,${datos}" width="${lado}" height="${lado}">`,
  );
  await pagina.waitForFunction(() => document.images[0].complete);
  const png = await pagina.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: lado, height: lado } });
  await pagina.close();
  return png;
}

for (const [nombre, lado, destino] of PNG) writeFileSync(new URL(destino, RAIZ), await dibujar(nombre, lado));

// ICO con PNG dentro (lo leen todos los navegadores actuales).
const imagenes = [];
for (const [nombre, lado] of ICO) imagenes.push([lado, await dibujar(nombre, lado)]);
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

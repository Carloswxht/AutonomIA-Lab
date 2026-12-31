"""Icono de autonomIA Lab (Carlos, 31 dic): «[A▮]» en JetBrains Mono negrita, convertido a formas.

Uso: python3 -I scripts/icono-svg.py RUTA/jetbrains-mono-latin-700-normal.woff2
(la fuente sale del paquete de npm @fontsource/jetbrains-mono, licencia OFL en
src/fuentes/licencias/OFL-jetbrains-mono.txt; no se guarda en el repositorio: solo sus formas, dentro de los SVG). Escribe en public/iconos/ los SVG de los que sale todo lo demás
(scripts/iconos.mjs hace los PNG y el ICO).
"""

import sys
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

FONDO, BRILLO, GRIS, BLANCO, CURSOR = "#0d1526", "#3b82f6", "#4b5a78", "#f5f5f5", "#3b82f6"
LADO = 512
SALIDA = Path(__file__).resolve().parent.parent / "public" / "iconos"

fuente = TTFont(sys.argv[1])
assert fuente["OS/2"].usWeightClass == 700, "hace falta la negrita (700)"
glifos, mapa = fuente.getGlyphSet(), fuente.getBestCmap()


def forma(letra):
    pen = SVGPathPen(glifos)
    glifos[mapa[ord(letra)]].draw(pen)
    return pen.getCommands()


# Medidas en unidades de la fuente (1000 por em; altura de mayúscula 730). Borde de tinta de cada letra:
TINTA = {"[": (185, 465), "A": (35, 565), "]": (135, 415)}
CURSOR_ANCHO, HUECO, HUECO_A = 240, 50, 60


def contenido(con_corchetes):
    """Piezas (tipo, x en unidades, dato) de izquierda a derecha y el ancho total en unidades."""
    piezas, x = [], 0
    orden = ["[", "A", "cursor", "]"] if con_corchetes else ["A", "cursor"]
    for i, p in enumerate(orden):
        if i:
            x += HUECO_A if orden[i - 1] == "[" else HUECO
        if p == "cursor":
            piezas.append(("cursor", x, None))
            x += CURSOR_ANCHO
        else:
            ini, fin = TINTA[p]
            piezas.append(("letra", x - ini, p))
            x += fin - ini
    return piezas, x


def svg(con_corchetes, ancho_contenido, redondo):
    piezas, total = contenido(con_corchetes)
    escala = ancho_contenido * LADO / total
    x0 = (LADO - total * escala) / 2
    base = LADO / 2 + 365 * escala  # la mitad de la mayúscula (730 / 2) en el centro del icono
    radio = round(LADO * 0.22, 1) if redondo else 0
    partes = []
    for tipo, x, letra in piezas:
        if tipo == "cursor":
            partes.append(
                f'<rect x="{x0 + x * escala:.2f}" y="{base - 730 * escala:.2f}" '
                f'width="{CURSOR_ANCHO * escala:.2f}" height="{730 * escala:.2f}" fill="{CURSOR}"/>'
            )
        else:
            color = BLANCO if letra == "A" else GRIS
            partes.append(
                f'<path fill="{color}" transform="translate({x0 + x * escala:.2f} {base:.2f}) '
                f'scale({escala:.5f} {-escala:.5f})" d="{forma(letra)}"/>'
            )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {LADO} {LADO}" width="{LADO}" height="{LADO}">'
        f'<title>autonomIA Lab</title>'
        f'<defs><radialGradient id="b" gradientUnits="userSpaceOnUse" cx="256" cy="0" r="330" '
        f'gradientTransform="translate(0 0) scale(1 0.75)">'
        f'<stop offset="0" stop-color="{BRILLO}" stop-opacity="0.55"/>'
        f'<stop offset="1" stop-color="{BRILLO}" stop-opacity="0"/></radialGradient>'
        f'<clipPath id="c"><rect width="{LADO}" height="{LADO}" rx="{radio}"/></clipPath></defs>'
        f'<g clip-path="url(#c)"><rect width="{LADO}" height="{LADO}" fill="{FONDO}"/>'
        f'<rect width="{LADO}" height="{LADO}" fill="url(#b)"/>{"".join(partes)}</g></svg>\n'
    )


SALIDA.mkdir(parents=True, exist_ok=True)
# Completo (con corchetes): web, manifest. Pequeño (sin corchetes): 32 px o menos, pestaña del navegador.
(SALIDA / "icono.svg").write_text(svg(True, 0.76, True))
(SALIDA / "icono-pequeno.svg").write_text(svg(False, 0.70, True))
(SALIDA.parent / "favicon.svg").write_text(svg(False, 0.70, True))  # pestaña del navegador
# Sin esquinas redondas: iPhone y Android recortan ellos el icono a su forma.
(SALIDA / "icono-cuadrado.svg").write_text(svg(True, 0.76, False))
# «maskable»: todo dentro del círculo seguro (40 % del lado de radio).
(SALIDA / "icono-maskable.svg").write_text(svg(True, 0.64, False))
print("SVG escritos en", SALIDA)

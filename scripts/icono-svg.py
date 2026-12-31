"""Icono de autonomIA Lab (Carlos, 31 dic): «[a▮]» con la «a» redonda de la marca, convertido a formas.

Uso: python3 -I scripts/icono-svg.py
Usa la letra de la marca, src/fuentes/autonomia-mono-600-a-redonda.woff2 (IBM Plex Mono 600 con la «a» redonda;
JetBrains Mono no la tiene). Solo sus formas van dentro de los SVG. Escribe en public/iconos/ los SVG de los que sale todo lo demás
(scripts/iconos.mjs hace los PNG y el ICO).
"""

import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

FONDO, BRILLO, GRIS, BLANCO, CURSOR = "#0d1526", "#3b82f6", "#4b5a78", "#f5f5f5", "#3b82f6"
LADO = 512
RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "public" / "iconos"

fuente = TTFont(sys.argv[1] if len(sys.argv) > 1 else RAIZ / "src" / "fuentes" / "autonomia-mono-600-a-redonda.woff2")
glifos, mapa = fuente.getGlyphSet(), fuente.getBestCmap()
ALTURA_X = fuente["OS/2"].sxHeight


def limites(letra):
    pen = BoundsPen(glifos)
    glifos[mapa[ord(letra)]].draw(pen)
    return pen.bounds  # (x min, y min, x max, y max)


def forma(letra):
    pen = SVGPathPen(glifos)
    glifos[mapa[ord(letra)]].draw(pen)
    return pen.getCommands()


# Medidas en unidades de la fuente (1000 por em). El cursor, quieto, tan alto como la «a» (altura x).
TINTA = {c: (limites(c)[0], limites(c)[2]) for c in "[a]"}
CURSOR_ANCHO, HUECO, HUECO_A = 230, 95, 60


def contenido(con_corchetes):
    """Piezas (tipo, x en unidades, dato) de izquierda a derecha y el ancho total en unidades."""
    piezas, x = [], 0
    orden = ["[", "a", "cursor", "]"] if con_corchetes else ["a", "cursor"]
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
    # Centro vertical: de arriba a abajo de lo que se ve (con corchetes, los corchetes; sin ellos, la «a»).
    abajo, arriba = (limites("[")[1], limites("[")[3]) if con_corchetes else (limites("a")[1], limites("a")[3])
    base = LADO / 2 + (abajo + arriba) / 2 * escala
    radio = round(LADO * 0.22, 1) if redondo else 0
    partes = []
    for tipo, x, letra in piezas:
        if tipo == "cursor":
            partes.append(
                f'<rect x="{x0 + x * escala:.2f}" y="{base - ALTURA_X * escala:.2f}" '
                f'width="{CURSOR_ANCHO * escala:.2f}" height="{ALTURA_X * escala:.2f}" fill="{CURSOR}"/>'
            )
        else:
            color = BLANCO if letra == "a" else GRIS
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

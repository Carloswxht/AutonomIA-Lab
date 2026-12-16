"""Fuentes de la web con la «a» redonda de serie (Carlos, 16 dic: «trabajemos siempre con la redonda»).

Toma las fuentes originales de Google Fonts (github.com/google/fonts, licencia OFL), fija el peso,
cambia la «a» de dos pisos (y á, à, â, ä, ã, å, ª…) por la redonda que cada fuente ya trae
(Space Grotesk ss01, Work Sans ss06, IBM Plex Mono ss01) y guarda un woff2 latino en src/fuentes/.

Uso: python3 scripts/fuentes-a-redonda.py CARPETA_CON_LAS_TTF
  CARPETA: SpaceGrotesk[wght].ttf, WorkSans[wght].ttf, IBMPlexMono-SemiBold.ttf
Licencias (OFL 1.1) en src/fuentes/licencias/.
"""
import sys
from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

# Latín básico, Latin-1, Latín ampliado A y puntuación (lo que usa una web en español).
RANGOS = list(range(0x20, 0x7F)) + list(range(0xA0, 0x180)) + list(range(0x2000, 0x2070)) + [0x20AC, 0x2122, 0x2190, 0x2192, 0x2212]

# (original, feature de la «a» redonda, pesos, archivo de salida, nombre de familia de la copia).
# IBM Plex tiene el nombre «Plex» reservado (licencia OFL): su copia cambiada se llama «autonomIA Mono».
FUENTES = [
    ("SpaceGrotesk[wght].ttf", "ss01", [500, 600], "space-grotesk", "Space Grotesk A Redonda"),
    ("WorkSans[wght].ttf", "ss06", [400, 600], "work-sans", "Work Sans A Redonda"),
    ("IBMPlexMono-SemiBold.ttf", "ss01", [None], "autonomia-mono", "autonomIA Mono"),
]


def renombrar(fuente: TTFont, familia: str, peso: int) -> None:
    """Nombre propio dentro de la fuente (la licencia OFL lo pide para versiones cambiadas)."""
    estilo = "Regular" if peso == 400 else str(peso)
    completo = f"{familia} {estilo}"
    tabla = fuente["name"]
    for registro in list(tabla.names):
        if registro.nameID in (1, 16):
            tabla.setName(familia, registro.nameID, registro.platformID, registro.platEncID, registro.langID)
        elif registro.nameID in (2, 17):
            tabla.setName(estilo, registro.nameID, registro.platformID, registro.platEncID, registro.langID)
        elif registro.nameID in (3, 4):
            tabla.setName(completo, registro.nameID, registro.platformID, registro.platEncID, registro.langID)
        elif registro.nameID == 6:
            tabla.setName(completo.replace(" ", "-"), 6, registro.platformID, registro.platEncID, registro.langID)
        elif registro.nameID in (21, 22, 25):
            tabla.removeNames(nameID=registro.nameID)


def mapa_a_redonda(fuente: TTFont, etiqueta: str) -> dict:
    gsub = fuente["GSUB"].table
    mapa = {}
    for registro in gsub.FeatureList.FeatureRecord:
        if registro.FeatureTag != etiqueta:
            continue
        for indice in registro.Feature.LookupListIndex:
            for sub in gsub.LookupList.Lookup[indice].SubTable:
                if getattr(sub, "mapping", None):
                    mapa.update(sub.mapping)
    # Solo las «a» (la feature puede traer otras letras).
    return {k: v for k, v in mapa.items() if k == "a" or k.startswith("a") or k in ("ordfeminine",) or k.startswith("uni1EA") or k.startswith("uni1EB") or k in ("uni01CE", "uni0201", "uni0203")}


def main(carpeta: Path) -> None:
    salida = Path(__file__).resolve().parent.parent / "src" / "fuentes"
    for archivo, etiqueta, pesos, nombre, familia in FUENTES:
        for peso in pesos:
            fuente = TTFont(carpeta / archivo)
            if peso is not None:
                fuente = instantiateVariableFont(fuente, {"wght": peso}, updateFontNames=False)
            mapa = mapa_a_redonda(fuente, etiqueta)
            assert mapa.get("a"), f"{archivo}: sin «a» redonda en {etiqueta}"
            for tabla in fuente["cmap"].tables:
                for codigo, glifo in list(tabla.cmap.items()):
                    if glifo in mapa:
                        tabla.cmap[codigo] = mapa[glifo]
            opciones = Options()
            opciones.flavor = "woff2"
            opciones.layout_features = ["*"]
            opciones.name_IDs = ["*"]
            opciones.notdef_outline = True
            sub = Subsetter(opciones)
            sub.populate(unicodes=RANGOS)
            sub.subset(fuente)
            p = peso or 600
            renombrar(fuente, familia, p)
            destino = salida / f"{nombre}-{p}-a-redonda.woff2"
            fuente.flavor = "woff2"
            fuente.save(destino)
            print(destino.name, destino.stat().st_size, "bytes", mapa["a"])


if __name__ == "__main__":
    main(Path(sys.argv[1]))

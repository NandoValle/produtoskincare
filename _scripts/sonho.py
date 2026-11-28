"""Tratamento "sonhador" das fotos de apoio da home (mosaico e três passos).

Refaz os recortes a partir das fotos originais e aplica o mesmo tratamento a todos:
brilho difuso (cópia desfocada somada em modo "screen"), pretos levantados,
um pouco menos de saturação e um leve tom quente. Rodar: python3 -I _scripts/sonho.py
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageEnhance, ImageFilter, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
FOTOS = {
    "img/passo-limpar.webp": ("img/direcao-de-arte/macro-gel-textura.jpg", (1152, 864)),
    "img/passo-hidratar.webp": ("img/cream-texture.webp", (1152, 864)),
    "img/passo-proteger.webp": ("img/direcao-de-arte/rotina-manha.jpg", (1152, 864)),
    "img/mosaico-1.webp": ("img/marca/botanica.webp", (720, 960)),
    "img/mosaico-2.webp": ("img/direcao-de-arte/maos-serum-swatches.jpg", (720, 960)),
    "img/mosaico-3.webp": ("img/direcao-de-arte/hero-card-4x5.jpg", (720, 960)),
    "img/mosaico-4.webp": ("img/direcao-de-arte/rotina-noite.jpg", (720, 960)),
    "img/mosaico-5.webp": ("img/marca/still-capa.webp", (720, 960)),
}


# Fotos da home que já existiam: ganham uma cópia tratada (nome com "-sonho"), sem recorte.
# O original fica intacto. O retrato leva o brilho mais leve para não lavar a pele.
COPIAS = {
    "img/ritual-face.webp": 0.16,
    "img/skincare-editorial.webp": 0.24,
    "img/tipo-oleosa.webp": 0.24,
    "img/tipo-seca.webp": 0.24,
    "img/tipo-mista.webp": 0.24,
    "img/tipo-normal.webp": 0.24,
}


def sonho(im, forca=0.30):
    """Devolve a imagem com o tratamento sonhador; forca é quanto do brilho difuso entra."""
    nevoa = im.filter(ImageFilter.GaussianBlur(im.width * 0.022))
    brilho = Image.blend(im, ImageChops.screen(im, nevoa), forca)
    brilho = ImageEnhance.Color(brilho).enhance(0.93)
    r, g, b = brilho.split()
    r = r.point(lambda v: min(255, int(v * 0.935 * 1.015 + 15)))
    g = g.point(lambda v: min(255, int(v * 0.935 + 14)))
    b = b.point(lambda v: min(255, int(v * 0.935 * 0.975 + 12)))
    return Image.merge("RGB", (r, g, b))


def main():
    for destino, (origem, tamanho) in FOTOS.items():
        im = ImageOps.fit(Image.open(RAIZ / origem).convert("RGB"), tamanho, Image.LANCZOS)
        sonho(im).save(RAIZ / destino, "WEBP", quality=82)
        print("ok", destino)
    for origem, forca in COPIAS.items():
        destino = origem.replace(".webp", "-sonho.webp")
        sonho(Image.open(RAIZ / origem).convert("RGB"), forca).save(RAIZ / destino, "WEBP", quality=84)
        print("ok", destino)


if __name__ == "__main__":
    main()

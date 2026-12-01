"""SEO de todas as páginas: canonical, Open Graph com imagem, hreflang, JSON-LD,
script de estatística e sitemap.xml.

Idempotente: o bloco gerado fica entre <!-- seo:inicio --> e <!-- seo:fim -->
e é refeito a cada execução. Rode depois de criar ou mudar páginas:

    python3 _scripts/seo.py

Requer Pillow (pip install pillow) para gerar as imagens de compartilhamento.
"""
import hashlib
import html
import json
import re
import subprocess
import sys
from datetime import date
from html.parser import HTMLParser
from pathlib import Path

# Explicit local import also works with the documented python -I invocation.
sys.path.insert(0, str(Path(__file__).resolve().parent))
from schema_site import montar_schema, json_script
from prontidao import descricao_curta

from PIL import Image, ImageDraw, ImageFont, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
SITE = "https://produtoskincare.com.br"
MARCA = "Produto Skincare"
HOJE = date.today().isoformat()
IGNORAR = {"_arquivo", "_scripts", "_servidor", ".git", "fotos", "fonts", "img", "icones"}
ROTULOS = {"blog": "Blog", "ingredientes": "Ingredientes", "condicoes": "Condições", "pele": "Tipos de pele",
           "ferramentas": "Ferramentas", "achados": "Achados", "provador": "Provador", "sobre": "Sobre",
           "privacidade": "Privacidade", "termos": "Termos de uso", "pergunte": "Pergunte à IA", "mais-vendidos": "Mais vendidos", "skincare-premium": "Skincare Premium",
           "rotina-de-skincare": "Rotina de skincare", "fortskin": "FortSkin", "en": "English", "es": "Español",
           "contato": "Contato", "produtos": "Produtos", "comparativos": "Comparativos", "combina": "Posso usar junto?", "ativos": "Ativos",
           "dados-abertos": "Dados abertos", "independencia": "Carta aberta"}
# Páginas com versão em outro idioma (hreflang). Os guias traduzidos ficam em _scripts/traducoes.json.
TRADUCOES = [{"pt-BR": "/", "en": "/en/", "es": "/es/"}] + [
    g for g in json.loads((RAIZ / "_scripts" / "traducoes.json").read_text(encoding="utf-8"))["grupos"]]
SECOES_ARTIGO = ("blog/", "en/blog/", "es/blog/", "ingredientes/", "en/ingredients/", "es/ingredientes/", "condicoes/", "pele/", "rotina-de-skincare/", "ativos/")


class Leitor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = self.h1 = ""
        self.meta = {}
        self.ld = False
        self._em = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("title", "h1") and not getattr(self, tag):
            self._em = tag
        if tag == "br" and self._em:
            setattr(self, self._em, getattr(self, self._em) + " ")
        if tag == "meta":
            chave = a.get("name") or a.get("property")
            if chave and "content" in a:
                self.meta.setdefault(chave, a["content"])
        if tag == "script" and a.get("type") == "application/ld+json":
            self.ld = True

    def handle_endtag(self, tag):
        if tag == self._em:
            self._em = None

    def handle_data(self, data):
        if self._em:
            setattr(self, self._em, (getattr(self, self._em) + data))


def limpar(t):
    return re.sub(r"\s+", " ", html.unescape(t or "")).strip()


def sem_marca(t):
    return re.sub(r"\s*[|—–-]\s*(Blog )?Produto Skincare\s*$", "", t).strip() or t


def caminho_url(arq: Path):
    rel = arq.relative_to(RAIZ).as_posix()
    return "/" if rel == "index.html" else "/" + rel[: -len("index.html")]


# ---------- imagem de compartilhamento (1200x630) ----------
FUNDO = Image.open(RAIZ / "img/skincare-editorial.jpg").convert("RGB")
F_TITULO = RAIZ / "fonts/cormorant-500.ttf"
F_CORPO = RAIZ / "fonts/manrope-600.ttf"


def quebrar(draw, texto, fonte, largura):
    linhas, atual = [], ""
    for palavra in texto.split():
        teste = (atual + " " + palavra).strip()
        if draw.textlength(teste, font=fonte) <= largura:
            atual = teste
        else:
            if atual:
                linhas.append(atual)
            atual = palavra
    if atual:
        linhas.append(atual)
    return linhas


def gerar_og(titulo, secao, destino: Path):
    img = Image.new("RGB", (1200, 630), (247, 248, 247))
    img.paste(ImageOps.fit(FUNDO, (460, 630), method=Image.LANCZOS), (740, 0))
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, 14, 630), fill=(155, 64, 91))
    pequeno = ImageFont.truetype(str(F_CORPO), 26)
    d.text((72, 64), (secao or MARCA).upper(), font=pequeno, fill=(55, 93, 78))
    tamanho = 76
    while tamanho > 40:
        fonte = ImageFont.truetype(str(F_TITULO), tamanho)
        linhas = quebrar(d, titulo, fonte, 600)
        if len(linhas) <= 4:
            break
        tamanho -= 6
    linhas = linhas[:4]
    y = 140
    for linha in linhas:
        d.text((72, y), linha, font=fonte, fill=(37, 43, 42))
        y += int(tamanho * 1.08)
    d.text((72, 540), "produtoskincare.com.br", font=pequeno, fill=(155, 64, 91))
    destino.parent.mkdir(parents=True, exist_ok=True)
    img.save(destino, "JPEG", quality=78, optimize=True, progressive=True)


# og-cache.json: para cada img/og/*.jpg, o hash do título e da seção com que o cartão foi gerado.
# O cartão só é refeito quando o hash muda. "manual" marca uma imagem feita à mão que fica no
# caminho de img/og/ (ex.: fotos das ferramentas): o script nunca a sobrescreve.
ARQ_CACHE_OG = RAIZ / "_scripts/og-cache.json"
CACHE_OG = json.loads(ARQ_CACHE_OG.read_text()) if ARQ_CACHE_OG.exists() else {}
CACHE_OG_MANUAL = "manual"
OG_SEM_REGISTRO = []


def nome_og(url):
    base = url.strip("/").replace("/", "-") or "inicio"
    return f"img/og/{base}.jpg"


# ---------- bloco de SEO ----------
def montar_bloco(arq, url, info, texto):
    titulo_doc = limpar(info.title)
    og_title = limpar(info.meta.get("og:title")) or sem_marca(titulo_doc)
    descricao = limpar(info.meta.get("description"))
    og_desc = limpar(info.meta.get("og:description")) or descricao
    rel = url.lstrip("/")
    idioma = "en_US" if rel.startswith("en/") else "es_ES" if rel.startswith("es/") else "pt_BR"
    artigo = rel.startswith(SECOES_ARTIGO) and rel.count("/") >= (1 if rel.startswith("rotina-de-skincare/") else 2)
    secao = ROTULOS.get(rel.split("/")[0], MARCA) if rel else MARCA
    titulo_img = sem_marca(limpar(info.h1) or og_title)

    # Se a página define a própria og:image (ex.: capa do post), ela vale; senão geramos uma.
    propria = limpar(info.meta.get("og:image"))
    if propria and "/img/og/" not in propria:
        og_url = propria
        og_w = limpar(info.meta.get("og:image:width")) or "1200"
        og_h = limpar(info.meta.get("og:image:height")) or "630"
        og_alt = limpar(info.meta.get("og:image:alt")) or titulo_img
    else:
        og_path = nome_og(url)
        chave = hashlib.sha1((titulo_img + "|" + secao).encode()).hexdigest()[:10]
        destino = RAIZ / og_path
        anterior = CACHE_OG.get(og_path)
        if not destino.exists():
            gerar_og(titulo_img, secao if secao != MARCA else "", destino)
            CACHE_OG[og_path] = chave
        elif anterior is None:
            # Imagem que não saiu deste script (ou saiu sem o og-cache.json). Refazer apagaria uma
            # foto feita à mão e, mesmo sendo cartão nosso, a versão local do Pillow muda o kerning
            # e o arquivo inteiro. Fica como está.
            OG_SEM_REGISTRO.append(og_path)
        elif anterior != CACHE_OG_MANUAL and anterior != chave:
            # o título ou a seção mudou: o cartão antigo está desatualizado
            gerar_og(titulo_img, secao if secao != MARCA else "", destino)
            CACHE_OG[og_path] = chave
        og_url, og_w, og_h, og_alt = f"{SITE}/{og_path}", "1200", "630", titulo_img

    tags = []
    if 'rel="canonical"' not in texto:
        tags.append(f'<link rel="canonical" href="{SITE}{url}">')
    grupo = next((g for g in TRADUCOES if url in g.values()), None)
    if grupo:
        for lang, u in list(grupo.items()) + [("x-default", grupo["pt-BR"])]:
            tags.append(f'<link rel="alternate" hreflang="{lang}" href="{SITE}{u}">')
    e = lambda t: html.escape(t, quote=True)
    tags += [
        f'<meta property="og:type" content="{"article" if artigo else "website"}">',
        f'<meta property="og:title" content="{e(og_title)}">',
        f'<meta property="og:description" content="{e(og_desc)}">' if og_desc else "",
        f'<meta property="og:url" content="{SITE}{url}">',
        f'<meta property="og:site_name" content="{MARCA}">',
        f'<meta property="og:locale" content="{idioma}">',
        f'<meta property="og:image" content="{e(og_url)}">',
        f'<meta property="og:image:width" content="{og_w}">',
        f'<meta property="og:image:height" content="{og_h}">',
        f'<meta property="og:image:alt" content="{e(og_alt)}">',
        '<meta name="twitter:card" content="summary_large_image">',
    ]

    ld = montar_schema(RAIZ, SITE, MARCA, url, info, texto, artigo)
    tags.append('<script type="application/ld+json">' + json_script(ld) + "</script>")
    tags.append('<script src="/analytics.js" defer></script>')
    tags.append('<script src="/canais.js" defer></script>')
    return "<!-- seo:inicio -->\n" + "\n".join(t for t in tags if t) + "\n<!-- seo:fim -->\n"


BLOCO_SEO = re.compile(r"<!-- seo:inicio -->.*?<!-- seo:fim -->\n?", re.S)
LUGAR_DO_BLOCO = "\0seo\0"  # marca provisória; não existe em HTML


def processar(arq: Path):
    original = arq.read_text(encoding="utf-8")
    info = Leitor()
    info.feed(original)  # lê antes de tirar o bloco antigo, para manter og:title/og:description já definidos
    # O prontidao.py roda depois e corta a meta description em 180 caracteres. O JSON-LD já sai com a
    # descrição cortada; com a longa, a rodada seguinte do seo.py mudava a página sem ninguém mexer nela.
    if info.meta.get("description"):
        info.meta["description"] = descricao_curta(info.meta["description"])
    # O bloco novo volta exatamente para o lugar do antigo. O prontidao.py põe linhas no fim do <head>
    # (WebMCP, author) depois do bloco; mover o bloco para antes de </head> mudava a página a cada
    # execução, e a página "mudada" ganhava lastmod de hoje no sitemap. Só página sem bloco o recebe
    # antes de </head>.
    texto = BLOCO_SEO.sub(LUGAR_DO_BLOCO, original, count=1)
    texto = BLOCO_SEO.sub("", texto)
    url = caminho_url(arq)
    bloco = montar_bloco(arq, url, info, texto.replace(LUGAR_DO_BLOCO, ""))
    # remove OG/Twitter antigos e linhas em branco que sobraram; o bloco novo os substitui
    texto = re.sub(r'[ \t]*<meta (property="og:[^"]+"|name="twitter:[^"]+")[^>]*>\n?', "", texto)
    texto = re.sub(r"\n{3,}", "\n\n", texto)
    if LUGAR_DO_BLOCO in texto:
        texto = texto.replace(LUGAR_DO_BLOCO, bloco, 1)
    elif "</head>" in texto:
        texto = texto.replace("</head>", bloco + "</head>", 1)
    else:
        raise SystemExit(f"sem </head>: {arq}")
    if texto != original:
        arq.write_text(texto, encoding="utf-8")
    robots = info.meta.get("robots", "")
    return url, "noindex" not in robots


def lastmod_antigos():
    p = RAIZ / "sitemap.xml"
    if not p.exists():
        return {}
    s = p.read_text(encoding="utf-8")
    return dict(re.findall(r"<loc>([^<]+)</loc>\s*<lastmod>([^<]+)</lastmod>", s))


def mudou_desde_main(arq: Path):
    try:
        r = subprocess.run(["git", "diff", "--quiet", "origin/main", "--", str(arq.relative_to(RAIZ))], cwd=RAIZ)
        novo = subprocess.run(["git", "cat-file", "-e", "origin/main:" + arq.relative_to(RAIZ).as_posix()],
                              cwd=RAIZ, capture_output=True).returncode != 0
        return r.returncode != 0 or novo
    except Exception:
        return True


def data_do_git(arq: Path):
    """Data do último commit do arquivo (para página sem mudança que ainda não estava no sitemap)."""
    try:
        r = subprocess.run(["git", "log", "-1", "--format=%cs", "--", str(arq.relative_to(RAIZ))],
                           cwd=RAIZ, capture_output=True, text=True, timeout=20)
        d = r.stdout.strip()
        return d if re.fullmatch(r"\d{4}-\d{2}-\d{2}", d) else None
    except Exception:
        return None


def main():
    paginas = sorted((p for p in RAIZ.rglob("index.html")
                      if not (set(p.relative_to(RAIZ).parts[:-1]) & IGNORAR)), key=caminho_url)
    antigos = lastmod_antigos()
    urls = []
    for arq in paginas:
        url, indexar = processar(arq)
        if indexar:
            loc = SITE + url
            if mudou_desde_main(arq):
                mod = HOJE
            else:
                mod = antigos.get(loc) or data_do_git(arq) or HOJE
            urls.append((loc, mod, url))
    prioridade = lambda u: "1.0" if u == "/" else "0.9" if u in ("/provador/", "/pergunte/") else "0.8" if u.count("/") <= 2 else "0.7"
    linhas = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, mod, url in urls:
        linhas += ["  <url>", f"    <loc>{loc}</loc>", f"    <lastmod>{mod}</lastmod>",
                   f"    <priority>{prioridade(url)}</priority>", "  </url>"]
    linhas.append("</urlset>")
    (RAIZ / "sitemap.xml").write_text("\n".join(linhas) + "\n", encoding="utf-8")
    ARQ_CACHE_OG.write_text(json.dumps(CACHE_OG, indent=1, sort_keys=True) + "\n")
    print(f"{len(paginas)} páginas processadas, {len(urls)} no sitemap")
    if OG_SEM_REGISTRO:
        print(f"  aviso: {len(OG_SEM_REGISTRO)} imagem(ns) em img/og/ fora do og-cache.json, mantida(s) como está(ão). "
              f'Foto feita à mão: registre como "{CACHE_OG_MANUAL}". Cartão deste script: apague o arquivo para refazê-lo.')
        for og_path in OG_SEM_REGISTRO:
            print(f"    {og_path}")


if __name__ == "__main__":
    main()

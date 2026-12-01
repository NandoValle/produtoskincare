# -*- coding: utf-8 -*-
"""Gera /o-que-nao-precisa-comprar/: o que fica fora da rotina básica, e por quê.

A página repete o critério que o provador já aplica ("Já tenho / Vale completar / Pode esperar")
e o que a home diz sobre os três passos. Regras do texto, para quem for editar:
  - Não cita marca, preço nem produto: a página existe para a pessoa NÃO começar pela compra.
  - Não promete resultado nem prazo. O número do protetor solar é o mesmo da home, com a mesma fonte.
  - "Não precisa agora" não é "nunca use": tratamento indicado por dermatologista segue valendo.

Uso, na raiz do site:

    python3 -I _scripts/gerar_nao_comprar.py
    python3 -I _scripts/seo.py
    python3 -I _scripts/prontidao.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pagina_base import RAIZ, pagina  # noqa: E402

CAMINHO = "/o-que-nao-precisa-comprar/"

CSS = """
.nc-lista{list-style:none;padding:0;margin:24px 0;display:grid;gap:12px}
.nc-lista li{background:var(--papel);border:1px solid var(--linha);border-radius:var(--raio);padding:16px 18px}
.nc-lista b{display:block;font-family:var(--fonte-display,Georgia,serif);font-size:1.3rem;font-weight:500;line-height:1.25;margin-bottom:4px}
.nc-tres{display:grid;gap:12px;margin:20px 0}
@media(min-width:720px){.nc-tres{grid-template-columns:repeat(3,1fr)}}
.nc-tres div{border:1px solid var(--linha);border-radius:var(--raio);padding:16px 18px}
.nc-tres h3{margin:0 0 6px;font-size:.78rem;letter-spacing:.12em;text-transform:uppercase}
.nc-tres p{margin:0}
.nc-acao{display:inline-flex;align-items:center;min-height:48px;padding:0 24px;border-radius:999px;background:var(--rosa);color:var(--sobre-rosa,#fff);font-weight:600;text-decoration:none}
.nc-acao:hover{filter:brightness(.93)}
"""

CORPO = """<article>
<h1>Antes de comprar skincare, veja o que você não precisa comprar</h1>
<p class="ig-lead">A rotina básica tem três passos: limpar, hidratar e proteger do sol. Sérum, ácido e máscara são opcionais e só entram quando existe um motivo.</p>

<ul class="nc-lista">
<li><b>Você não precisa de sérum se ainda não tem o básico.</b>Primeiro os três passos. O sérum entra depois que eles viraram hábito, e só se houver um motivo.</li>
<li><b>Você não precisa de ácido para começar.</b>Ácido é tratamento, não ponto de partida. Ele espera até a base estar completa.</li>
<li><b>Você não precisa de máscara cara se não passa protetor solar todo dia.</b>Não dá para voltar e passar o protetor de ontem. Dá para passar o de hoje.</li>
<li><b>Você não precisa comprar de novo o que já tem.</b>O que está no seu banheiro e serve para a sua pele continua em uso até acabar.</li>
</ul>

<h2>Como o provador separa a sua rotina</h2>
<p>No resultado do <a href="/provador/">provador</a> você marca o que já tem em casa. A rotina se divide em três partes, e só uma delas tem link de loja.</p>
<div class="nc-tres">
<div><h3>Já tenho</h3><p>Continue usando até acabar. Aqui o site não mostra produto nem preço.</p></div>
<div><h3>Vale completar</h3><p>O passo que falta na base: limpar, hidratar ou proteger do sol. Só aqui aparece oferta, com o motivo da indicação e para quem talvez não valha a pena.</p></div>
<div><h3>Pode esperar</h3><p>Sérum e ácido entram depois que a base virou hábito, e só se houver um motivo.</p></div>
</div>

<h2>Por que o protetor vem antes do resto</h2>
<p>Em um ensaio com 903 adultos acompanhados por quatro anos e meio, houve 24% menos envelhecimento da pele no grupo que passou protetor solar todos os dias.</p>
<p class="ig-nota">Hughes e colegas, <cite>Annals of Internal Medicine</cite>, 2013 (<a href="https://pubmed.ncbi.nlm.nih.gov/23732711/" target="_blank" rel="noopener external">PubMed 23732711</a>). Os autores apontam limites: parte dos dados de resultado ficou faltando.</p>

<h2>Quando esta página não vale</h2>
<p>"Não precisa agora" não é "nunca use". Se um dermatologista indicou um tratamento para você, siga a indicação dele. Em caso de acne intensa, lesões ou irritação persistente, procure um dermatologista.</p>

<div class="ig-caixa">
<p><strong>Veja o que você já tem, o que falta e o que pode esperar.</strong> O teste é gratuito e sem cadastro, e a foto, se você usar a selfie, não sai do seu aparelho.</p>
<p><a class="nc-acao" href="/provador/">Fazer o teste gratuito</a></p>
</div>
</article>"""


def main():
    html = pagina(
        titulo="O que você não precisa comprar no skincare",
        descricao=("Antes de comprar skincare: sérum, ácido e máscara podem esperar. Veja os três passos da rotina "
                   "básica e como o provador separa o que você já tem do que falta."),
        caminho=CAMINHO, trilha=[("/", "Início"), (None, "O que você não precisa comprar")],
        corpo=CORPO, css_extra=CSS,
        aviso="Conteúdo informativo, não substitui consulta com dermatologista.")
    destino = RAIZ / CAMINHO.strip("/") / "index.html"
    destino.parent.mkdir(exist_ok=True)
    destino.write_text(html, encoding="utf-8")
    print("ok", destino.relative_to(RAIZ))


if __name__ == "__main__":
    main()

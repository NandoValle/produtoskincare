# Photography

Homepage photos are original generated images, stored locally. They replace the earlier Pexels stock (Kaboompics, Alena Darmel, Jana Kukebal). The homepage does not credit Pexels for these files.

- `img/ritual-face.jpg` and `.webp` (1000×1333) — hero portrait: Brazilian woman applying serum with a dropper. Also the first editorial story image. Replaced 2026-11-09 (afternoon): generated in ChatGPT (OpenAI image generation) as a fictional archetype ("Iara") that resembles no real celebrity; unbranded bottles; face-skin blemishes removed with a local retouch (facexlib + frequency separation); upscaled with 4x-UltraSharp and cropped to 3:4.
- `img/skincare-editorial.jpg` (960×1280) — hero inset: hand, frosted bottle, and dropper.
- `img/cream-texture.jpg` (840×1120) — cream still life on the homepage editorial story.
- `img/tipo-oleosa.jpg` (1152×864) — Oleosa card: glossy serum on skin.
- `img/tipo-seca.jpg` (1152×864) — Seca card: thick matte ivory cream.
- `img/tipo-mista.jpg` (1152×864) — Mista card: glossy serum beside cream.
- `img/tipo-normal.jpg` (1152×864) — Normal card: thin even lotion on porcelain.

No third-party image request is made by visitors. Illustrative only: no testimonial, diagnosis, or endorsement is implied.
- Fraunces 400/500 e itálico 500: https://fonts.google.com/specimen/Fraunces, via Fontsource 5.3.0 (subconjunto latin). Licença SIL OFL 1.1 em `fonts/Fraunces-OFL.txt`. Títulos do site.
- Inter 400/500/600/700: https://fonts.google.com/specimen/Inter, via Fontsource 5.3.0 (subconjunto latin). Licença SIL OFL 1.1 em `fonts/Inter-OFL.txt`. Texto do site.
- Cormorant Garamond 500: https://fonts.google.com/specimen/Cormorant+Garamond. Author and SIL OFL 1.1 license included in `fonts/Cormorant-OFL.txt`; source https://github.com/google/fonts/tree/main/ofl/cormorantgaramond. Hoje só nos .ttf usados pelos scripts de imagem; o site não carrega mais.
- Manrope 400 and 600: https://fonts.google.com/specimen/Manrope. Author and SIL OFL 1.1 license included in `fonts/Manrope-OFL.txt`; source https://github.com/google/fonts/tree/main/ofl/manrope.
- Font files downloaded from Google Fonts CSS API and stored locally. No third-party font request is made by visitors.

## Blog covers — generated 2026-11-04

- Files: `img/blog/<slug>-3840.webp` (4K master, 3840×2160), `-1600.webp`, `-800.webp` (responsive sizes) and `-og.jpg` (1200×675, social share preview).
- Slugs: `como-saber-tipo-de-pele`, `retinol-como-comecar`, `vitamina-c-skincare`, `protetor-solar-importancia`.
- Added 2026-11-05, same model and settings: `protetor-solar-pele-oleosa`, `ordem-dos-produtos-skincare`, `rotina-de-skincare-barata`, `protetor-solar-com-cor`, `skincare-pele-negra`, `skincare-masculino`, `skincare-para-adolescentes` (these articles keep their existing `img/og/` share images).
- Origin: AI-generated images (OpenAI GPT Image model `gpt-image-2.5-sunburst`, accessed through ElevenLabs Creative flows), 16:9, 4K, quality "high". Prompts asked for no text, no logos, no brand packaging and no people.
- Illustrative only: they do not depict any specific product sold or linked on the site, and imply no endorsement or result.
- Stored locally; no third-party image request is made by visitors.

## News videos ("a notícia em 1 minuto") — added 2026-11-09

- Files: `blog/<slug>/video.mp4` (720×1280, H.264 + AAC), `poster.jpg` and `legendas.vtt` for `anvisa-cosmetovigilancia-notificacoes-130-2026`, `revisao-antioxidantes-topicos-fotoenvelhecimento-2026` and `skincare-brasileiro-biodiversidade-identidade-2026`.
- Narration: AI-generated voice (ElevenLabs, voice "Bianca - Smooth and Sophisticated", model `eleven_v4`), reading the scripts in `_roteiros/<slug>.txt`. Captions come from the word timings of an ElevenLabs transcription (`eleven_scribe_v1`). Each page says, right below the player, that the narration voice is AI-generated.
- Frames: text slides drawn by `_scripts/video_noticia.py` in the site's colors (slide texts in `_roteiros/<slug>.quadros.json`); no photos, logos or people.
- Stored locally; no third-party video request is made by visitors.

## 1-minute videos in the other posts and guides — added 2026-11-09 to 2026-11-25

- Files: `blog/<slug>/video.mp4` (1080×1920, H.264 + AAC), `poster.jpg` and `legendas.vtt` in the 20 other posts with an "Assista" section: `esteroides-nao-declarados-cremes-jama`, `unilever-foco-beleza-economia-1-bilhao`, `pele-tem-sexo-estudo-nature`, `ozempic-face-gigantes-da-beleza` and 16 guides (`como-saber-tipo-de-pele`, `experimento-coletivo-01`, the three `mito-x-regra-*` episodes, `ordem-dos-produtos-skincare`, `protetor-solar-com-cor`, `protetor-solar-importancia`, `protetor-solar-pele-oleosa`, `retinol-como-comecar`, `rotina-de-skincare-barata`, `rotina-de-skincare-para-iniciantes`, `skincare-masculino`, `skincare-para-adolescentes`, `skincare-pele-negra`, `vitamina-c-skincare`).
- Narration: AI-generated voice (ElevenLabs, voice "Bianca - Smooth and Sophisticated", model `eleven_v4`), reading the scripts in `_roteiros/<slug>.txt`. Each of these pages says, right below the player, that the narration voice is AI-generated.
- Frames: text cards in the site's colors, one sentence of the script at a time (the look `_scripts/video_noticia_frases.py` draws); no photos, logos or people.
- Stored locally; no third-party video request is made by visitors.

## News covers — generated 2026-11-09

- Files: `img/blog/<slug>-3840.webp`, `-1600.webp`, `-800.webp` and `-og.jpg` (1200×675, social share preview, now the page's `og:image`).
- Slugs: `anvisa-cosmetovigilancia-notificacoes-130-2026`, `revisao-antioxidantes-topicos-fotoenvelhecimento-2026`, `skincare-brasileiro-biodiversidade-identidade-2026`, `esteroides-nao-declarados-cremes-jama`, `unilever-foco-beleza-economia-1-bilhao`, `pele-tem-sexo-estudo-nature`, `ozempic-face-gigantes-da-beleza`.
- Added 2026-11-28, same prompt rules in `_roteiros/capas.txt`, generated in this session (not the owner's Edge/ChatGPT login) and upscaled with Lanczos because the local 4x-UltraSharp tool is not on this machine: `rotina-de-skincare-para-iniciantes`, `experimento-coletivo-01`.
- Origin: AI-generated images made in ChatGPT (OpenAI image generation, the site owner's account) at 1672×941, cropped to 16:9 and upscaled to 3840×2160 with the 4x-UltraSharp ESRGAN model (the 4K master is an upscale, not a native 4K render). Built by `_scripts/capa_post.py`; prompts and rules in `_roteiros/capas.txt`.
- Prompts asked for no text, no logos, no brand names, no readable labels and no identifiable faces. Products shown are generic and unbranded, even when the news is about a specific company.
- Illustrative only: they do not depict any specific product sold or linked on the site, and imply no endorsement or result.
- Stored locally; no third-party image request is made by visitors.

## Queridinhos pelo mundo — country images, added 2026-11-11

- Files: `img/queridinhos/<country>-480.webp` and `-960.webp` (square) for `eua`, `brasil`, `coreia`, `japao`, `franca`, `canada`, `alemanha`, `espanha`, shown at the top of each country section of `/queridinhos-do-skincare/` with the caption "Imagem ilustrativa, gerada por IA".
- Origin: AI-generated images. `coreia`, `japao`, `alemanha` and `espanha` were made in ChatGPT (OpenAI image generation, the site owner's account, 1254×1254). `eua`, `brasil`, `franca` and `canada` were supplied by the site owner (1024×1024); the generator was not recorded.
- They show product packaging of the brands listed in each section as rendered by an AI model. They are illustrations, not photographs of the actual products: packaging, labels and text may differ from the real items. No endorsement by the brands is implied.

## Bio-texturas — section backgrounds and divider ("Ciência Orgânica") — generated 2026-11-16

- Files: `img/textura-emulsao-dourada.jpg` + `.webp`, `img/textura-microbolhas-ha.jpg` + `.webp`, `img/textura-cristais-niacinamida.jpg` + `.webp` (all 1536×1024).
- Origin: AI-generated images (Xiaomi MiMo image generation service), 2026-11-16, quality "high", native 1536×1024. Converted to `.jpg` (quality 85) and `.webp` (quality 80) with Pillow; PNG masters kept outside the repository.
- Subjects: abstract macro textures only — creamy emulsion merging with golden oil (warm), hyaluronic gel with microbubbles (cool), niacinamide crystals under polarized light (champagne with faint iridescence). Prompts asked for no text, no logos, no packaging and no people.
- Usage: `ps-fundo-cristais` on the homepage intro, `ps-fundo-emulsao` on the manifesto section, and `ps-divisor ps-fundo-gel` as the section divider before "E a evolução aparece" (`index.html` + `premium-home.css`).
- Illustrative only: they do not depict any specific product sold or linked on the site, and imply no endorsement or result.

- Stored locally; no third-party image request is made by visitors.

## Top-of-post cover animations — added 2026-11-28

- Files: `blog/<slug>/capa.mp4` (1280×720, H.264, no audio, 10 s loop) for `anvisa-cosmetovigilancia-notificacoes-130-2026`, `revisao-antioxidantes-topicos-fotoenvelhecimento-2026` and `skincare-brasileiro-biodiversidade-identidade-2026`.
- Origin: a slow zoom in and back out of each article's own cover photo (`img/blog/<slug>-3840.webp`, listed above), rendered frame by frame with sub-pixel cropping; no new image content was generated. The cover photo stays as the video's poster.
- Stored locally; no third-party video request is made by visitors.

## Recortes de apoio da home (28/11/2026)

Feitos por `_scripts/sonho.py` a partir de fotos que já estavam no repositório, todos com o mesmo tratamento "sonhador" (brilho difuso, pretos levantados, um pouco menos de saturação, leve tom quente). Nenhuma imagem de terceiros.

- `img/passo-limpar.webp`, `img/passo-hidratar.webp`, `img/passo-proteger.webp` (1152×864) — seção "Três passos": de `img/direcao-de-arte/macro-gel-textura.jpg`, `img/cream-texture.webp` e `img/direcao-de-arte/rotina-manha.jpg`.
- `img/ritual-face-sonho.webp`, `img/skincare-editorial-sonho.webp`, `img/tipo-oleosa-sonho.webp`, `img/tipo-seca-sonho.webp`, `img/tipo-mista-sonho.webp`, `img/tipo-normal-sonho.webp` — cópias das fotos de mesmo nome com o tratamento de `_scripts/sonho.py`, sem recorte. São as que a home mostra; os originais continuam no repositório e nas outras páginas. O retrato usa o brilho difuso mais leve.

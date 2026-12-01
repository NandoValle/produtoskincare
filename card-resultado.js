/* Card do resultado do provador, com os números reais da pessoa, e os quatro botões de
 * compartilhar: Compartilhar meu resultado, Mandar no WhatsApp, Copiar minha rotina e
 * Salvar como imagem.
 *
 * Nada é enviado ao site: o card é HTML/CSS na tela e, para virar imagem, é redesenhado num
 * <canvas> no próprio aparelho. Não pede cadastro, login nem e-mail. O card não mostra
 * produto nem preço.
 *
 * Uso:
 *   PSCardResultado.montar(alvo, {
 *     tipo: "mista", sensivel: false,
 *     manha: 3, noite: 2,                       // passos de cada período
 *     passosManha: ["limpeza", ...], passosNoite: [...],
 *     tenho: { ja: 2, falta: 1, esperar: 1 }    // null se a pessoa ainda não marcou o que tem
 *   });
 *   PSCardResultado.montar(alvo, dados, { exemplo: true })  // só o card, sem botões (home)
 *
 * Contagem (sem identificar a pessoa, pelo PSAnalytics de /analytics.js):
 *   share_clicked, whatsapp_clicked, copy_clicked, save_image_clicked
 */
(function () {
  "use strict";
  var SITE = "produtoskincare.com.br";
  var URL_SITE = "https://produtoskincare.com.br";

  // O visual fica em /card-resultado.css (a home usa o mesmo arquivo para o card de exemplo).
  function estilo() {
    if (document.querySelector('link[href^="/card-resultado.css"]')) return;
    var l = document.createElement("link");
    l.rel = "stylesheet"; l.href = "/card-resultado.css";
    document.head.appendChild(l);
  }

  function contar(nome) {
    try { if (window.PSAnalytics) window.PSAnalytics.evento(nome, nome); } catch (e) {}
  }

  function plural(n, um, varios) { return n + " " + (n === 1 ? um : varios); }
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function nomeTipo(d) { return String(d.tipo || "") + (d.sensivel ? " e sensível" : ""); }

  // Texto do card, linha a linha (o mesmo que vai para a imagem e para "Copiar").
  function linhasDoCard(d) {
    var l = ["MINHA PELE É " + nomeTipo(d).toUpperCase(),
      "Manhã: " + plural(d.manha, "passo", "passos") + " | Noite: " + plural(d.noite, "passo", "passos")];
    if (d.tenho) l.push("Já tenho: " + d.tenho.ja + " | Falta: " + d.tenho.falta + " | Pode esperar: " + d.tenho.esperar);
    l.push("Eu não preciso comprar 10 produtos.", "Descubra a sua: " + SITE);
    return l;
  }

  function textoCopiar(d) {
    var l = linhasDoCard(d).slice(0, -1);
    if (d.passosManha && d.passosManha.length) l.push("", "Manhã: " + d.passosManha.join(", "));
    if (d.passosNoite && d.passosNoite.length) l.push("Noite: " + d.passosNoite.join(", "));
    l.push("", "Descubra a sua: " + URL_SITE);
    return l.join("\n");
  }

  function textoWhatsApp(d) {
    var t = "Fiz o teste gratuito e descobri meu tipo de pele em 1 minuto, sem cadastro. " +
      "Minha pele é " + nomeTipo(d) + " e minha rotina tem só " + plural(d.manha, "passo", "passos") +
      " de manhã e " + d.noite + " à noite.";
    var k = d.tenho;
    if (k) {
      if (k.ja > 0 && k.falta > 0) t += " E o melhor: eu já tinha " + plural(k.ja, "produto", "produtos") + " em casa e só falta " + k.falta + ".";
      else if (k.ja > 0) t += " E o melhor: eu já tinha " + plural(k.ja, "produto", "produtos") + " em casa e não falta nada.";
      else if (k.falta > 0) t += " E o melhor: não preciso de 10 produtos, só de " + k.falta + " para começar.";
    }
    return t + " Faz o seu aqui: " + URL_SITE;
  }

  function htmlDoCard(d, exemplo) {
    var h = '<figure class="pcr-card" aria-label="Card do resultado">' +
      (exemplo ? '<span class="pcr-exemplo">Exemplo</span>' : "") +
      '<p class="pcr-marca">produto<span>skincare</span></p>' +
      '<p class="pcr-tipo">Minha pele é <b>' + esc(nomeTipo(d)) + "</b></p>" +
      '<ul class="pcr-periodos"><li><strong>' + d.manha + "</strong>" + (d.manha === 1 ? "passo" : "passos") + " de manhã</li>" +
      "<li><strong>" + d.noite + "</strong>" + (d.noite === 1 ? "passo" : "passos") + " à noite</li></ul>";
    if (d.tenho) {
      h += '<ul class="pcr-contas"><li><strong>' + d.tenho.ja + "</strong>Já tenho</li>" +
        "<li><strong>" + d.tenho.falta + "</strong>Falta</li>" +
        "<li><strong>" + d.tenho.esperar + "</strong>Pode esperar</li></ul>";
    } else if (!exemplo) {
      h += '<p class="pcr-marque">Marque acima o que você já tem em casa e o card mostra quanto já tem, quanto falta e o que pode esperar.</p>';
    }
    // O "10" vai na fonte do texto: na de título, os algarismos antigos fazem o "1" parecer "I".
    return h + '<p class="pcr-frase">Eu não preciso comprar <span class="pcr-num">10</span> produtos.</p>' +
      '<p class="pcr-url">Descubra a sua: ' + SITE + "</p></figure>";
  }

  // ===== imagem (1080 x 1350, retrato 4:5) =====
  var W = 1080, H = 1350, M = 88;
  var COR = { fundo: "#F7F2EC", papel: "#FDFBF7", tinta: "#17120E", suave: "#3A3028", linha: "#E4DBCE", ouro: "#755728", claro: "#F1E7D6" };
  var TIT = "'Cormorant Garamond', Georgia, serif", CORPO = "Manrope, 'Segoe UI', Arial, sans-serif";

  function arred(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function caber(ctx, texto, peso, tam, familia, largura) {
    do { ctx.font = peso + " " + tam + "px " + familia; tam -= 2; } while (ctx.measureText(texto).width > largura && tam > 20);
  }
  function desenhar(d) {
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.fillStyle = COR.fundo; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = COR.ouro; ctx.fillRect(0, 0, W, 16);
    ctx.textBaseline = "top";
    ctx.font = "500 50px " + TIT; ctx.fillStyle = COR.tinta; ctx.fillText("produto", M, 76);
    var w = ctx.measureText("produto").width; ctx.fillStyle = COR.ouro; ctx.fillText("skincare", M + w, 76);

    ctx.fillStyle = COR.suave; ctx.font = "600 36px " + CORPO; ctx.fillText("MINHA PELE É", M, 210);
    ctx.fillStyle = COR.tinta; caber(ctx, nomeTipo(d), "500", 150, TIT, W - 2 * M); ctx.fillText(nomeTipo(d), M, 254);

    // manhã e noite
    var y = 470, gw = (W - 2 * M - 24) / 2;
    [[d.manha, "de manhã"], [d.noite, "à noite"]].forEach(function (p, i) {
      var x = M + i * (gw + 24);
      ctx.fillStyle = COR.papel; ctx.strokeStyle = COR.linha; ctx.lineWidth = 3; arred(ctx, x, y, gw, 170, 30); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COR.tinta; ctx.font = "700 76px " + CORPO; ctx.fillText(String(p[0]), x + 34, y + 26);
      ctx.fillStyle = COR.suave; ctx.font = "400 34px " + CORPO; ctx.fillText((p[0] === 1 ? "passo " : "passos ") + p[1], x + 34, y + 116);
    });

    // já tenho / falta / pode esperar
    y = 670;
    if (d.tenho) {
      var tw = (W - 2 * M - 2 * 20) / 3;
      [[d.tenho.ja, "Já tenho"], [d.tenho.falta, "Falta"], [d.tenho.esperar, "Pode esperar"]].forEach(function (p, i) {
        var x = M + i * (tw + 20);
        ctx.strokeStyle = COR.linha; ctx.lineWidth = 3; arred(ctx, x, y, tw, 170, 30); ctx.stroke();
        ctx.fillStyle = COR.ouro; ctx.font = "700 72px " + CORPO;
        var n = String(p[0]); ctx.fillText(n, x + (tw - ctx.measureText(n).width) / 2, y + 22);
        ctx.fillStyle = COR.suave; ctx.font = "600 30px " + CORPO;
        ctx.fillText(p[1], x + (tw - ctx.measureText(p[1]).width) / 2, y + 114);
      });
      y += 230;
    } else y += 40;

    // Frase em três pedaços: o "10" na fonte do texto (na de título o "1" parece "I").
    var yf = Math.max(y, 930), pedacos = [["Eu não preciso comprar ", "500 72px " + TIT], ["10", "600 62px " + CORPO], [" produtos.", "500 72px " + TIT]];
    var total = pedacos.reduce(function (s, p) { ctx.font = p[1]; return s + ctx.measureText(p[0]).width; }, 0);
    var esc2 = Math.min(1, (W - 2 * M) / total), xf = M;
    ctx.fillStyle = COR.tinta;
    pedacos.forEach(function (p) {
      ctx.font = p[1].replace(/(\d+)px/, function (_, n) { return Math.floor(n * esc2) + "px"; });
      ctx.fillText(p[0], xf, yf + (p[0] === "10" ? Math.round(10 * esc2) : 0)); xf += ctx.measureText(p[0]).width;
    });

    ctx.fillStyle = COR.ouro; arred(ctx, M, H - 200, W - 2 * M, 110, 55); ctx.fill();
    ctx.fillStyle = "#fff"; var url = "Descubra a sua: " + SITE;
    caber(ctx, url, "600", 42, CORPO, W - 2 * M - 80);
    ctx.fillText(url, (W - ctx.measureText(url).width) / 2, H - 200 + 30);
    return c;
  }
  function gerarImagem(d) {
    var pronto = document.fonts && document.fonts.load
      ? Promise.all([document.fonts.load("500 150px 'Cormorant Garamond'"), document.fonts.load("400 34px Manrope"), document.fonts.load("700 72px Manrope")]).catch(function () {})
      : Promise.resolve();
    return pronto.then(function () {
      var c = desenhar(d);
      return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, "image/png"); });
    });
  }
  function baixar(blob, nome) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function copiar(texto) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(texto);
    return new Promise(function (ok, erro) {
      var t = document.createElement("textarea"); t.value = texto; t.setAttribute("readonly", "");
      t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
      var feito = false; try { feito = document.execCommand("copy"); } catch (e) {}
      t.remove(); feito ? ok() : erro();
    });
  }

  function montar(alvo, d, opcoes) {
    if (!alvo || !d) return;
    estilo();
    opcoes = opcoes || {};
    alvo.__pcrDados = d;
    if (opcoes.exemplo) { alvo.innerHTML = '<div class="pcr">' + htmlDoCard(d, true) + "</div>"; return; }
    if (alvo.__pcrMontado) { alvo.querySelector(".pcr-cartao").innerHTML = htmlDoCard(d, false); alvo.__pcrWa(); return; }
    alvo.__pcrMontado = true;
    alvo.innerHTML = '<section class="pcr" aria-label="Compartilhar meu resultado">' +
      '<div class="pcr-cartao">' + htmlDoCard(d, false) + "</div>" +
      '<div class="pcr-botoes">' +
      '<button type="button" class="pcr-btn pcr-principal" data-pcr="compartilhar">Compartilhar meu resultado</button>' +
      '<a class="pcr-btn pcr-wa" data-pcr="whatsapp" href="https://wa.me/" target="_blank" rel="noopener">Mandar no WhatsApp</a>' +
      '<button type="button" class="pcr-btn" data-pcr="copiar">Copiar minha rotina</button>' +
      '<button type="button" class="pcr-btn" data-pcr="salvar" style="grid-column:1/-1">Salvar como imagem</button>' +
      "</div>" +
      '<p class="pcr-ok" role="status" aria-live="polite"></p>' +
      '<p class="pcr-nota">Sem cadastro. A imagem é feita no seu aparelho e nada é enviado ao site. O card não mostra produto nem preço.</p>' +
      "</section>";
    var ok = alvo.querySelector(".pcr-ok");
    var wa = alvo.querySelector('[data-pcr="whatsapp"]');
    // O link do WhatsApp é montado na hora do toque, com os números da tela naquele momento.
    function atualizarWa() { wa.href = "https://wa.me/?text=" + encodeURIComponent(textoWhatsApp(alvo.__pcrDados)); }
    alvo.__pcrWa = atualizarWa;
    atualizarWa();
    wa.addEventListener("pointerdown", atualizarWa);
    wa.addEventListener("focus", atualizarWa);
    wa.addEventListener("click", function () { atualizarWa(); contar("whatsapp_clicked"); });

    alvo.querySelector('[data-pcr="copiar"]').addEventListener("click", function () {
      contar("copy_clicked");
      copiar(textoCopiar(alvo.__pcrDados)).then(function () { ok.textContent = "Rotina copiada. Cole onde quiser."; },
        function () { ok.textContent = "Não deu para copiar automaticamente neste navegador."; });
    });

    alvo.querySelector('[data-pcr="salvar"]').addEventListener("click", function (ev) {
      var b = ev.currentTarget; b.disabled = true;
      contar("save_image_clicked");
      gerarImagem(alvo.__pcrDados).then(function (blob) {
        b.disabled = false;
        if (!blob) { ok.textContent = "Não deu para gerar a imagem neste navegador."; return; }
        baixar(blob, "minha-pele-" + String(alvo.__pcrDados.tipo || "resultado") + ".png");
        ok.textContent = "Imagem salva. Ela fica nos downloads ou na galeria do aparelho.";
      }).catch(function () { b.disabled = false; ok.textContent = "Não deu para gerar a imagem neste navegador."; });
    });

    alvo.querySelector('[data-pcr="compartilhar"]').addEventListener("click", function (ev) {
      var b = ev.currentTarget, d2 = alvo.__pcrDados;
      contar("share_clicked");
      var texto = textoWhatsApp(d2);
      b.disabled = true;
      gerarImagem(d2).then(function (blob) {
        b.disabled = false;
        var arquivo = blob && typeof File === "function" ? new File([blob], "minha-pele.png", { type: "image/png" }) : null;
        if (arquivo && navigator.canShare && navigator.canShare({ files: [arquivo] })) {
          return navigator.share({ files: [arquivo], text: texto }).catch(function () {});
        }
        if (navigator.share) return navigator.share({ text: texto }).catch(function () {});
        return copiar(texto).then(function () {
          ok.textContent = "Este navegador não abre o menu de compartilhar. Copiamos o texto com o link: cole onde quiser.";
        }, function () { ok.textContent = "Este navegador não abre o menu de compartilhar. Use o botão do WhatsApp."; });
      }).catch(function () { b.disabled = false; });
    });
  }

  window.PSCardResultado = { montar: montar, linhas: linhasDoCard, textoWhatsApp: textoWhatsApp, textoCopiar: textoCopiar, gerarImagem: gerarImagem };
})();

// Kit Viral, item 1 e 3: card do resultado com números reais, quatro botões e eventos sem dado pessoal.
// Uso: node card.js http://127.0.0.1:8765
const { chromium } = require("playwright");
const BASE = process.argv[2] || "http://127.0.0.1:8765";
const falhas = [];
function checar(nome, ok, extra) { console.log(`${ok ? "OK   " : "FALHA"} ${nome}${extra ? " — " + extra : ""}`); if (!ok) falhas.push(nome); }

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
  const p = await ctx.newPage();
  const erros = []; p.on("pageerror", e => erros.push(e.message));
  // Os eventos que iriam para o GoatCounter ficam numa lista; nada sai para a rede.
  await p.route("https://gc.zgo.at/**", r => r.abort());
  await p.addInitScript(() => {
    window.__eventos = [];
    Object.defineProperty(window, "PSAnalytics", { configurable: true,
      set(v) { const o = v.evento; v.evento = (n, t) => { window.__eventos.push(n); o(n, t); }; this.__psa = v; },
      get() { return this.__psa; } });
  });
  const card = () => p.textContent("#areaCardResultado .pcr-card");

  await p.goto(BASE + "/provador/");
  await p.click("#btnJaSei");
  await p.click('[data-tipo="mista"]'); await p.click("#btnJaSeiContinuar");
  await p.click("#btnPreocupacoesContinuar");
  await p.click("#btnVerResultado");
  if (await p.isVisible("#btnPularSelfie")) await p.click("#btnPularSelfie");
  await p.waitForSelector("#telaResultado:not([hidden])");
  let ev = await p.evaluate(() => window.__eventos);
  checar("quiz_started e quiz_completed contados", ev.includes("quiz_started") && ev.includes("quiz_completed"), ev.join(","));

  const t0 = await card();
  checar("card mostra o tipo de pele", /Minha pele é\s*mista/i.test(t0), t0);
  checar("sem marcar: pede para marcar o que já tem", t0.includes("Marque acima"));

  await p.click('[data-tenho="limpeza"]'); await p.click('[data-tenho="hidratacao"]');
  const t1 = await p.$$eval("#areaCardResultado .pcr-contas strong", els => els.map(e => e.textContent));
  await p.click('[data-tenho="protetor"]');
  const t2 = await p.$$eval("#areaCardResultado .pcr-contas strong", els => els.map(e => e.textContent));
  checar("números mudam com o que a pessoa marcou", t1.join() !== t2.join() && t2[1] === "0", t1 + " → " + t2);

  const semLoja = await p.evaluate(() => {
    const c = document.querySelector("#areaCardResultado");
    const lojas = [...document.querySelectorAll("#telaResultado a[data-produto], #telaResultado a.link-produto")];
    return !c.querySelector("a[data-produto], .preco") && lojas.every(a => c.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  checar("card antes de qualquer link de loja e sem produto ou preço", semLoja);

  const wa = decodeURIComponent(await p.getAttribute('[data-pcr="whatsapp"]', "href"));
  checar("WhatsApp com texto e link do site", wa.startsWith("https://wa.me/?text=Fiz o teste gratuito") && wa.includes("já tinha 3 produtos") && wa.endsWith("https://produtoskincare.com.br"), wa);
  await p.evaluate(() => { window.open = () => null; });
  await p.$eval('[data-pcr="whatsapp"]', a => { a.addEventListener("click", e => e.preventDefault()); a.click(); });

  await p.click('[data-pcr="copiar"]'); await p.waitForTimeout(200);
  const copiado = await p.evaluate(() => navigator.clipboard.readText());
  checar("Copiar copia o texto completo", copiado.includes("MINHA PELE É MISTA") && copiado.includes("Já tenho: 3") && copiado.includes("produtoskincare.com.br"), copiado);

  const [dl] = await Promise.all([p.waitForEvent("download"), p.click('[data-pcr="salvar"]')]);
  checar("Salvar gera um PNG", /\.png$/.test(dl.suggestedFilename()), dl.suggestedFilename());

  await p.click('[data-pcr="compartilhar"]'); await p.waitForTimeout(500);
  checar("Compartilhar sem menu do sistema cai no texto copiado", (await p.textContent(".pcr-ok")).includes("Copiamos o texto"));

  ev = await p.evaluate(() => window.__eventos);
  checar("eventos de compartilhar contados", ["share_clicked", "whatsapp_clicked", "copy_clicked", "save_image_clicked"].every(n => ev.includes(n)), ev.join(","));
  checar("eventos sem respostas nem tipo de pele", ev.every(n => /^[a-z_]+$/.test(n) || n.startsWith("clique/")), ev.join(","));
  checar("sem erros de JavaScript", erros.length === 0, erros.join(" | "));
  await browser.close();
  if (falhas.length) { console.log("\nFALHAS: " + falhas.join("; ")); process.exit(1); }
})();

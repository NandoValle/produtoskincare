/* Home "Lumière": entrada dos blocos ao rolar.
   Sem JavaScript nada fica escondido: a classe lm-js só entra aqui.
   Se o observador não responder (aba em segundo plano, navegador antigo), mostra tudo. */
(function () {
  var raiz = document.getElementById('conteudo');
  if (!raiz || !raiz.classList.contains('lm')) return;
  var itens = raiz.querySelectorAll('.lm-revela');
  if (!itens.length) return;
  function mostrarTudo() {
    itens.forEach(function (el) { el.classList.add('lm-dentro'); });
  }
  raiz.classList.add('lm-js');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    mostrarTudo();
    return;
  }
  var vivo = false;
  var olheiro = new IntersectionObserver(function (entradas) {
    vivo = true;
    entradas.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('lm-dentro');
      olheiro.unobserve(e.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
  itens.forEach(function (el) { olheiro.observe(el); });
  setTimeout(function () {
    if (vivo) return;
    olheiro.disconnect();
    mostrarTudo();
  }, 1500);
})();

/* Carta aberta da home: a linha "hoje" (dia da semana) e a contagem de cliques nas respostas.
   Sem JavaScript a linha mostra "Hoje ainda dá tempo." e os links funcionam igual. */
(function () {
  var hoje = document.querySelector('[data-carta-hoje]');
  if (hoje) {
    var agora = new Date();
    var dia = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'][agora.getDay()];
    hoje.textContent = agora.getHours() < 15
      ? 'Hoje é ' + dia + '. Ainda dá tempo de proteger a pele de hoje.'
      : 'Hoje é ' + dia + '. A rotina desta noite ainda está de pé: limpar e hidratar.';
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-carta]');
    if (!a || !window.PSAnalytics) return;
    window.PSAnalytics.evento('carta/' + a.getAttribute('data-carta'), 'Carta da home: ' + a.getAttribute('data-carta'));
  });
})();

/* Som do sonho na home (opcional): o sons.js injeta o botão "Som do sonho" e nada toca
   até a pessoa ligar. Ligado, um clique discreto acompanha os botões e cartões, e um
   tom suave de dois passos acompanha as respostas da carta. Tudo sintetizado, sem arquivo. */
(function () {
  document.addEventListener('click', function (ev) {
    var som = window.SonhoSom;
    if (!som || !som.estaAtivo() || !ev.target.closest) return;
    if (ev.target.closest('#ps-som-sonho')) return;
    if (ev.target.closest('a[data-carta]')) { som.transicao(); return; }
    if (ev.target.closest('.lm-btn, .lm-cartao, .lm-hero-link')) som.clique();
  });
})();

/* Contagem de cliques nos pontos de entrada da home (GoatCounter, sem cookies): cada link com
   data-home vira o evento "home/<nome>". Serve para comparar o botão do topo com os três passos. */
(function () {
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-home]');
    if (!a || !window.PSAnalytics) return;
    window.PSAnalytics.evento('home/' + a.getAttribute('data-home'), 'Home: ' + a.getAttribute('data-home'));
  });
})();

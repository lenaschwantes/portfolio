// toolbox — a Helena de pixel guia a navegação: pergunta o que a pessoa procura, leva até lá e ajuda a escolher.
// Sem IA e sem enviar nada: só usa o que a biblioteca já sabe (TB.lib, em library.js).
// Na abertura ela responde à frase (library.js); quando sai da tela, vira um botão no canto. Só se apresenta na primeira conversa.
// Sem scrim e sem roubar o foco quando abre sozinho; o leitor de tela recebe cada fala inteira, não letra a letra.
(() => {
  if (!window.I18N || !window.TB) return;
  const { t, num } = I18N, { esc, reduced } = TB;
  const KEY = 'toolbox.hello';
  // os mesmos totais que a página mostra: sem repetidas e sem projetos arquivados
  const totals = () => { const c = window.TB?.lib?.totals?.() || {}; return { t: num(c.tools || TOOLS_META.count || 0), r: num(c.repos || TOOLS_META.repos || 0) }; };
  const seen = () => { try { return !!localStorage.getItem(KEY); } catch { return true; } };   // sem storage: não insiste
  const markSeen = () => { try { localStorage.setItem(KEY, '1'); } catch {} };

  // ── avatar: sprite sheet com 4 frames (idle, blink, talk, idle-alt) ──
  // imagem gerada no Gemini a partir de referência da Helena (2000×500, 4 frames de 500×500)
  const avatar = () => `<div class="px-wrap" aria-hidden="true"><div class="px-me" data-f="idle"></div></div>`;

  // 3 passos: o que é, como buscar, salvar/compartilhar. A skill fica no menu (link "Claude skill"), não como passo final obrigatório.
  const lines = () => [
    t('hello.1', totals()),
    t('hello.2'), t('hello.3'),
  ];

  // ── DOM ──
  const card = document.createElement('div');
  card.className = 'hello';
  card.hidden = true;
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', t('hello.label'));
  card.innerHTML = `<div class="hello-av">${avatar()}</div>
    <div class="hello-main">
      <p class="hello-say" aria-hidden="true"><span class="hello-ghost"></span><span class="hello-typed"><span class="hello-txt"></span><span class="hello-caret"></span></span></p>
      <p class="sr" aria-live="polite"></p>
      <div class="hello-opts" role="group"></div>
      <div class="hello-foot"><button class="btn hello-back" type="button" hidden>← ${esc(t('hello.back'))}</button><span class="hello-step mono"></span><span class="spacer"></span>
        <button class="btn hello-skip" type="button">${esc(t('hello.skip'))}</button>
        <a class="btn hello-skill" href="skill/" hidden>${esc(t('hello.skill'))}</a>
        <button class="btn primary hello-next" type="button"></button></div>
    </div>
    <button class="x hello-x" type="button" aria-label="${esc(t('hello.close'))}">×</button>`;
  const launcher = document.createElement('button');
  launcher.className = 'hello-btn';
  launcher.type = 'button';
  launcher.hidden = true;
  launcher.title = t('hello.guide');
  launcher.setAttribute('aria-label', t('hello.guide'));
  launcher.innerHTML = avatar();
  const bubble = document.createElement('button');   // balãozinho ao lado do rosto: chama sem cobrir a tela
  bubble.className = 'hello-bub'; bubble.type = 'button'; bubble.hidden = true;
  const live = document.createElement('p'); live.className = 'sr'; live.setAttribute('role', 'status');
  document.body.append(card, launcher, bubble, live);

  const q = s => card.querySelector(s);
  const face = q('.px-me'), txt = q('.hello-txt'), next = q('.hello-next'), skip = q('.hello-skip'), skill = q('.hello-skill'), opts = q('.hello-opts'), back = q('.hello-back');
  const setFace = f => { face.dataset.f = f; };

  // ── som: blip sutil tipo Animal Crossing a cada ~4 letras ──
  let audioCtx;
  function blip() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.value = 380 + Math.random() * 80;
      g.gain.value = 0.04;
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.06);
      o.connect(g).connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + 0.06);
    } catch {}
  }

  // ── fala: duas letras a cada 30 ms; a boca abre e fecha enquanto digita ──
  let step = 0, typing = null, blinkT = null;
  function stopTyping() {
    clearInterval(typing); typing = null;
    card.classList.remove('typing'); setFace('idle');
  }
  // tour "como funciona": três falas em sequência
  function say(n) {
    const all = lines(), last = n === all.length - 1;
    step = n; opts.replaceChildren(); back.hidden = false; next.hidden = false;
    q('.hello-step').textContent = t('hello.step', { n: n + 1, total: all.length });
    next.textContent = t(last ? 'hello.done' : 'hello.next');
    skip.hidden = last; skill.hidden = !last;
    speak(all[n]);
  }
  // guia: uma pergunta e botões de resposta. choices = [texto, ação]
  function ask(text, choices, { root = false, focus = true } = {}) {
    [next, skip, skill].forEach(b => { b.hidden = true; }); q('.hello-step').textContent = ''; back.hidden = root;
    opts.replaceChildren(...choices.filter(Boolean).map(([label, fn]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', fn); return b;
    }));
    opts.scrollTop = 0; speak(text);
    if (focus) opts.firstElementChild?.focus({ preventScroll: true });
  }
  let line = '';
  function speak(text) {
    line = text; stopTyping();
    q('.hello-ghost').textContent = text;   // reserva a altura da frase inteira: o card não pula enquanto digita
    q('.sr').textContent = text;
    if (reduced) { txt.textContent = text; return; }
    let k = 0;
    txt.textContent = '';
    card.classList.add('typing');
    setFace('talk');
    typing = setInterval(() => { k += 2; txt.textContent = text.slice(0, k); if (k % 4 === 0) blip(); if (k >= text.length) stopTyping(); }, 30);
  }
  const finishLine = () => { if (typing) { stopTyping(); txt.textContent = line; return true; } return false; };
  function blinkLoop() {
    clearTimeout(blinkT);
    if (reduced) return;
    blinkT = setTimeout(() => {
      if (face.dataset.f === 'idle') { setFace('blink'); setTimeout(() => face.dataset.f === 'blink' && setFace('idle'), 130); }
      blinkLoop();
    }, 2500 + Math.random() * 2500);
  }

  // ── conversas ──
  const lib = () => TB.lib;
  const go = (patch, bub) => { close(); lib().go(patch); if (bub) showBubble(t(bub)); };
  // volta à busca vazia e põe o cursor nela
  const typeIt = () => { if (!lib().state().browsing) lib().go({}); finish(); };
  function home(focus = true, hi = false) {
    const s = lib().state();
    ask(hi ? t('g.hi', totals()) : t('g.root'), [
      [t('g.task'), tasks], [t('g.app'), apps],
      [t('g.picks'), () => go({ pick: true })], [t('g.lucky'), lucky],
      s.saved && [t('g.saved', { n: s.saved }), () => go({ fav: true })],
      [t('g.quiz'), () => { close(); document.dispatchEvent(new Event('toolbox:quiz')); }],
      [t('g.how'), () => say(0)], TB.report && [t('rep.menu'), wrong],
    ], { root: true, focus });
  }
  // avisar de um problema: com o quê, qual, e pronto. O envio fica em report.js
  function wrong() {
    const on = lib().shown();
    if (!on.length) return why('site');
    ask(t('rep.where'), [...on.map(([id, n]) => [n, () => why(id, n)]), [t('rep.site'), () => why('site')]]);
  }
  function why(id, name) {
    ask(t(name ? 'rep.what' : 'rep.whatSite', { x: name }), TB.report.reasons(!name).map(([k, l]) => [l, async () => {
      ask(t('rep.wait'), []);
      const r = await TB.report.send(k, id, name || 'site');
      if (card.hidden || line !== t('rep.wait')) return;   // a pessoa já fechou ou saiu daqui
      ask(t(r === 'ok' ? 'rep.ok' : 'rep.fail'), [[t(r === 'ok' ? 'g.new' : 'rep.again'), () => r === 'ok' ? home() : why(id, name)]]);
    }]));
  }
  const tasks = () => ask(t('g.taskQ'), [...lib().groups().map(([g, n]) => [n, () => tasksOf(g)]), [t('g.taskOther'), typeIt]]);
  const tasksOf = g => ask(t('g.taskQ'), [...lib().tasks(g).map(a => [a, () => go({ q: a })]), [t('g.taskOther'), typeIt]]);
  const apps = () => ask(t('g.appQ'), [...lib().apps().map(a => [a, () => go({ q: a }, 'g.bubDone')]), [t('g.appOther'), typeIt]]);
  function lucky() {
    const x = lib().lucky(); if (!x) return home();
    ask(t('g.luckyA', { x: x.name }), [[t('g.see', { x: x.name }), () => { close(); lib().open(x.id); }], [t('g.other'), lucky]]);
  }
  function choose(i = 0) {
    const b = lib().best(), x = b[i % b.length]; if (!x) return home();
    ask(t(x.mine ? 'g.mine' : 'g.notMine', { x: x.name }), [[t('g.see', { x: x.name }), () => { close(); lib().open(x.id); }], b.length > 1 && [t('g.other'), () => choose(i + 1)], [t('g.new'), () => home()]]);
  }
  // o que ela diz depende de onde a pessoa está: na home, numa busca sem nada ou com opções demais
  function guide(focus = true) {
    if (!lib()?.ready()) return say(0);   // dados ainda chegando: explica o site enquanto isso
    const s = lib().state();
    if (s.browsing || (s.fav && !s.n)) return home(focus);
    if (!s.n) return ask(t('g.none', { q: s.q }), [[t('g.task'), tasks], [t('g.app'), apps], s.q && [t('g.ai'), () => { location.href = 'agent.html?q=' + encodeURIComponent(s.q); }], [t('g.taskOther'), typeIt]], { root: true, focus });
    ask(t(s.n > 12 ? 'g.some' : 'g.few', { n: num(s.n) }), [[t('g.one'), () => choose()],
      s.mine && s.mine < s.n && !s.pick && [t('g.onlyMine', { n: s.mine }), () => { close(); lib().only({ pick: true }); }],
      [t('g.new'), () => home()], TB.report && [t('rep.menu'), wrong]], { root: true, focus });
  }

  // ── balão: aparece por 7 s depois que ela leva a algum lugar, ou uma vez por busca que não achou nada ──
  // com a Helena grande na tela, o botão do canto não aparece: ela é o botão
  const hero = document.getElementById('phMe'), big = hero?.querySelector('.px-me'); let heroOn = !!hero;
  const showLauncher = () => { launcher.hidden = heroOn || !card.hidden; };
  if (hero) {
    new IntersectionObserver(es => { heroOn = es.at(-1).isIntersecting; showLauncher(); }).observe(hero.closest('.ph-say'));
    hero.addEventListener('click', () => open(true));
    let hush = null; const calm = () => { big.dataset.f = 'idle'; };
    if (!reduced) setInterval(() => { if (!heroOn || document.hidden || big.dataset.f !== 'idle') return; big.dataset.f = 'blink'; setTimeout(() => { if (big.dataset.f === 'blink') calm(); }, 130); }, 4200);
    // aponta quando recomenda, pensa quando não sabe, comemora quando a pessoa abre a ferramenta
    const pose = (p, talk) => { clearTimeout(hush); p ? big.dataset.pose = p : delete big.dataset.pose; if (reduced || !talk) return calm(); big.dataset.f = 'talk'; hush = setTimeout(calm, 900); };
    document.addEventListener('toolbox:pose', e => e.detail === 'think' ? pose('think') : pose('', true));
    document.addEventListener('toolbox:open', () => { pose('party', true); setTimeout(() => pose(''), 2200); });
  }
  // comemora quando alguém salva um kit inteiro (onde ela estiver: abertura, janela ou botão do canto)
  let partyT = null;
  const everyone = () => [face, launcher.querySelector('.px-me'), big].filter(Boolean);
  document.addEventListener('toolbox:party', () => {
    clearTimeout(partyT); launcher.classList.add('party');
    everyone().forEach(el => { el.dataset.pose = 'party'; if (!reduced) el.dataset.f = 'talk'; });
    partyT = setTimeout(() => { launcher.classList.remove('party'); everyone().forEach(el => { delete el.dataset.pose; el.dataset.f = 'idle'; }); }, 2600);
  });
  addEventListener('load', () => setTimeout(() => ['pensa', 'comemora'].forEach(n => { new Image().src = `assets/helena-${n}.webp`; }), 3000));   // já no cache quando a pose trocar
  let bubT = null, lastNone = '';
  const hideBubble = () => { clearTimeout(bubT); bubble.hidden = true; };
  function showBubble(text) {
    if (!card.hidden || heroOn) return;   // a Helena grande já está na tela
    bubble.textContent = text; live.textContent = text; bubble.hidden = false;
    clearTimeout(bubT); bubT = setTimeout(hideBubble, 7000);
  }
  let noneT = null;
  document.addEventListener('toolbox:render', () => {
    clearTimeout(noneT);
    const s = lib().state();
    if (s.n || s.browsing || !s.q) { if (bubble.textContent === t('g.bubNone')) hideBubble(); return; }
    // espera a pessoa parar de digitar
    noneT = setTimeout(() => { if (!heroOn && s.q !== lastNone && !lib().state().n) { lastNone = s.q; showBubble(t('g.bubNone')); } }, 1200);
  });
  bubble.addEventListener('click', () => open(true));

  function open(byUser) {
    hideBubble(); card.hidden = false; launcher.hidden = true;
    const first = !seen();
    if (first && lib()?.ready() && lib().state().browsing) home(byUser, true); else guide(byUser);
    if (byUser && !opts.childElementCount) next.focus();
    blinkLoop();
  }
  function close() {
    const hadFocus = card.contains(document.activeElement);
    stopTyping(); clearTimeout(blinkT);
    card.hidden = true; showLauncher();
    markSeen();
    if (hadFocus) (launcher.hidden && hero ? hero : launcher).focus({ preventScroll: true });
  }
  // terminar o tour ("Começar a explorar") leva pra biblioteca e põe o cursor na busca — antes não fazia nada
  function finish() {
    close();
    const search = document.getElementById('q'), lib = document.getElementById('library');
    if (lib && TB.scrollTo) TB.scrollTo(lib, { immediate: reduced });
    if (search) setTimeout(() => search.focus({ preventScroll: true }), reduced ? 0 : 420);
  }

  next.addEventListener('click', () => { if (finishLine()) return; step === lines().length - 1 ? finish() : say(step + 1); });
  back.addEventListener('click', () => lib()?.ready() ? home() : say(0));
  skip.addEventListener('click', close);
  skill.addEventListener('click', markSeen);
  q('.hello-x').addEventListener('click', close);
  q('.hello-say').addEventListener('click', finishLine);
  card.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  launcher.addEventListener('click', () => open(true));

  // celular: rolando para baixo o botão sai da frente do texto; volta ao rolar para cima ou parar no fim
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY, end = innerHeight + y > document.documentElement.scrollHeight - 80;
    if (Math.abs(y - lastY) < 12 && !end) return;
    launcher.classList.toggle('away', y > lastY && y > 200 && !end); lastY = y;
  }, { passive: true });
  showLauncher();   // não abre sozinha
})();

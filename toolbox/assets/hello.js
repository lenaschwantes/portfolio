// toolbox — "oi" da Helena: card no canto com um avatar pixel art que fala sobre o site.
// Abre sozinho só na primeira visita (lembrado no navegador); depois fica um botão com o rosto para reabrir.
// Sem scrim e sem roubar o foco quando abre sozinho; o leitor de tela recebe cada fala inteira, não letra a letra.
(() => {
  if (!window.I18N || !window.TB) return;
  const { t, num } = I18N, { esc, reduced } = TB;
  const KEY = 'toolbox.hello';
  const seen = () => { try { return !!localStorage.getItem(KEY); } catch { return true; } };   // sem storage: não insiste
  const markSeen = () => { try { localStorage.setItem(KEY, '1'); } catch {} };

  // ── avatar: sprite sheet com 4 frames (idle, blink, talk, idle-alt) ──
  // imagem gerada no Gemini a partir de referência da Helena (2000×500, 4 frames de 500×500)
  const avatar = () => `<div class="px-wrap" aria-hidden="true"><div class="px-me" data-f="idle"></div></div>`;

  // 3 passos: o que é, como buscar, salvar/compartilhar. A skill fica no menu (link "Claude skill"), não como passo final obrigatório.
  const lines = () => [
    t('hello.1', { t: num(TOOLS_META.count || 0), r: num(TOOLS_META.repos || 0) }),
    t('hello.2'), t('hello.3'),
  ];

  // ── DOM ──
  const card = document.createElement('aside');
  card.className = 'hello';
  card.hidden = true;
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', t('hello.label'));
  card.innerHTML = `<div class="hello-av">${avatar()}</div>
    <div class="hello-main">
      <p class="hello-say" aria-hidden="true"><span class="hello-ghost"></span><span class="hello-typed"><span class="hello-txt"></span><span class="hello-caret"></span></span></p>
      <p class="sr" aria-live="polite"></p>
      <div class="hello-foot"><span class="hello-step mono"></span><span class="spacer"></span>
        <button class="btn hello-skip" type="button">${esc(t('hello.skip'))}</button>
        <a class="btn hello-skill" href="skill/" hidden>${esc(t('hello.skill'))}</a>
        <button class="btn primary hello-next" type="button"></button></div>
    </div>
    <button class="x hello-x" type="button" aria-label="${esc(t('hello.close'))}">×</button>`;
  const launcher = document.createElement('button');
  launcher.className = 'hello-btn';
  launcher.type = 'button';
  launcher.hidden = true;
  launcher.title = t('hello.open');
  launcher.setAttribute('aria-label', t('hello.open'));
  launcher.innerHTML = avatar();
  document.body.append(card, launcher);

  const q = s => card.querySelector(s);
  const face = q('.px-me'), txt = q('.hello-txt'), next = q('.hello-next'), skip = q('.hello-skip'), skill = q('.hello-skill');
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
  function say(n) {
    const all = lines(), text = all[n], last = n === all.length - 1;
    step = n;
    stopTyping();
    q('.hello-ghost').textContent = text;   // reserva a altura da frase inteira: o card não pula enquanto digita
    q('.sr').textContent = text;
    q('.hello-step').textContent = t('hello.step', { n: n + 1, total: all.length });
    next.textContent = t(last ? 'hello.done' : 'hello.next');
    skip.hidden = last; skill.hidden = !last;
    if (reduced) { txt.textContent = text; return; }
    let k = 0;
    txt.textContent = '';
    card.classList.add('typing');
    setFace('talk');
    typing = setInterval(() => { k += 2; txt.textContent = text.slice(0, k); if (k % 4 === 0) blip(); if (k >= text.length) stopTyping(); }, 30);
  }
  const finishLine = () => { if (typing) { stopTyping(); txt.textContent = lines()[step]; return true; } return false; };
  function blinkLoop() {
    clearTimeout(blinkT);
    if (reduced) return;
    blinkT = setTimeout(() => {
      if (face.dataset.f === 'idle') { setFace('blink'); setTimeout(() => face.dataset.f === 'blink' && setFace('idle'), 130); }
      blinkLoop();
    }, 2500 + Math.random() * 2500);
  }

  function open(byUser) {
    card.hidden = false; launcher.hidden = true;
    say(0); blinkLoop();
    if (byUser) next.focus();
  }
  function close() {
    const hadFocus = card.contains(document.activeElement);
    stopTyping(); clearTimeout(blinkT);
    card.hidden = true; launcher.hidden = false;
    markSeen();
    if (hadFocus) launcher.focus();
  }
  // terminar o tour ("Começar a explorar") leva pra biblioteca e põe o cursor na busca — antes não fazia nada
  function finish() {
    close();
    const search = document.getElementById('q'), lib = document.getElementById('library');
    if (lib && TB.scrollTo) TB.scrollTo(lib, { immediate: reduced });
    if (search) setTimeout(() => search.focus({ preventScroll: true }), reduced ? 0 : 420);
  }

  next.addEventListener('click', () => { if (finishLine()) return; step === lines().length - 1 ? finish() : say(step + 1); });
  skip.addEventListener('click', close);
  skill.addEventListener('click', markSeen);
  q('.hello-x').addEventListener('click', close);
  q('.hello-say').addEventListener('click', finishLine);
  card.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  launcher.addEventListener('click', () => open(true));

  // quem chega por um link de busca, categoria, item ou lista compartilhada não ganha o tour por cima: só o botão
  const p = new URLSearchParams(location.search);
  if (seen() || ['open', 'list', 'q', 'cat', 'type', 'fav', 'pick'].some(k => p.has(k))) launcher.hidden = false;
  else if (matchMedia('(max-width:760px)').matches) {
    // no celular o card cobre a busca: espera a pessoa rolar, e não abre se ela já estiver buscando
    launcher.hidden = false;
    addEventListener('scroll', () => { if (card.hidden && document.activeElement?.id !== 'q' && !new URLSearchParams(location.search).has('q')) open(false); }, { once: true, passive: true });
  } else setTimeout(() => open(false), reduced ? 0 : 1200);
})();

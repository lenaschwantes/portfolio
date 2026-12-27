// toolbox — a home: a pessoa diz o que precisa fazer e recebe uma resposta, não uma lista.
// Dados em tasks.js, leitura da frase em ask.js. A biblioteca inteira só é baixada quando falta resposta (library.js, modo motor).
// Endereços: #q=frase · #t=tarefa · #explore
(() => {
  const { lang, num, t: tx } = I18N, { esc, safeUrl, reduced } = TB, P = lang === 'pt' ? 1 : 0, L = (en, pt) => P ? pt : en;
  const F = window.TASKS, { understand, norm } = ASK, $ = id => document.getElementById(id), BRAND = "ravena's toolbox";
  // cada assunto tem a sua cor: [fundo, tinta]
  const COLORS = { imagem: ['#8fc7ff', '#0b1430'], video: ['#ff6a2b', '#1d0a02'], som: ['#b592ff', '#1a0638'], arquivos: ['#17c59b', '#04201a'], texto: ['#ffd21f', '#1c1500'],
    seguranca: ['#5f8bff', '#04102e'], estudo: ['#c3f04d', '#142000'], trabalho: ['#ffb14a', '#241300'], computador: ['#8af0c8', '#05241a'], lazer: ['#ff9b85', '#2b0a04'], home: ['#ff69ad', '#150710'] };
  const GROUPS = { all: L('Everything', 'Tudo'), imagem: L('Image', 'Imagem'), video: L('Video', 'Vídeo'), som: L('Sound', 'Som'), texto: L('Text', 'Texto'), arquivos: L('Files', 'Arquivos'),
    estudo: L('Study', 'Estudo'), trabalho: L('Work', 'Trabalho'), computador: L('Computer', 'Computador'), seguranca: L('Safety', 'Segurança'), lazer: L('Everyday', 'Dia a dia') };
  // ajustes, na ordem dos atributos em tasks.js: [botão, "que …", frase quando sim, frase quando não]
  const NEEDS = P ? [
    ['no celular', 'funciona no celular', 'Funciona no celular.', 'É só para computador.'],
    ['sem instalar', 'abre no navegador', 'Abre no navegador, sem instalar.', 'Precisa instalar.'],
    ['sem criar conta', 'não pede conta', 'Não pede conta.', 'Pede conta.'],
    ['em português', 'está em português', 'Está em português.', 'Está em inglês.'],
    ['mais fácil', 'é mais fácil de usar', '', '']] : [
    ['on a phone', 'works on a phone', 'Works on a phone.', 'Only for computers.'],
    ['with no install', 'opens in the browser', 'Opens in the browser, nothing to install.', 'You have to install it.'],
    ['with no account', 'needs no account', 'Needs no account.', 'Needs an account.'],
    ['in Portuguese', 'is in Portuguese', '', ''],
    ['easier', 'is easier to use', '', '']];
  const SHOWN = P ? [0, 1, 2, 3, 4] : [0, 1, 2, 4];   // quem lê em inglês não precisa do ajuste "em português"
  const has = (o, i) => o[4][i], yes = (o, i) => has(o, i) === '1';
  const tr = v => v[P];
  let now = { v: 'ask' }, needs = new Set(), shownName = '';

  const paint = c => { const [f, i] = COLORS[c], s = document.documentElement.style; s.setProperty('--f', f); s.setProperty('--t', i); document.querySelector('meta[name="theme-color"]').content = f; };
  const say = s => { $('say').textContent = s; };
  const title = s => { document.title = s ? `${s} · ${BRAND}` : BASE; };
  const BASE = document.title;
  function view(v) { for (const id of ['ask', 'res', 'exp']) $(id).hidden = id !== v; $('again').hidden = v !== 'res'; $('go').hidden = v === 'exp'; document.body.dataset.v = v; }

  // ── escolher: a primeira que atende a tudo o que foi pedido; se nenhuma, a que atende a mais ──
  function choose(f) {
    const q = [...needs], n = o => q.filter(i => yes(o, i)).length, all = [...f.o].sort((a, b) => n(b) - n(a));
    return { o: all[0], ok: n(all[0]) === q.length };
  }
  const letters = n => n.split(' ').map(p => '<span class="p">' + [...p].map(c => `<span class="lt">${esc(c)}</span>`).join('') + '</span>').join(' ');
  function fit(el) {
    const W = document.documentElement.clientWidth * .92, n = el.textContent.split(' ').length;
    let s = Math.min(innerWidth * .2, innerHeight * (n > 2 ? .17 : n > 1 ? .22 : .36)), g = 0; el.style.fontSize = s + 'px';
    while (g++ < 40 && ([...el.querySelectorAll('.p')].some(x => x.offsetWidth > W) || el.offsetHeight > innerHeight * .5)) { s *= .93; el.style.fontSize = s + 'px'; }
  }

  // ── a passagem: as letras da pergunta (ou do nome anterior) viram as letras da resposta ──
  const boxes = els => [...els].map(e => { const r = e.getBoundingClientRect(); return { c: e.textContent, x: r.left, y: r.top, h: r.height }; });
  function fromInput(i) {
    const s = getComputedStyle(i), r = i.getBoundingClientRect(), d = document.createElement('div');
    d.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;height:${r.height}px;font:${s.font};line-height:${r.height}px;letter-spacing:${s.letterSpacing};white-space:pre;visibility:hidden`;
    d.innerHTML = [...i.value.slice(0, 80)].map(c => `<span style="display:inline-block">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
    document.body.append(d); const m = boxes(d.children).filter(l => l.c.trim() && l.x < innerWidth); d.remove(); return m;
  }
  function flip(from, h) {
    if (reduced || !from.length || !h.animate) return;
    document.querySelector('#res .two')?.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 430, easing: 'ease-out', fill: 'backwards' });
    const used = new Set();
    [...h.querySelectorAll('.lt')].forEach((e, n) => {
      const c = norm(e.textContent), r = e.getBoundingClientRect(); let k = from.findIndex((l, i) => !used.has(i) && norm(l.c) === c); const same = k >= 0;
      if (k < 0) k = from.findIndex((l, i) => !used.has(i));
      if (k < 0) return void e.animate([{ transform: 'translateY(.35em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: 330 + n * 14, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      used.add(k); const l = from[k], z = l.h / r.height;
      e.animate([{ transformOrigin: '0 0', transform: `translate(${l.x - r.left}px,${l.y - r.top}px) scale(${z})`, opacity: same ? 1 : 0 }, { transformOrigin: '0 0', opacity: 1, offset: .45 }, { transformOrigin: '0 0', transform: 'none', opacity: 1 }],
        { duration: 680, delay: n * 13, easing: 'cubic-bezier(.7,0,.15,1)', fill: 'backwards' });
    });
    from.forEach((l, i) => {
      if (used.has(i)) return; const e = document.createElement('span'); e.className = 'fly'; e.setAttribute('aria-hidden', 'true'); e.textContent = l.c; e.style.fontSize = l.h * .8 + 'px'; document.body.append(e);
      e.animate([{ transform: `translate(${l.x}px,${l.y}px)`, opacity: 1 }, { transform: `translate(${l.x}px,${l.y + 60}px)`, opacity: 0 }], { duration: 340, easing: 'ease-in', fill: 'forwards' }).onfinish = () => e.remove();
    });
  }

  // ── a resposta ──
  const list = (a, w) => a.length > 1 ? a.slice(0, -1).join(', ') + ` ${w} ` + a.at(-1) : a[0] || '';
  const why = (a, b) => { const i = SHOWN.find(i => yes(a, i) && has(b, i) === '0'); return i == null ? '' : L(`Better if you want something that ${NEEDS[i][1]}. `, `Prefira se quiser algo que ${NEEDS[i][1]}. `); };
  const open = o => `<a class="open" href="${esc(safeUrl(o[1]))}" target="_blank" rel="noopener">${L('Open', 'Abrir')} ${esc(o[0])}</a>`;
  const helena = (pose, cls = '') => `<span class="hel ${cls}" data-p="${pose}" aria-hidden="true"><i></i></span>`;
  function answer(f, from, { note = '', only = null, focus = true } = {}) {
    const c = only ? { o: only, ok: [...needs].every(i => yes(only, i)) } : choose(f), o = c.o, rest = f.o.filter(x => x !== o);
    paint(f.g); view('res');
    if (!c.ok) {
      const no = [...needs].filter(i => has(o, i) === '0').map(i => NEEDS[i][0]), unk = [...needs].filter(i => has(o, i) === '?').map(i => NEEDS[i][0]);
      note = (no.length ? only ? L(`This one doesn’t work ${list(no, 'or')}. `, `Esta não atende: ${list(no, 'e')}. `)
        : L(`None of the ones I checked does it all. This is the closest, but it doesn’t work ${list(no, 'or')}. `, `Das que conferi, nenhuma atende a tudo. Esta é a mais próxima, mas não serve ${list(no, 'nem')}. `) : '')
        + (unk.length ? L(`I haven’t checked whether this one works ${list(unk, 'and')}.`, `Não conferi se esta serve ${list(unk, 'e')}.`) : '');
    }
    const facts = [0, 1, 2, 3].map(i => has(o, i) === '1' ? NEEDS[i][2] : has(o, i) === '0' ? NEEDS[i][3] : '').filter(Boolean).join(' ');
    const unk = SHOWN.filter(i => i < 4 && has(o, i) === '?').map(i => NEEDS[i][0]);
    $('res').innerHTML = `<p class="to">${L(`To ${esc(tr(f.t))}, I’d use`, `Para ${esc(tr(f.t))}, eu usaria`)}</p><h1 class="name" tabindex="-1" aria-label="${esc(o[0])}">${letters(o[0])}</h1>
      <div class="two"><div>${note ? `<p class="note">${esc(note)}</p>` : ''}<p class="does">${esc(tr(o[2]))}</p><p class="but"><b>${L('The catch:', 'O chato:')}</b> ${esc(tr(o[3]))}</p>
        <div class="act">${helena('aponta')}${open(o)}<p class="facts">${esc(facts)}${unk.length ? L(' Not checked yet: ', ' Ainda não conferi: ') + esc(unk.join(', ')) + '.' : ''}</p></div></div>
      <div><div class="needs" role="group" aria-labelledby="needsH"><h2 id="needsH">${L('I need it…', 'Precisa que seja…')}</h2><div>${SHOWN.map(i => `<button type="button" data-need="${i}" aria-pressed="${needs.has(i)}">${NEEDS[i][0]}</button>`).join('')}</div></div>
        ${rest.length ? `<div class="other"><h2>${rest.length > 1 ? L('Other options', 'Outras opções') : L('Another option', 'Outra opção')}</h2><ul>${rest.map(x => `<li><button type="button" data-opt="${f.o.indexOf(x)}">${esc(x[0])}</button><p>${esc(why(x, o) + tr(x[2]))}</p></li>`).join('')}</ul></div>` : ''}
        <p class="more"><a href="library.html?q=${encodeURIComponent(tr(f.t))}${P ? '&l=pt' : ''}">${L('See everything the library has for this', 'Ver tudo o que a biblioteca tem para isso')}</a></p></div></div>`;
    const h = $('res').querySelector('.name'); fit(h);
    const same = shownName === o[0] && now.v === 'res'; shownName = o[0]; now = { v: 'res', f, o };
    title(`${tr(f.t)[0].toUpperCase() + tr(f.t).slice(1)}: ${o[0]}`); say(note || L(`To ${tr(f.t)}, I’d use ${o[0]}.`, `Para ${tr(f.t)}, eu usaria ${o[0]}.`));
    const at = perch(); if (!same) flip(from, h); land(true, at);
    if (focus) h.focus({ preventScroll: true });
  }

  // ── sem resposta escrita: procura na biblioteca e diz isso ──
  let engine = null;
  const loadEngine = () => engine ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = $('engine').href; s.onload = () => TB.find ? ok(TB.find) : no(); s.onerror = no; document.head.append(s); }).catch(e => { engine = null; throw e; });
  let turn = 0;
  function library(q) {
    const me = ++turn; paint('home'); view('res'); shownName = ''; now = { v: 'lib' };
    const H = (msg, body = '', pose = 'pensa') => {
      $('res').innerHTML = `<h1 class="name long" tabindex="-1">${L('I don’t have a good answer for that yet', 'Ainda não tenho uma resposta boa para isso')}</h1><div class="floor"><p class="does">${esc(msg)}</p>${helena(pose, 'on')}</div>${body}`;
      say(msg); land(true);
    };
    const explore = `<p class="after"><button class="open" type="button" data-explore>${L('See what you can do', 'Ver o que dá para fazer')}</button></p>`;
    H(L('Looking through the library…', 'Procurando na biblioteca…')); title(q); $('res').querySelector('.name').focus({ preventScroll: true });
    loadEngine().then(find => find(q)).then(({ items, loose }) => {
      if (me !== turn || now.v !== 'lib') return;
      const T = items.filter(x => x.kind === 't'), top = (T.length ? T : items).slice(0, 8), n = items.length;
      if (!n) return H(L('I found nothing in the library either. Try saying the task in two or three words.', 'Também não achei nada na biblioteca. Tente dizer a tarefa em duas ou três palavras.'), explore);
      H(loose ? L('Nothing in the library has every word you typed. These are the closest, and I haven’t checked them.', 'Nada na biblioteca tem todas as palavras que você digitou. Estes são os mais próximos, e não conferi se servem.')
        : L(`I found ${num(n)} in the library, but I haven’t checked whether they fit.`, `Achei ${num(n)} na biblioteca, mas não conferi se servem.`),
        `<ul class="lib">${top.map(x => `<li><a href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">${esc(x.name)}</a><p>${esc((x.desc || '').slice(0, 140))}</p></li>`).join('')}</ul>
        <p class="after"><a class="open" href="library.html?q=${encodeURIComponent(q)}${P ? '&l=pt' : ''}">${L(`See all ${num(n)} in the library`, `Ver os ${num(n)} na biblioteca`)}</a></p>`);
    }).catch(() => { if (me === turn && now.v === 'lib') H(L('And I couldn’t open the library now. Check your connection and try again.', 'E não consegui abrir a biblioteca agora. Confira a internet e tente de novo.'), explore); });
  }
  function askFor(text, input) {
    text = text.trim(); if (!text) return input.focus();
    const from = input.offsetParent ? fromInput(input) : [], r = understand(text); needs = new Set(r.asks.filter(i => SHOWN.includes(i)));
    $('again').querySelector('input').value = text; scrollTo(0, 0); push('q=' + encodeURIComponent(text));
    r.task ? answer(r.task, from, { only: r.option || null }) : library(text);
  }

  // ── endereço ──
  let back = false;
  const push = h => { if (!back && location.hash.slice(1) !== h) history.pushState(null, '', h ? '#' + h : location.pathname + location.search); };
  function start() {
    turn++; needs.clear(); shownName = ''; now = { v: 'ask' }; paint('home'); view('ask'); title(''); say('');
    $('q0').querySelector('input').value = ''; mood('oi'); push(''); scrollTo(0, 0); land(!!at0);
  }
  function route() {
    back = true;
    try {
      const h = location.hash.slice(1), v = () => { try { return decodeURIComponent(h.slice(2)); } catch { return ''; } }, f = h.startsWith('t=') && F.find(x => x.id === v());
      if (h === 'explore') explore();
      else if (h.startsWith('q=') && v()) { const i = $('q0').querySelector('input'); i.value = v(); askFor(i.value, i); }
      else if (f) show(f); else start();
    } finally { back = false; }
  }
  function show(f, from = []) { needs.clear(); $('again').querySelector('input').value = tr(f.t); scrollTo(0, 0); push('t=' + f.id); answer(f, from); }

  // ── explorar: uma lista do que dá para fazer ──
  let group = 'all'; const order = [...F.keys()];
  const shuffle = () => { for (let i = order.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; } };
  function explore() { turn++; paint('home'); view('exp'); now = { v: 'exp' }; shownName = ''; push('explore'); title(L('What you can do', 'O que dá para fazer')); draw(); scrollTo(0, 0); land(true); if (!back) $('exp').querySelector('h1').focus({ preventScroll: true }); }
  function draw() {
    const l = order.map(i => F[i]).filter(f => group === 'all' || f.g === group);
    $('exp').innerHTML = `<div class="top"><h1 tabindex="-1">${L('You can…', 'Dá para…')}</h1><div class="tones" role="group" aria-label="${L('Subject', 'Assunto')}">${Object.entries(GROUPS).map(([k, n]) => `<button type="button" data-group="${k}" aria-pressed="${k === group}">${n}</button>`).join('')}<button type="button" data-luck class="lk">${L('Surprise me', 'Me surpreenda')}</button></div>${helena('oi', 'on')}</div>
      <ul id="can">${l.map(f => { const o = f.o[0], [c, d] = COLORS[f.g]; return `<li class="l" style="--c:${c};--d:${d}"><button type="button" data-line="${f.id}" aria-expanded="false" aria-controls="c-${f.id}">${esc(tr(f.t))}</button><div class="c" id="c-${f.id}"><div><p>${esc(o[0])}. ${esc(tr(o[2]))}</p><p><b>${L('The catch:', 'O chato:')}</b> ${esc(tr(o[3]))}</p>${open(o)}<button class="lk" type="button" data-task="${f.id}">${f.o.length > 1 ? L('Compare with others', 'Comparar com outras') : L('See the full answer', 'Ver a ficha completa')}</button></div></div></li>`; }).join('')}</ul>
      <p class="after"><a href="library.html${P ? '?l=pt' : ''}">${L(`See the whole library, with ${num(TOOLS_META.count)} tools`, `Ver a biblioteca inteira, com ${num(TOOLS_META.count)} ferramentas`)}</a></p>`;
  }
  function toggle(b, on) {
    const l = b.closest('.l');
    document.querySelectorAll('.l.on').forEach(x => { if (x !== l) { x.classList.remove('on'); x.firstElementChild.setAttribute('aria-expanded', 'false'); } });
    l.classList.toggle('on', on); b.setAttribute('aria-expanded', on); now.line = on ? b : null;
  }
  function luck() {
    const bs = [...document.querySelectorAll('.l>button')].filter(x => x !== now.line), b = bs[Math.random() * bs.length | 0]; if (!b) return;
    toggle(b, true); b.focus({ preventScroll: true }); setTimeout(() => { if (!b.isConnected) return; b.scrollIntoView({ block: 'center' }); land(true); }, reduced ? 0 : 380);
  }

  // ── o corvo mora em cima de uma letra: do "?" na pergunta, da última letra na resposta, da linha escolhida no explorar ──
  let at0 = null; const pen = document.createElement('canvas').getContext('2d');
  function perch() {
    let el = now.v === 'ask' ? $('ask').querySelector('h1') : now.v === 'exp' ? (now.line?.isConnected ? now.line : $('exp').querySelector('h1')) : $('res').querySelector('.name');
    if (now.v === 'res') el = el.querySelector('.p') || el;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, u; while ((n = w.nextNode())) if (n.data.trim()) u = n;
    const g = document.createRange(), k = u.data.trimEnd().length; g.setStart(u, k - 1); g.setEnd(u, k);
    const q = g.getBoundingClientRect(), s = getComputedStyle(u.parentNode), f = parseFloat(s.fontSize), W = document.documentElement.clientWidth; pen.font = `${s.fontWeight} ${f}px Archivo`;
    const m = pen.measureText(u.data[k - 1]), tall = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent, cap = q.top + (q.height - tall) / 2 + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent, z = Math.max(44, Math.min(150, f * (now.v === 'res' ? .4 : .52)));
    const lines = el.getBoundingClientRect().height > f * 1.75 && now.v !== 'ask';
    if (lines || now.line || u.data.trimEnd().endsWith('…')) { const b = lines ? f * .92 : z; return { x: Math.min(W - b - 4, q.right + f * .12) + scrollX, y: cap + m.actualBoundingBoxAscent - b * .965 + scrollY, z: b }; }   // ao lado: em cima cobriria a linha anterior
    return { x: Math.min(W - z - 4, q.left + q.width / 2 - z * .52) + scrollX, y: cap - z * .965 + scrollY, z };
  }
  function land(fly, where) {
    const c = $('raven'), p = where || perch(), a = at0; c.getAnimations().forEach(x => x.cancel()); c.classList.remove('up'); c.hidden = false;
    c.style.width = c.style.height = p.z + 'px'; c.style.transform = `translate(${p.x}px,${p.y}px)`; at0 = p;
    if (!a || !fly || reduced || !c.animate || Math.hypot(a.x - p.x, a.y - p.y) < 6) return;
    const svg = c.firstElementChild, z = a.z / p.z, mx = (a.x + p.x) / 2, my = Math.max(scrollY + 4, Math.min(a.y, p.y) - 70); c.classList.add('up'); svg.style.transform = p.x > a.x + 20 ? 'scaleX(-1)' : '';
    c.animate([{ transformOrigin: '0 0', transform: `translate(${a.x}px,${a.y}px) scale(${z})`, easing: 'ease-out' }, { transformOrigin: '0 0', transform: `translate(${mx}px,${my}px) scale(${(z + 1) / 2})`, easing: 'ease-in-out' }, { transformOrigin: '0 0', transform: `translate(${p.x}px,${p.y}px)` }], { duration: 950 })
      .onfinish = () => { c.classList.remove('up'); svg.style.transform = ''; };
  }
  const mood = p => { $('q0').querySelector('.hel').dataset.p = p; };

  // ── eventos ──
  $('q0').querySelector('input').addEventListener('input', e => mood(e.target.value.trim() ? 'pensa' : 'oi'));
  for (const id of ['q0', 'again']) $(id).addEventListener('submit', e => { e.preventDefault(); const i = $(id).querySelector('input'); askFor(i.value, i); });
  $('brand').addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); start(); });
  for (const id of ['go', 'go2']) $(id).addEventListener('click', () => { shuffle(); group = 'all'; explore(); });
  $('raven').addEventListener('click', () => { if (now.v !== 'exp') { shuffle(); group = 'all'; explore(); } luck(); });
  document.addEventListener('click', e => {
    if (e.target.closest('#res a.open')) { const h = $('res').querySelector('.act .hel'); if (h) h.dataset.p = 'festa'; return; }
    const b = e.target.closest('main button'); if (!b) return; const d = b.dataset;
    if (d.need) {
      const i = +d.need, was = now.o, on = !needs.has(i); on ? needs.add(i) : needs.delete(i); const from = boxes($('res').querySelectorAll('.lt')), n = choose(now.f);
      const note = !n.ok ? '' : n.o !== was ? on ? L(`Switched from ${was[0]} to ${n.o[0]}, which ${NEEDS[i][1]}.`, `Troquei ${was[0]} por ${n.o[0]}, que ${NEEDS[i][1]}.`) : L(`Back to ${n.o[0]}.`, `Voltei para ${n.o[0]}.`) : on ? L(`${n.o[0]} stays: it ${NEEDS[i][1]}.`, `${n.o[0]} continua: ${NEEDS[i][1]}.`) : '';
      answer(now.f, from, { note, focus: false }); $('res').querySelector(`[data-need="${i}"]`).focus({ preventScroll: true });
    } else if (d.opt) { answer(now.f, boxes($('res').querySelectorAll('.lt')), { only: now.f.o[+d.opt] }); scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); }
    else if (d.group) { group = d.group; now.line = null; draw(); land(true); $('exp').querySelector(`[data-group="${group}"]`).focus({ preventScroll: true }); }
    else if ('explore' in d) { shuffle(); group = 'all'; explore(); }
    else if ('luck' in d) luck();
    else if (d.line) { toggle(b, b.getAttribute('aria-expanded') !== 'true'); setTimeout(() => now.v === 'exp' && land(true), reduced ? 0 : 370); }
    else if (d.task) show(F.find(f => f.id === d.task));
    else if (d.ex) { const i = $('q0').querySelector('input'); i.value = d.ex; askFor(d.ex, i); }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    e.preventDefault(); if (now.v === 'exp') start(); const i = (now.v === 'ask' ? $('q0') : $('again')).querySelector('input'); i.focus(); i.select();
  });
  $('ex').innerHTML = (P ? ['tirar a voz de uma música', 'guardar minhas senhas', 'juntar PDF sem instalar', 'saber se um site é golpe'] : ['remove the vocals from a song', 'keep my passwords', 'merge a PDF with no install', 'find out if a site is a scam'])
    .map(x => `<button type="button" data-ex="${esc(x)}">${esc(x)}</button>`).join('');
  $('libN').textContent = L(`Whole library: ${num(TOOLS_META.count)} tools and ${num(TOOLS_META.repos)} projects`, `Biblioteca inteira: ${num(TOOLS_META.count)} ferramentas e ${num(TOOLS_META.repos)} projetos`);

  if (innerWidth < 480) $('q0').querySelector('input').placeholder = L('edit a photo', 'editar uma foto');   // a frase longa ficaria cortada

  const redo = () => { const h = $('res').querySelector('.name .p')?.parentNode; if (h && now.v === 'res') fit(h); land(false); };
  addEventListener('popstate', route); addEventListener('resize', redo);
  // a fonte muda o tamanho das letras; espera um pouco por ela, mas nunca prende a página
  Promise.race([document.fonts.load('800 40px Archivo').catch(() => {}), new Promise(r => setTimeout(r, 700))]).then(() => { route(); document.fonts.addEventListener('loadingdone', redo); document.fonts.ready.then(redo); });
  addEventListener('load', () => setTimeout(() => ['aponta', 'pensa', 'comemora'].forEach(n => { new Image().src = `assets/helena-${n}.webp`; }), 1500));   // já no cache quando a pose trocar
})();

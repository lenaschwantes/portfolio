// toolbox — na primeira visita a Helena pergunta o idioma e mais quatro coisas; a página se organiza pelas respostas.
// Nada é enviado: as respostas ficam no localStorage e são lidas por library.js (PRO). Dá para pular, e a busca continua no alto o tempo todo.
(() => {
  const box = document.getElementById('quiz'), root = document.documentElement;
  if (!box || !window.I18N || !window.TB?.lib) return;
  const { t, lang } = I18N, { reduced } = TB, GO = 'toolbox.quiz';
  const STEPS = [
    { id: 'lang', pose: 'wave', of: ['pt', 'en'] },
    { id: 'goal', pose: 'point', of: ['now', 'swap', 'build', 'browse'] },
    { id: 'level', pose: 'laptop', of: ['ready', 'ai', 'code'] },
    { id: 'topics', pose: 'think', of: ['image', 'video', 'sound', 'study', 'work', 'code', 'privacy'], many: 3 },
    { id: 'weight', pose: 'heart', of: ['cost', 'account', 'data', 'easy'] },
  ];
  let ans = {}, at = 0, open = false, hush = 0;
  const label = (s, k) => s.id === 'lang' ? { pt: 'Português', en: 'English' }[k] : t(`qz.${s.id}.${k}`);

  function draw(focus) {
    const s = STEPS[at], picked = s.many ? ans.topics || [] : [ans[s.id]];
    box.innerHTML = `<span class="qz-me" aria-hidden="true"><span class="px-wrap"><span class="px-me" data-pose="${s.pose}" data-f="${s.pose === 'wave' ? 'wave' : 'talk'}"></span></span></span>
      <div class="ph-out qz-out">
        ${at ? `<p class="qz-n">${t('qz.n', { n: at })}</p>` : ''}
        <h2 tabindex="-1">${at ? t('qz.' + s.id) : '<span lang="pt-BR">Oi! Em que idioma a gente conversa?</span> <span class="qz-alt" lang="en">Hi! Which language shall we use?</span>'}</h2>
        ${s.many ? `<p class="qz-p">${t('qz.topics.p')}</p>` : ''}
        <div class="qz-opts${s.many ? ' many' : ''}">${s.of.map(k => `<button type="button" data-k="${k}"${at ? '' : ` lang="${k === 'pt' ? 'pt-BR' : 'en'}"`}${s.many || picked[0] ? ` aria-pressed="${picked.includes(k)}"` : ''}>${label(s, k)}</button>`).join('')}</div>
        <div class="qz-foot">${s.many ? `<button class="btn primary" type="button" data-next>${t(picked.length ? 'qz.next' : 'qz.any')}</button>` : ''}
          ${at ? `<button class="link" type="button" data-back>${t('qz.back')}</button><button class="link" type="button" data-skip>${t('qz.skip')}</button>` : `<button class="link" type="button" data-skip><span lang="pt-BR">Pular</span> / <span lang="en">Skip</span></button>`}</div>
        ${at === 1 ? `<p class="qz-priv">${t('qz.priv')}</p>` : ''}
      </div>`;
    clearTimeout(hush);
    if (s.pose !== 'wave') hush = setTimeout(() => { const f = box.querySelector('.px-me'); if (f) f.dataset.f = 'idle'; }, reduced ? 0 : 900);
    if (focus) box.querySelector('h2').focus({ preventScroll: true });
  }
  // a pergunta some enquanto há uma busca na tela e volta quando a pessoa volta ao começo
  const show = () => root.classList.toggle('quiz', open && TB.lib.state().browsing);
  function start(step = 0, focus = true) {
    open = true; at = step; draw(focus); show();
    if (focus) TB.scrollTo(0, { immediate: true, offset: 0 });
  }
  function end(profile, find) {
    open = false; clearTimeout(hush); show(); box.replaceChildren();
    TB.lib.setProfile(profile); dispatchEvent(new Event('resize'));   // a abertura estava escondida: mede de novo
    TB.scrollTo(0, { immediate: true, offset: 0 });
    if (find) return document.getElementById('q').focus({ preventScroll: true });
    const h = document.getElementById('heroH'); h.tabIndex = -1; h.focus({ preventScroll: true });   // o teclado continua do começo da abertura
    if (profile.level) { document.getElementById('phLive').textContent = t('qz.live'); document.dispatchEvent(new Event('toolbox:open')); }   // comemora
  }
  const next = () => at === STEPS.length - 1 ? end({ ...ans, simple: ans.level === 'ready' }) : (at++, draw(true));

  box.addEventListener('click', e => {
    const b = e.target.closest('button'), s = STEPS[at]; if (!b) return;
    if ('skip' in b.dataset) { const old = TB.lib.profile(); return end(old.level ? old : { skip: 1 }); }
    if ('back' in b.dataset) { at--; return draw(true); }
    if ('next' in b.dataset) return next();
    const k = b.dataset.k;
    if (s.id === 'lang') {
      if (k !== lang) { try { sessionStorage.setItem(GO, '1'); } catch {} return I18N.set(k); }   // recarrega no outro idioma e continua daqui
      I18N.set(k); return next();
    }
    if (s.many) {
      const has = (ans.topics || []).includes(k), l = has ? ans.topics.filter(x => x !== k) : [...(ans.topics || []), k].slice(-s.many);   // a quarta escolha tira a mais antiga
      ans.topics = l; s.of.forEach(x => box.querySelector(`[data-k="${x}"]`).setAttribute('aria-pressed', l.includes(x)));
      box.querySelector('[data-next]').textContent = t(l.length ? 'qz.next' : 'qz.any'); return;
    }
    ans[s.id] = k;
    if (k === 'now') return end({ goal: 'now' }, true);
    next();
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-quiz]')) { ans = { ...TB.lib.profile() }; start(1); } });
  document.addEventListener('toolbox:quiz', () => { ans = { ...TB.lib.profile() }; if (!TB.lib.state().browsing) TB.lib.go({}); start(1); });
  document.addEventListener('toolbox:where', () => { if (open) show(); });

  let again = false; try { again = sessionStorage.getItem(GO) === '1'; sessionStorage.removeItem(GO); } catch {}
  // link com ?l=: o idioma já foi escolhido, começa na segunda pergunta
  let first = false; try { first = !localStorage.getItem('toolbox.profile'); } catch {}
  if (first) { const home = TB.lib.state().browsing; if (home || again) start(again || /[?&]l=(pt|en)\b/.test(location.search) ? 1 : 0, false); else root.classList.remove('quiz'); }
  else root.classList.remove('quiz');
})();

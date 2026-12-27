// toolbox — "Algo errado aqui?": a pessoa toca num motivo pronto e o aviso chega ao GoatCounter como evento.
// Sem texto livre, conta ou e-mail: vai só o motivo e o nome da ferramenta (ou "o site"). Nada do que foi digitado na busca.
// Usa fetch, e não goatcounter.count (sendBeacon), para saber se o envio saiu: um bloqueador de anúncios pode barrar.
(() => {
  if (!window.I18N || !window.TB) return;
  const { t } = I18N, { esc } = TB;
  const TOOL = ['link', 'fake', 'info', 'bad'], SITE = ['broken', 'search', 'text', 'phone'];
  const sent = new Set();   // o que já foi avisado nesta visita
  async function send(why, id, name) {
    const g = window.goatcounter;
    if (!g?.url || g.filter?.()) return false;
    const u = g.url({ path: `problema-${why}/${id}`, title: `Problema (${why}): ${name}`, referrer: location.origin, event: true });
    if (!u) return false;
    try { await fetch(u, { mode: 'no-cors', keepalive: true, credentials: 'omit', signal: AbortSignal.timeout?.(8000) }); return true; } catch { return false; }
  }
  const reasons = site => (site ? SITE : TOOL).map(k => [k, t('rep.' + k)]);
  // devolve 'ok' ou 'fail'
  async function report(why, id, name) {
    if (!sent.has(id + why)) { if (!await send(why, id, name)) return 'fail'; sent.add(id + why); }
    return 'ok';
  }
  const html = (id, name) => `<details class="rep" data-rep="${esc(id)}" data-name="${esc(name)}"><summary>${t('rep.q')}</summary>
    <div class="rep-in"><p>${t('rep.what', { x: esc(name) })}</p><div class="rep-opts">${reasons().map(([k, l]) => `<button type="button" class="btn" data-why-bad="${k}">${esc(l)}</button>`).join('')}</div><p class="rep-say" role="status"></p></div></details>`;
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-why-bad]'); if (!b) return;
    const box = b.closest('.rep'), all = [...box.querySelectorAll('button')], say = box.querySelector('.rep-say');
    if (all.some(x => x.getAttribute('aria-disabled'))) return;
    all.forEach(x => x.setAttribute('aria-disabled', 'true')); say.textContent = t('rep.wait');
    const r = await report(b.dataset.whyBad, box.dataset.rep, box.dataset.name);
    say.textContent = t('rep.' + (r === 'ok' ? 'ok' : 'fail'));
    if (r === 'ok') b.classList.add('on'); else all.forEach(x => x.removeAttribute('aria-disabled'));   // não saiu: dá para tentar de novo
  });
  TB.report = { html, reasons, send: report };
})();

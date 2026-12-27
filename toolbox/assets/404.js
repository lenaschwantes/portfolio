// página não encontrada: a busca leva para a biblioteca e o caminho do mapa é desenhado até ela
(() => {
  const form = document.getElementById('lostForm'), q = document.getElementById('lostQ'), main = document.querySelector('.lost');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const p = new URLSearchParams(); if (q.value.trim()) p.set('q', q.value.trim());
    if (I18N.lang !== 'en') p.set('l', I18N.lang);
    location.href = '/toolbox/' + (p.toString() ? '?' + p : '');
  });
  // quadradinhos do tamanho do pixel da Helena: saem do mapa, descem e chegam ao X ao lado da busca
  const path = main.querySelector('.lost-path path'), me = main.querySelector('.lost-sprite'), row = main.querySelector('.lost-row');
  function draw() {
    const m = main.getBoundingClientRect(), s = me.getBoundingClientRect(), r = row.getBoundingClientRect(), u = Math.max(4, Math.round(s.width / 64));
    const x0 = s.left - m.left + s.width * .66, y0 = s.top - m.top + s.height * .66, x1 = r.left - m.left - u * 5, y1 = r.top - m.top + r.height / 2;
    if (x1 - x0 < u * 8) return path.setAttribute('d', '');
    const sq = (x, y) => `M${Math.round(x / u) * u} ${Math.round(y / u) * u}h${u}v${u}h${-u}z`;
    const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / (u * 2.4)); let d = '';
    for (let i = 1; i < n - 1; i++) { const k = i / n; d += sq(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI * 2) * u * 5); }
    for (const [a, b] of [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]) d += sq(x1 + a * u, y1 + b * u);
    path.setAttribute('d', d);
  }
  draw(); addEventListener('resize', draw); document.fonts?.ready.then(draw);
})();

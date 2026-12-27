// toolbox — entende a frase digitada e acha a tarefa (tasks.js). Sem IA: palavras, pesos e alguns casos especiais.
// Depois de editar: node scripts/test_tasks.js
(() => {
  const T = window.TASKS, norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  // pedidos na própria frase: "no celular", "sem conta"… [posição do atributo, como a pessoa escreve]
  const ASKS = [
    [0, /\b(no|pelo|do|on (?:my|a|the)?|for) ?(celular|iphone|android|telefone|phone|mobile)\b(?! (para|pra|pro|to|e|and)\b)/],
    [1, /sem (precisar )?(instalar|baixar)( nada)?|\bonline\b|no navegador|without (installing|downloading)|no install|in the browser/],
    [2, /sem (criar )?(conta|cadastro|login)|without (an? )?(account|signing up|login)|no (account|signup|sign up|login)/],
    [3, /em portugues|in portuguese/],
    [4, /\b(bem |mais )?(facil|simples)( de usar)?\b|\b(easy|easier|simple)\b/],
  ];
  // palavras que não dizem o assunto (peso quase zero) e verbos que servem para várias tarefas (peso baixo)
  const STOP = new Set(('a o as os e ou de do da dos das no na nos nas em um uma uns umas para pra pro pros por com sem que se me meu meus minha minhas eu ele isso esse essa este esta esses algum alguma algo ' +
    'ao aos nao que essa esta ta aqui fui seu sua what which who not my from quero queria preciso precisava gostaria como posso consigo tem ter jeito forma ajuda ajudar alternativa alternativas vai site programa app aplicativo ferramenta gratis gratuito gratuita graca melhor bom boa muito mais demais la aqui ' +
    'alternative alternatives the an of to for my your i im it is are this that these and or in on at from with without how can could want need would like some any free best good tool app program website please me do does so too be').split(' '));
  const VERB = new Set(('criar fazer faco montar editar edito tirar remover diminuir reduzir usar ver passar resolver guardar organizar gravar aumentar separar achar encontrar procurar descobrir saber abrir mandar enviar colocar ' +
    'acessar abre transferir traduzir baixar testar gerenciar check manage test access fix aprender deixar escrever escolher ler ouvir jogar buscar instalar controlar ' +
    'make create build edit remove take cut find search get use see open send put learn write choose read listen play know organize keep turn record').split(' '));
  // palavras que ajudam a escolher, mas não dizem o assunto: sozinhas não bastam, e não achar uma delas não atrapalha
  const WEAK = new Set('pc computador computer celular phone notebook arquivo arquivos file files gerenciador manager rastreador tracker casa cima digital online youtube instagram linux windows'.split(' '));
  // pedidos que a lista não cobre, mesmo com palavras em comum: melhor a biblioteca do que uma resposta errada
  const NOT = /\b(baixar|baixo|download|downloader|downloading)\b.*\b(video|videos|youtube|musica|musicas|filme|filmes|serie|series|music|song|songs|movie|movies|instagram|tiktok|spotify)\b|\bimposto\b/;
  const terms = s => norm(s).split(/[^a-z0-9]+/).filter(x => x.length > 1 || /\d/.test(x));
  const K = T.map(t => t.k.map((k, i) => { const list = k.split(' '); terms(t.t[i]).forEach(w => { if (!STOP.has(w) && !list.includes(w)) list.push(w); }); return list; }));
  const near = (x, y) => x === y || (x.length > 4 && y.length > 4 && (y.startsWith(x.slice(0, Math.max(5, x.length - 2))) || (x.startsWith(y) && x.length - y.length < 3))) || (x.length > 3 && x === y + 's') || (y.length > 3 && y === x + 's');
  const names = new Map();   // nome da ferramenta → [tarefa, opção]: quem digita "Audacity" cai na ficha dela
  // o mesmo nome em várias tarefas: vale a tarefa em que ele é a primeira indicação
  for (const first of [true, false]) T.forEach(t => t.o.forEach((o, i) => { const n = norm(o[0]); if (first === !i && !names.has(n)) names.set(n, [t, o]); }));

  function understand(text) {
    const full = ' ' + norm(text).replace(/\s+/g, ' ') + ' ', asks = [];
    let s = full;
    for (const [i, re] of ASKS) if (re.test(s)) { asks.push(i); s = s.replace(re, ' '); }
    const exact = names.get(full.trim());
    if (exact) return { task: exact[0], option: exact[1], maybe: [], asks: [], rest: s.trim() };
    const words = [...new Set(terms(s))], about = words.filter(w => !STOP.has(w) && !VERB.has(w)), doing = words.filter(w => VERB.has(w));
    const main = about.length ? about : words.filter(w => /^(web)?sites?$/.test(w));   // "criar um site": aqui o site é o assunto
    if (NOT.test(full)) return { task: null, maybe: [], asks, rest: s.trim() };
    // quanto cada palavra pesa: as que aparecem em poucas tarefas dizem mais sobre o assunto
    const where = w => K.map(ks => { let best = 0; for (const l of ks) { const i = l.findIndex(y => near(w, y)); if (i >= 0) best = Math.max(best, 1 + .8 * (1 - Math.min(i, 9) / 10)); } return best; });
    const strong = main.filter(w => !WEAK.has(w)), key = strong.length ? strong : main.length > 1 ? main : [], need = key.length;   // só palavras fracas: valem quando há duas ou mais
    const score = T.map(() => 0), seen = T.map(() => 0);
    for (const w of main) { const p = where(w), df = p.filter(Boolean).length; if (df) p.forEach((v, i) => { if (v) { score[i] += v * (1 + 1 / df); if (key.includes(w)) seen[i]++; } }); }
    for (const w of doing) where(w).forEach((v, i) => { if (v) score[i] += v * .45; });
    // só responde quando a tarefa explica todas as palavras de assunto; "papel de parede" não pode virar "digitalizar papéis"
    const top = T.map((t, i) => i).filter(i => seen[i]).sort((x, y) => (seen[y] >= need) - (seen[x] >= need) || score[y] - score[x]);
    const ok = need && top.length && seen[top[0]] >= need;
    return { task: ok ? T[top[0]] : null, maybe: top.slice(ok ? 1 : 0, 4).map(i => T[i]), asks, rest: s.trim() };
  }
  window.ASK = { understand, norm };
})();

// toolbox — link que já abre em resultados (?q=, ?cat=, ?open=…): começa a baixar a base inteira junto com a página.
// Na home não: lá os cartões vêm do home.json (leve) e a base chega depois, em segundo plano.
if (/[?&](q|type|cat|sec|sub|sort|pick|fav|list|why|only|cost|lang|lic|st|status|open|tool|repo)=/.test(location.search))
  document.querySelectorAll('link[rel="x-data"]').forEach(l => { l.as = 'fetch'; l.crossOrigin = 'anonymous'; l.rel = 'preload'; });
// primeira visita, na home: a Helena pergunta antes (quiz.js). A classe entra já aqui para a abertura comum não piscar.
else try { if (document.querySelector('link[href*="library.css"]') && !localStorage.getItem('toolbox.profile') && /\/(index\.html)?$/.test(location.pathname)) { document.documentElement.classList.add('quiz'); addEventListener('load', () => document.querySelector('#quiz > *') || document.documentElement.classList.remove('quiz')); } } catch {}   // quiz.js não carregou: mostra a abertura comum

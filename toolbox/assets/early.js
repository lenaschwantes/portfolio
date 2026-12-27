// toolbox — link que já abre em resultados (?q=, ?cat=, ?open=…): começa a baixar a base inteira junto com a página.
// Na home não: lá os cartões vêm do home.json (leve) e a base chega depois, em segundo plano.
if (/[?&](q|type|cat|sec|sub|sort|pick|fav|list|lang|lic|st|status|open|tool|repo)=/.test(location.search))
  document.querySelectorAll('link[rel="x-data"]').forEach(l => { l.as = 'fetch'; l.crossOrigin = 'anonymous'; l.rel = 'preload'; });

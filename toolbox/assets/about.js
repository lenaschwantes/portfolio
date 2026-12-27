// Sobre: data da última atualização dos dados, por extenso no idioma escolhido
(() => {
  const d = typeof TOOLS_META === 'object' && TOOLS_META.generated, el = document.getElementById('updated');
  if (!d) return;
  el.dateTime = d;
  el.textContent = new Date(d + 'T12:00:00').toLocaleDateString(I18N.lang === 'pt' ? 'pt-BR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  el.parentNode.hidden = false;
})();

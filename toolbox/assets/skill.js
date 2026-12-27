// página da skill: botão de copiar o comando de instalação
document.querySelectorAll('[data-cmd]').forEach(b => b.addEventListener('click', () => TB.copy(b.dataset.cmd, I18N.t('toast.copied'))));

// abas macOS/Linux | Windows: mostram o bloco de comandos do sistema escolhido
const osTabs = [...document.querySelectorAll('.os-tab')];
const showOS = os => {
  osTabs.forEach(t => { const on = t.dataset.os === os; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
  document.querySelectorAll('.cmd[data-os]').forEach(c => { c.hidden = c.dataset.os !== os; });
};
osTabs.forEach((t, i) => {
  t.addEventListener('click', () => showOS(t.dataset.os));
  t.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const n = osTabs[(i + 1) % osTabs.length]; showOS(n.dataset.os); n.focus();
  });
});
// quem está no Windows já vê a aba do Windows
if (osTabs.length && /Win/i.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent)) showOS('win');

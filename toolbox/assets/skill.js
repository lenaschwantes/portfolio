// página da skill: botão de copiar o comando de instalação
document.querySelectorAll('[data-cmd]').forEach(b => b.addEventListener('click', () => TB.copy(b.dataset.cmd, I18N.t('toast.copied'))));

// abas macOS/Linux | Windows: mostram o bloco de comandos do sistema escolhido
const osTabs = [...document.querySelectorAll('.os-tab')];
const showOS = os => {
  osTabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.os === os)));
  document.querySelectorAll('.cmd[data-os]').forEach(c => { c.hidden = c.dataset.os !== os; });
};
osTabs.forEach(t => t.addEventListener('click', () => showOS(t.dataset.os)));
// quem está no Windows já vê a aba do Windows
if (osTabs.length && /Win/i.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent)) showOS('win');

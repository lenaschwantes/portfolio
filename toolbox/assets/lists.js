// toolbox — página de listas e agregadores externos
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '#';

  const LISTS = {
    gh: [
      { name: 'sindresorhus/awesome', desc: 'The list of lists — the root of most awesome-* collections', url: 'https://github.com/sindresorhus/awesome', descPt: 'A lista das listas — a raiz de quase todas as coleções awesome-*' },
      { name: 'awesome-selfhosted', desc: 'Self-hosted alternatives to SaaS products', url: 'https://github.com/awesome-selfhosted/awesome-selfhosted', descPt: 'Alternativas self-hosted a produtos SaaS' },
      { name: 'ripienaar/free-for-dev', desc: 'Services with free tiers for developers', url: 'https://github.com/ripienaar/free-for-dev', descPt: 'Serviços com plano grátis para devs' },
      { name: 'public-apis/public-apis', desc: 'A collective list of free APIs', url: 'https://github.com/public-apis/public-apis', descPt: 'Lista coletiva de APIs gratuitas' },
      { name: 'awesome-sysadmin', desc: 'Sysadmin tools and resources', url: 'https://github.com/awesome-foss/awesome-sysadmin', descPt: 'Ferramentas e recursos de sysadmin' },
      { name: 'pluja/awesome-privacy', desc: 'Privacy-focused alternatives to popular services', url: 'https://github.com/pluja/awesome-privacy', descPt: 'Alternativas focadas em privacidade' },
      { name: 'offa/android-foss', desc: 'Free and open source Android apps', url: 'https://github.com/offa/android-foss', descPt: 'Apps Android gratuitos e open source' },
      { name: 'serhii-londar/open-source-mac-os-apps', desc: 'Open source apps for macOS', url: 'https://github.com/serhii-londar/open-source-mac-os-apps', descPt: 'Apps open source para macOS' },
      { name: '0PandaDEV/awesome-windows', desc: 'Curated list of Windows apps and tools', url: 'https://github.com/0PandaDEV/awesome-windows', descPt: 'Apps e ferramentas para Windows' },
      { name: 'luong-komorebi/Awesome-Linux-Software', desc: 'Linux apps and tools (archived in 2026)', url: 'https://github.com/luong-komorebi/Awesome-Linux-Software', descPt: 'Apps e ferramentas para Linux (arquivada em 2026)' },
      { name: 'toolleeo/awesome-cli-apps-in-a-csv', desc: 'Command line apps worth using', url: 'https://github.com/toolleeo/awesome-cli-apps-in-a-csv', descPt: 'Apps de terminal que valem a pena' },
      { name: 'rothgar/awesome-tuis', desc: 'Terminal user interface apps', url: 'https://github.com/rothgar/awesome-tuis', descPt: 'Apps com interface no terminal (TUI)' },
      { name: 'veggiemonk/awesome-docker', desc: 'Docker resources and tools', url: 'https://github.com/veggiemonk/awesome-docker', descPt: 'Recursos e ferramentas Docker' },
      { name: 'ramitsurana/awesome-kubernetes', desc: 'Kubernetes ecosystem', url: 'https://github.com/ramitsurana/awesome-kubernetes', descPt: 'Ecossistema Kubernetes' },
      { name: 'vinta/awesome-python', desc: 'Python libraries and frameworks', url: 'https://github.com/vinta/awesome-python', descPt: 'Bibliotecas e frameworks Python' },
      { name: 'sorrycc/awesome-javascript', desc: 'JavaScript libraries and tools', url: 'https://github.com/sorrycc/awesome-javascript', descPt: 'Bibliotecas e ferramentas JavaScript' },
      { name: 'igorbarinov/awesome-data-engineering', desc: 'Data engineering tools and resources', url: 'https://github.com/igorbarinov/awesome-data-engineering', descPt: 'Ferramentas de engenharia de dados' },
      { name: 'Hannibal046/Awesome-LLM', desc: 'Large language models — papers, tools, demos', url: 'https://github.com/Hannibal046/Awesome-LLM', descPt: 'LLMs — papers, ferramentas, demos' },
      { name: 'e2b-dev/awesome-ai-agents', desc: 'AI agents and frameworks', url: 'https://github.com/e2b-dev/awesome-ai-agents', descPt: 'Agentes e frameworks de IA' },
      { name: 'steven2358/awesome-generative-ai', desc: 'Generative AI tools and resources', url: 'https://github.com/steven2358/awesome-generative-ai', descPt: 'IA generativa — ferramentas e recursos' },
      { name: 'bradtraversy/design-resources-for-developers', desc: 'Design resources for devs', url: 'https://github.com/bradtraversy/design-resources-for-developers', descPt: 'Recursos de design para devs' },
      { name: 'goabstract/Awesome-Design-Tools', desc: 'Design tools collection', url: 'https://github.com/goabstract/Awesome-Design-Tools', descPt: 'Coleção de ferramentas de design' },
      { name: 'trimstray/the-book-of-secret-knowledge', desc: 'Utilities, cheatsheets and one-liners', url: 'https://github.com/trimstray/the-book-of-secret-knowledge', descPt: 'Utilitários, cheatsheets e one-liners' },
      { name: 'sbilly/awesome-security', desc: 'Security tools and resources', url: 'https://github.com/sbilly/awesome-security', descPt: 'Ferramentas e recursos de segurança' },
      { name: 'EbookFoundation/free-programming-books', desc: 'Free programming books in many languages', url: 'https://github.com/EbookFoundation/free-programming-books', descPt: 'Livros de programação grátis em vários idiomas' },
      { name: 'jnv/lists', desc: 'The list of awesome lists of awesome lists', url: 'https://github.com/jnv/lists', descPt: 'A lista de listas de listas awesome' },
    ],
    dirs: [
      { name: 'selfh.st/apps', desc: 'Self-hosted apps with metadata and filters', url: 'https://selfh.st/apps/', descPt: 'Apps self-hosted com metadados e filtros' },
      { name: 'Privacy Guides', desc: 'Privacy-focused recommendations, open source repo', url: 'https://www.privacyguides.org/', descPt: 'Recomendações de privacidade, repo aberto' },
      { name: 'PRISM Break', desc: 'Alternatives to surveillance services', url: 'https://prism-break.org/', descPt: 'Alternativas a serviços de vigilância' },
      { name: 'European Alternatives', desc: 'European alternatives to US services', url: 'https://european-alternatives.eu/', descPt: 'Alternativas europeias a serviços dos EUA' },
      { name: 'F-Droid', desc: 'Catalogue of FOSS Android apps', url: 'https://f-droid.org/', descPt: 'Catálogo de apps Android FOSS' },
      { name: 'Flathub', desc: 'Linux app store with public API', url: 'https://flathub.org/', descPt: 'Loja de apps Linux com API pública' },
      { name: 'Homebrew Formulae', desc: 'macOS package catalogue with JSON API', url: 'https://formulae.brew.sh/', descPt: 'Catálogo de pacotes macOS com API JSON' },
      { name: 'winget-pkgs', desc: 'Windows Package Manager catalogue', url: 'https://github.com/microsoft/winget-pkgs', descPt: 'Catálogo do Windows Package Manager' },
      { name: 'OpenAlternative', desc: 'Open source alternatives to popular software', url: 'https://openalternative.co/', descPt: 'Alternativas open source a software popular' },
      { name: 'LibHunt', desc: 'Open source projects by language and topic', url: 'https://www.libhunt.com/', descPt: 'Projetos open source por linguagem e tema' },
      { name: 'Opensource.builders', desc: 'Find open source alternatives to popular SaaS', url: 'https://opensource.builders/', descPt: 'Encontre alternativas open source a SaaS populares' },
      { name: 'free-for.dev', desc: 'Web version of ripienaar/free-for-dev', url: 'https://free-for.dev/', descPt: 'Versão web do ripienaar/free-for-dev' },
      { name: 'OSSInsight', desc: 'GitHub analytics and trending repos', url: 'https://ossinsight.io/', descPt: 'Analytics e repos trending do GitHub' },
      { name: 'Open Hub', desc: 'Open source project analytics and discovery', url: 'https://openhub.net/', descPt: 'Analytics e descoberta de projetos open source' },
      { name: 'Open Source Design', desc: 'Open source design tools and resources', url: 'https://opensourcedesign.net/', descPt: 'Ferramentas de design open source' },
    ],
    niche: [
      { name: 'freeCodeCamp', desc: 'Free coding courses and certifications', url: 'https://www.freecodecamp.org/', descPt: 'Cursos e certificações de programação grátis' },
      { name: 'Free Software Directory', desc: 'FSF-maintained catalogue of free software', url: 'https://directory.fsf.org/', descPt: 'Catálogo de software livre mantido pela FSF' },
      { name: 'Hugging Face Spaces', desc: 'AI demos and tools with open models', url: 'https://huggingface.co/spaces', descPt: 'Demos e ferramentas de IA com modelos abertos' },
      { name: 'itch.io', desc: 'Indie games, game dev tools and assets', url: 'https://itch.io/', descPt: 'Jogos indie, ferramentas e assets de game dev' },
      { name: 'Godot Asset Library', desc: 'Assets and plugins for Godot Engine', url: 'https://godotengine.org/asset-library/asset', descPt: 'Assets e plugins para Godot Engine' },
      { name: 'FossHub', desc: 'Download host for open source software', url: 'https://www.fosshub.com/', descPt: 'Host de downloads para software open source' },
      { name: 'SourceForge', desc: 'One of the oldest open source software hosts', url: 'https://sourceforge.net/', descPt: 'Um dos hosts mais antigos de software open source' },
      { name: 'GitLab Explore', desc: 'Public projects on GitLab', url: 'https://gitlab.com/explore', descPt: 'Projetos públicos no GitLab' },
      { name: 'Codeberg Explore', desc: 'Public projects on Codeberg (non-profit Git hosting)', url: 'https://codeberg.org/explore/repos', descPt: 'Projetos públicos no Codeberg (Git hosting sem fins lucrativos)' },
    ],
    ai: [
      { name: "There's An AI For That", desc: 'Large directory of AI tools by task', url: 'https://theresanaiforthat.com/', descPt: 'Grande diretório de ferramentas de IA por tarefa' },
      { name: 'Futurepedia', desc: 'AI tools directory with daily updates', url: 'https://www.futurepedia.io/', descPt: 'Diretório de ferramentas de IA com atualizações diárias' },
      { name: 'Toolify.ai', desc: 'AI tools ranked by traffic and usage', url: 'https://www.toolify.ai/', descPt: 'Ferramentas de IA ranqueadas por tráfego e uso' },
      { name: 'AI Tools Directory', desc: 'Categorized AI tools directory', url: 'https://aitoolsdirectory.com/', descPt: 'Diretório de ferramentas de IA por categoria' },
      { name: 'Ben\'s Bites', desc: 'AI newsletter and tools directory', url: 'https://bensbites.com/', descPt: 'Newsletter e diretório de ferramentas de IA' },
    ],
    ref: [
      { name: 'AlternativeTo', desc: 'Crowdsourced software recommendations', url: 'https://alternativeto.net/', descPt: 'Recomendações de software por crowdsourcing' },
      { name: 'Product Hunt', desc: 'New product launches — has API with limits', url: 'https://www.producthunt.com/', descPt: 'Lançamentos de produtos novos — tem API com limites' },
      { name: 'StackShare', desc: 'Tech stack comparisons and decisions', url: 'https://stackshare.io/', descPt: 'Comparações e decisões de tech stack' },
      { name: 'Slant', desc: '"What is the best X?" — community-driven', url: 'https://www.slant.co/', descPt: '"Qual é o melhor X?" — comunidade' },
      { name: 'SaaSHub', desc: 'Software alternatives and reviews', url: 'https://www.saashub.com/', descPt: 'Alternativas de software e reviews' },
      { name: 'DevHunt', desc: 'Developer tool launches, Product Hunt style', url: 'https://devhunt.org/', descPt: 'Lançamentos de ferramentas dev, estilo Product Hunt' },
      { name: 'Uneed', desc: 'Launch and discover new tools', url: 'https://www.uneed.best/', descPt: 'Lance e descubra ferramentas novas' },
      { name: 'Reddit r/selfhosted', desc: 'Self-hosting community with wiki and recommendations', url: 'https://www.reddit.com/r/selfhosted/', descPt: 'Comunidade de self-hosting com wiki e recomendações' },
      { name: 'Reddit r/opensource', desc: 'Open source community and discussions', url: 'https://www.reddit.com/r/opensource/', descPt: 'Comunidade e discussões sobre open source' },
      { name: 'Hacker News', desc: 'Tech news and project launches', url: 'https://news.ycombinator.com/', descPt: 'Notícias de tech e lançamentos de projetos' },
      { name: 'lobste.rs', desc: 'Computing-focused link aggregator', url: 'https://lobste.rs/', descPt: 'Agregador de links focado em computação' },
    ],
  };

  const lang = () => window.I18N ? I18N.lang : (new URLSearchParams(location.search).get('l') || 'en');

  // quantos cards de cada seção ganham destaque (os de começar por); o resto fica neutro
  const REC = { gh: 5, dirs: 4, niche: 3, ai: 2, ref: 3 };
  function render() {
    const pt = lang() === 'pt';
    Object.entries(LISTS).forEach(([key, items]) => {
      const el = document.getElementById(key + '-lists');
      if (!el) return;
      el.innerHTML = items.map((x, i) => `<a class="list-card${i < (REC[key] || 0) ? ' rec' : ''}" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener noreferrer">
        <span class="lc-icon"><img src="https://icons.duckduckgo.com/ip3/${esc(new URL(x.url).hostname)}.ico" alt="" width="24" height="24" loading="lazy"></span>
        <span class="lc-body"><strong>${esc(x.name)}</strong><span class="lc-desc">${esc(pt && x.descPt ? x.descPt : x.desc)}</span></span>
        <span class="lc-arrow">↗</span>
      </a>`).join('');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
  window.addEventListener('langchange', render);
})();

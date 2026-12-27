// toolbox: página de listas e agregadores externos
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '#';

  const LISTS = {
    gh: [
      { name: 'sindresorhus/awesome', desc: 'The list of lists: where the “awesome” collections start', url: 'https://github.com/sindresorhus/awesome', descPt: 'A lista das listas: ponto de partida das coleções “awesome”' },
      { name: 'awesome-selfhosted', desc: 'Software to run on your own server', url: 'https://github.com/awesome-selfhosted/awesome-selfhosted', descPt: 'Programas para instalar no seu próprio servidor' },
      { name: 'ripienaar/free-for-dev', desc: 'Services with free tiers for developers', url: 'https://github.com/ripienaar/free-for-dev', descPt: 'Serviços com plano grátis para quem programa' },
      { name: 'public-apis/public-apis', desc: 'Free APIs, gathered by the community', url: 'https://github.com/public-apis/public-apis', descPt: 'APIs gratuitas, reunidas pela comunidade' },
      { name: 'awesome-sysadmin', desc: 'Tools for people who run servers', url: 'https://github.com/awesome-foss/awesome-sysadmin', descPt: 'Ferramentas para quem cuida de servidores' },
      { name: 'pluja/awesome-privacy', desc: 'Privacy-focused alternatives to popular services', url: 'https://github.com/pluja/awesome-privacy', descPt: 'Alternativas aos serviços populares, com foco em privacidade' },
      { name: 'offa/android-foss', desc: 'Free and open source Android apps', url: 'https://github.com/offa/android-foss', descPt: 'Apps de Android gratuitos e de código aberto' },
      { name: 'serhii-londar/open-source-mac-os-apps', desc: 'Open source apps for macOS', url: 'https://github.com/serhii-londar/open-source-mac-os-apps', descPt: 'Apps de código aberto para macOS' },
      { name: '0PandaDEV/awesome-windows', desc: 'Curated list of Windows apps and tools', url: 'https://github.com/0PandaDEV/awesome-windows', descPt: 'Apps e ferramentas para Windows' },
      { name: 'luong-komorebi/Awesome-Linux-Software', desc: 'Linux apps and tools (archived in 2026)', url: 'https://github.com/luong-komorebi/Awesome-Linux-Software', descPt: 'Apps e ferramentas para Linux (arquivada em 2026)' },
      { name: 'toolleeo/awesome-cli-apps-in-a-csv', desc: 'Command line apps worth using', url: 'https://github.com/toolleeo/awesome-cli-apps-in-a-csv', descPt: 'Apps de terminal que valem a pena' },
      { name: 'rothgar/awesome-tuis', desc: 'Apps with screens inside the terminal', url: 'https://github.com/rothgar/awesome-tuis', descPt: 'Apps com telas dentro do terminal' },
      { name: 'veggiemonk/awesome-docker', desc: 'Docker resources and tools', url: 'https://github.com/veggiemonk/awesome-docker', descPt: 'Ferramentas e materiais sobre Docker' },
      { name: 'ramitsurana/awesome-kubernetes', desc: 'Kubernetes tools and resources', url: 'https://github.com/ramitsurana/awesome-kubernetes', descPt: 'Ferramentas e materiais sobre Kubernetes' },
      { name: 'vinta/awesome-python', desc: 'Python libraries and frameworks', url: 'https://github.com/vinta/awesome-python', descPt: 'Bibliotecas e frameworks Python' },
      { name: 'sorrycc/awesome-javascript', desc: 'JavaScript libraries and tools', url: 'https://github.com/sorrycc/awesome-javascript', descPt: 'Bibliotecas e ferramentas JavaScript' },
      { name: 'igorbarinov/awesome-data-engineering', desc: 'Data engineering tools and resources', url: 'https://github.com/igorbarinov/awesome-data-engineering', descPt: 'Ferramentas de engenharia de dados' },
      { name: 'Hannibal046/Awesome-LLM', desc: 'Large language models: papers, tools, demos', url: 'https://github.com/Hannibal046/Awesome-LLM', descPt: 'Modelos de linguagem: artigos, ferramentas e demonstrações' },
      { name: 'e2b-dev/awesome-ai-agents', desc: 'AI agents and frameworks', url: 'https://github.com/e2b-dev/awesome-ai-agents', descPt: 'Agentes de IA e ferramentas para criar os seus' },
      { name: 'steven2358/awesome-generative-ai', desc: 'Generative AI tools and resources', url: 'https://github.com/steven2358/awesome-generative-ai', descPt: 'IA generativa: ferramentas e recursos' },
      { name: 'bradtraversy/design-resources-for-developers', desc: 'Design resources for devs', url: 'https://github.com/bradtraversy/design-resources-for-developers', descPt: 'Recursos de design para quem programa' },
      { name: 'goabstract/Awesome-Design-Tools', desc: 'Design tools collection', url: 'https://github.com/goabstract/Awesome-Design-Tools', descPt: 'Coleção de ferramentas de design' },
      { name: 'trimstray/the-book-of-secret-knowledge', desc: 'Utilities, quick guides and ready-made commands', url: 'https://github.com/trimstray/the-book-of-secret-knowledge', descPt: 'Utilitários, guias rápidos e comandos prontos' },
      { name: 'sbilly/awesome-security', desc: 'Security tools and resources', url: 'https://github.com/sbilly/awesome-security', descPt: 'Ferramentas e recursos de segurança' },
      { name: 'EbookFoundation/free-programming-books', desc: 'Free programming books in many languages', url: 'https://github.com/EbookFoundation/free-programming-books', descPt: 'Livros de programação grátis em vários idiomas' },
      { name: 'jnv/lists', desc: 'The list of awesome lists of awesome lists', url: 'https://github.com/jnv/lists', descPt: 'Uma lista de listas de listas “awesome”' },
    ],
    dirs: [
      { name: 'selfh.st/apps', desc: 'Software for your own server, with filters', url: 'https://selfh.st/apps/', descPt: 'Programas para o seu servidor, com filtros' },
      { name: 'Privacy Guides', desc: 'Privacy-focused recommendations, open source repo', url: 'https://www.privacyguides.org/', descPt: 'Recomendações de privacidade, com código aberto' },
      { name: 'PRISM Break', desc: 'Alternatives to services that track you', url: 'https://prism-break.org/', descPt: 'Alternativas a serviços que vigiam quem usa' },
      { name: 'European Alternatives', desc: 'European alternatives to US services', url: 'https://european-alternatives.eu/', descPt: 'Alternativas europeias a serviços dos EUA' },
      { name: 'F-Droid', desc: 'A store with only open-source Android apps', url: 'https://f-droid.org/', descPt: 'Loja só com apps de Android de código aberto' },
      { name: 'Flathub', desc: 'An app store for Linux', url: 'https://flathub.org/', descPt: 'Loja de apps para Linux' },
      { name: 'Homebrew Formulae', desc: 'Software to install with Homebrew, on macOS and Linux', url: 'https://formulae.brew.sh/', descPt: 'Programas para instalar pelo Homebrew, no macOS e no Linux' },
      { name: 'winget-pkgs', desc: 'Software to install with winget, on Windows', url: 'https://github.com/microsoft/winget-pkgs', descPt: 'Programas para instalar pelo winget, no Windows' },
      { name: 'OpenAlternative', desc: 'Open source alternatives to popular software', url: 'https://openalternative.co/', descPt: 'Alternativas de código aberto a programas populares' },
      { name: 'LibHunt', desc: 'Open source projects by language and topic', url: 'https://www.libhunt.com/', descPt: 'Projetos de código aberto por linguagem e tema' },
      { name: 'Opensource.builders', desc: 'Find open source alternatives to popular SaaS', url: 'https://opensource.builders/', descPt: 'Alternativas de código aberto a serviços online populares' },
      { name: 'free-for.dev', desc: 'Web version of ripienaar/free-for-dev', url: 'https://free-for.dev/', descPt: 'A lista free-for-dev em formato de site' },
      { name: 'OSSInsight', desc: 'GitHub numbers and trending projects', url: 'https://ossinsight.io/', descPt: 'Números do GitHub e projetos em alta' },
      { name: 'Open Hub', desc: 'Numbers about open source projects', url: 'https://openhub.net/', descPt: 'Números sobre projetos de código aberto' },
      { name: 'Open Source Design', desc: 'Open source design tools and resources', url: 'https://opensourcedesign.net/', descPt: 'Ferramentas de design de código aberto' },
    ],
    niche: [
      { name: 'freeCodeCamp', desc: 'Free coding courses and certifications', url: 'https://www.freecodecamp.org/', descPt: 'Cursos e certificações de programação grátis' },
      { name: 'Free Software Directory', desc: 'FSF-maintained catalogue of free software', url: 'https://directory.fsf.org/', descPt: 'Catálogo de software livre mantido pela FSF' },
      { name: 'Hugging Face Spaces', desc: 'AI demos and tools with open models', url: 'https://huggingface.co/spaces', descPt: 'Demonstrações e ferramentas de IA para testar no navegador' },
      { name: 'itch.io', desc: 'Indie games, game dev tools and assets', url: 'https://itch.io/', descPt: 'Jogos independentes, ferramentas e artes para criar jogos' },
      { name: 'Godot Asset Library', desc: 'Assets and plugins for Godot Engine', url: 'https://godotengine.org/asset-library/asset', descPt: 'Extensões e recursos para a Godot' },
      { name: 'FossHub', desc: 'Download host for open source software', url: 'https://www.fosshub.com/', descPt: 'Site para baixar programas de código aberto' },
      { name: 'SourceForge', desc: 'One of the oldest open source software hosts', url: 'https://sourceforge.net/', descPt: 'Um dos sites mais antigos de programas de código aberto' },
      { name: 'GitLab Explore', desc: 'Public projects on GitLab', url: 'https://gitlab.com/explore', descPt: 'Projetos públicos no GitLab' },
      { name: 'Codeberg Explore', desc: 'Public projects on Codeberg (non-profit Git hosting)', url: 'https://codeberg.org/explore/repos', descPt: 'Projetos públicos no Codeberg, que não tem fins lucrativos' },
    ],
    ai: [
      { name: "There's An AI For That", desc: 'AI tools sorted by task', url: 'https://theresanaiforthat.com/', descPt: 'Ferramentas de IA separadas por tarefa' },
      { name: 'Futurepedia', desc: 'AI tools by category, with new ones', url: 'https://www.futurepedia.io/', descPt: 'Ferramentas de IA por categoria, com novidades' },
      { name: 'Toolify.ai', desc: 'AI tools ranked by visits', url: 'https://www.toolify.ai/', descPt: 'Ferramentas de IA em ordem de acessos' },
      { name: 'AI Tools Directory', desc: 'AI tools sorted by category', url: 'https://aitoolsdirectory.com/', descPt: 'Ferramentas de IA separadas por categoria' },
      { name: 'Ben\'s Bites', desc: 'AI newsletter and tools directory', url: 'https://bensbites.com/', descPt: 'Boletim por e-mail e ferramentas de IA' },
    ],
    ref: [
      { name: 'AlternativeTo', desc: 'Software alternatives, suggested by users', url: 'https://alternativeto.net/', descPt: 'Alternativas a programas, indicadas por quem usa' },
      { name: 'Product Hunt', desc: 'New product launches', url: 'https://www.producthunt.com/', descPt: 'Lançamentos de produtos novos' },
      { name: 'StackShare', desc: 'The tools companies use, with comparisons', url: 'https://stackshare.io/', descPt: 'As ferramentas que empresas usam, com comparações' },
      { name: 'Slant', desc: '“What is the best…?”, answered by the community', url: 'https://www.slant.co/', descPt: '“Qual é o melhor…?”, respondido pela comunidade' },
      { name: 'SaaSHub', desc: 'Software alternatives and reviews', url: 'https://www.saashub.com/', descPt: 'Alternativas a programas, com avaliações' },
      { name: 'DevHunt', desc: 'Developer tool launches, Product Hunt style', url: 'https://devhunt.org/', descPt: 'Lançamentos de ferramentas para quem programa' },
      { name: 'Uneed', desc: 'Launches of new tools', url: 'https://www.uneed.best/', descPt: 'Lançamentos de ferramentas novas' },
      { name: 'Reddit r/selfhosted', desc: 'Self-hosting community with wiki and recommendations', url: 'https://www.reddit.com/r/selfhosted/', descPt: 'Comunidade de quem tem o próprio servidor' },
      { name: 'Reddit r/opensource', desc: 'Open source community and discussions', url: 'https://www.reddit.com/r/opensource/', descPt: 'Conversas sobre código aberto' },
      { name: 'Hacker News', desc: 'Tech news and project launches', url: 'https://news.ycombinator.com/', descPt: 'Notícias de tecnologia e lançamentos de projetos' },
      { name: 'lobste.rs', desc: 'Links about computing, voted by the community', url: 'https://lobste.rs/', descPt: 'Links sobre computação, votados pela comunidade' },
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

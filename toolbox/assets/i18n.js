// toolbox — textos em inglês (padrão) e português.
// Idioma: ?l=pt no link, depois a escolha salva no navegador, senão inglês.
// No HTML: data-i18n (texto), data-i18n-html (HTML confiável deste arquivo), data-i18n-ph (placeholder), data-i18n-title.
(() => {
  const D = {
    en: {
      'nav.library': 'Library', 'nav.agent': 'AI search', 'nav.lists': 'Lists', 'nav.skill': 'skill', 'nav.skillLong': 'Claude ',
      'nav.skillTitle': 'Claude Code skill that searches this library and live GitHub for what fits your project', 'skill.lede': 'Ask Claude "is there a lib for X?" or "what can I use to build Y?" and it searches this library and live GitHub before answering, instead of suggesting tools from memory.', 'skill.what': 'A skill is a set of instructions that Claude Code — Anthropic\'s coding agent in the terminal — loads on its own when it fits the task.', 'skill.install': 'Install', 'skill.copy': 'Copy', 'skill.needs': 'Needs Python 3. Live GitHub search also needs the <a href="https://cli.github.com" target="_blank" rel="noopener">GitHub CLI</a>, logged in.', 'skill.try': 'Try it', 'skill.tryP': 'Or just ask Claude Code for a tool. The skill kicks in on its own.', 'skill.files': 'Files', 'skill.fSkill': 'instructions Claude reads', 'skill.fScout': 'the search script',
      'nav.saved': ' Saved', 'nav.hint': 'press / to search', 'lang.other': 'PT', 'lang.label': 'Ver em português',
      'hero.eyebrow': "ravena's toolbox · restocked",
      'hero.h1': "ravena's toolbox: free tools and open-source projects", 'swap.like': 'Like', 'swap.but': 'but open source:', 'swap.app': 'Search alternatives to {x}',
      'hero.lede': 'A personal curation of free <span class="kind">tools</span> and <span class="kind r">open-source projects</span>, sorted by what they do, with recommendations I actually use.',
      'hero.sticker': 'hand-picked first',
      'hello.label': 'Helena says hi', 'hello.open': 'Hi! Want a quick tour?', 'hello.next': 'Next', 'hello.done': 'Start exploring',
      'hello.skip': 'Skip', 'hello.close': 'Close', 'hello.skill': 'See the skill', 'hello.step': '{n} of {total}',
      'hello.1': "Hi! Helena here. This is my toolbox: {t} free tools (sites and apps) and {r} open-source projects from GitHub, sorted by what they do.",
      'hello.2': 'Search for what you want to do, like “transcribe audio”, or for a paid app you want to replace: the open-source alternatives show up too.',
      'hello.3': 'The ones in pink I actually use. Save anything with ☆ and take the list with you.',
      'hello.4': 'Use Claude Code? My repo-scout skill searches here before recommending anything.',
      'fig.tools': 'tools', 'fig.repos': 'open-source projects', 'fig.picked': 'by hand', 'fig.cats': 'categories',
      'stamp': 'picked',
      'search.label': 'Search tools and projects', 'search.ph': 'Search an app, task or paid tool — try “transcribe audio” or “pdf”',
      'type.all': 'All', 'type.tools': 'Tools', 'type.repos': 'Projects', 'type.label': 'Show',
      'sort.rec': 'Recommended first', 'sort.name': 'Name, A to Z', 'sort.stars': 'Most popular (projects)', 'sort.recent': 'Recently updated (projects)',
      'f.anyLang': 'Any language', 'f.anyLic': 'Any license', 'f.commercial': 'OK for commercial use',
      'f.anyStatus': 'Active (hides archived)', 'f.alive': 'Still maintained', 'f.active': 'Updated in last 90 days', 'f.archived': 'Include archived',
      'pick.all': 'Picked tools + top projects', 'pick.tools': 'Picked tools only', 'pick.repos': 'Top trending projects only',
      'foot.src': 'Tools from <a href="https://github.com/fmhy/edit" target="_blank" rel="noopener">FMHY</a>, <a href="https://openalternative.co" target="_blank" rel="noopener">OpenAlternative</a> and <a href="https://github.com/awesome-selfhosted/awesome-selfhosted-data" target="_blank" rel="noopener">awesome-selfhosted</a>, tool pages only, plus the tools’ own GitHub repos, found through <a href="https://github.com/chaoticravena/github-trending-site#tools" target="_blank" rel="noopener">14 community collections</a>; media piracy and paywall or captcha bypass are left out. Repos from <a href="https://github.com/bonfy/github-trending" target="_blank" rel="noopener">bonfy/github-trending</a> and the GitHub API. Updated twice a month.',
      'foot.code': 'Source on GitHub', 'foot.count': 'Visits are counted with GoatCounter: no cookies, nothing personal.', 'foot.risk': 'Links go to third-party sites I don\'t run. Check a site before you download or sign in to anything.', 'drawer.head': 'Details<span class="d-esc"> · Esc to close</span>', 'drawer.close': 'Close details', 'foot.who': 'Ravena is my persona · Helena Schwantes, Data Engineer',
      'idx.title': 'Index', 'idx.all': 'Everything',
      'ch.tools': 'tools', 'ch.repos': 'projects', 'blk.tools': 'Tools', 'blk.repos': 'Most trending projects',
      'blk.allTools': 'All {n} tools →', 'blk.allRepos': 'All {n} projects →',
      'hof.eyebrow': 'Hall of fame · since 2023', 'hof.title': 'The repos that refused<br>to leave the trending page.',
      'hof.note': 'Ranked by how many days each one showed up on GitHub Trending. Next.js has been there {n} days, roughly one in every four.',
      'hof.days': 'days',
      'hi.title': 'Highlights', 'hi.lede': 'Six tools to try this week, and what is trending on GitHub.', 'hi.tools': 'Tools of the week', 'hi.repos': 'Trending in the last 2 weeks',
      'card.tool': 'Tool', 'card.repo': 'Repo', 'card.fmhy': 'Community pick', 'card.days': '{n} days on Trending',
      'card.noLic': 'no license', 'card.noDesc': 'No description', 'card.details': 'details →',
      'card.save': 'Save', 'card.unsave': 'Remove from saved', 'card.open': 'Details:', 'card.mine': 'I use this', 'd.mine': 'in my stack', 'card.alt': 'replaces {x}', 'd.alt': 'replaces', 'd.oss': 'open source', 'd.ossYes': 'yes, via {x}',
      'h.active': 'active', 'h.slowing': 'slowing down', 'h.inactive': 'inactive', 'h.archived': 'archived',
      'res.saved': 'Saved', 'res.shared': 'Shared list', 'share.lead': 'Take this list with you', 'share.link': 'Share link', 'share.mail': 'Email', 'share.text': 'Copy as text', 'share.md': 'Download .md', 'share.from': 'Someone shared {n} items with you.', 'share.import': 'Save all to my list', 'share.subject': 'My picks from ravena\'s toolbox', 'share.full': 'Full list:', 'share.more': '…and {n} more', 'toast.linkCopied': 'Link copied', 'toast.imported': '{n} new items saved', 'res.allTools': 'All tools', 'res.allRepos': 'All projects', 'res.all': 'Everything',
      'res.count': '{t} tools · {r} projects', 'res.clear': 'Clear filters', 'res.allSecs': 'All sections', 'res.allSubs': 'All',
      'res.osint': '<b>Use OSINT responsibly.</b> Personal data is protected by law (LGPD, GDPR) even when public. Research with a legitimate purpose, such as vetting a partner, checking a scam or auditing your own exposure, and don\'t collect or publish someone\'s data without a lawful basis.',
      'ans.title': 'I need to…', 'ans.lede': 'What I would open first for each task.', 'ans.need': 'I need to:', 'ans.or': 'Or:', 'ans.label': 'My pick for this task', 'ans.all': 'See all {n} tasks', 'ans.less': 'Show fewer',
      'load.wait': 'Loading tools and projects…', 'load.err': 'Could not load the data. Reload the page.',
      'res.loose': 'Nothing has every word you typed. These are the closest results.',
      'empty.saved': 'Nothing saved yet', 'empty.none': 'Nothing matches',
      'empty.savedP': 'Use ☆ on any tool or project to keep it here. Saved items stay in this browser.',
      'empty.noneP': 'Try fewer words, another category, or switch between tools and projects.',
      'empty.tryAi': 'Try the AI search →',
      'grp.tools': 'Tools · {n}', 'grp.repos': 'Projects · {n}', 'grp.allTools': 'See all {n} tools →', 'grp.allRepos': 'See all {n} projects →',
      'more.some': '{a} of {b} · keep scrolling', 'more.all': 'All {n} shown',
      'd.openGh': 'Open on GitHub ↗', 'd.openSite': 'Open site ↗', 'd.saved': '★ Saved', 'd.save': '☆ Save', 'd.copy': 'Copy link',
      'd.cat': 'category', 'd.sec': 'section', 'd.by': 'picked by', 'd.byMe': 'toolbox', 'd.byFmhy': 'community editors', 'd.notes': 'notes',
      'd.status': 'status', 'd.stars': 'popularity', 'd.trending': 'on Trending', 'd.lang': 'language', 'd.lic': 'license',
      'd.lastCommit': 'last update {x}', 'd.daysSince': 'appeared {n} days on Trending since 2023', 'd.lastOn': 'last on {x}',
      'd.commercial': 'OK for commercial use', 'd.copyleft': 'copyleft (must share changes)', 'd.noLic': 'no license found',
      'd.links': 'Other links', 'd.more': 'More in {x}', 'd.use': 'Get started', 'd.copyCmd': 'Copy',
      'd.clone': 'Developer: clone this project',
      'd.skill': 'For Claude Code users: copy the folder with SKILL.md into ~/.claude/skills/, or follow the README if it ships as a plugin.',
      'd.similar': 'Similar repos',
      'tip.trending': 'A daily list of the most popular projects on GitHub',
      'tip.stars': 'How many people bookmarked this project on GitHub',
      'tip.oss': 'Free software whose code anyone can see and improve',
      'tip.picked': 'Hand-picked by the site author',
      'tip.licFree': 'Free to use, even commercially',
      'tip.licCopy': 'Free to use, but changes must be shared under the same license', 'd.loading': 'Loading…', 'd.noSim': 'No suggestions for this repo yet.', 'd.simErr': 'Could not load suggestions.',
      'toast.saved': 'Saved in this browser', 'toast.removed': 'Removed from saved', 'toast.copied': 'Copied', 'toast.copyFail': 'Could not copy',
      'ago.today': 'today', 'ago.d': '{n}d ago', 'ago.mo': '{n}mo ago', 'ago.y': '{n}y ago',
      'agent.eyebrow': 'AI search · uses your own AI key',
      'agent.title': 'Describe a project, <em>get the repos that fit.</em>',
      'agent.lede': 'The agent searches the 6k repos in the library by meaning, then asks the AI you choose to pick the ones that really fit and explain why. Answers come in the language you write in.',
      'agent.s1': 'Pick a provider and paste your API key. It stays in this browser and goes only to that provider.',
      'agent.s2': 'Describe what you want to build, in a sentence or two.',
      'agent.s3': 'Open a result to see it in the library, with similar repos and how to install it.',
      'agent.provider': 'AI provider', 'agent.key': 'API key', 'agent.keyNote': 'Stays in this browser and goes only to the provider you pick. Use a key with a spending limit.', 'agent.keyForget': 'Forget key', 'agent.keyGone': 'Key removed from this browser', 'agent.keySaved': 'Key saved only in this browser.',
      'agent.model': 'Model (optional)', 'agent.modelNote': 'Leave blank for the default. If the provider retires a model, paste a current model id here.',
      'agent.askLabel': 'What do you want to build?', 'agent.ph': 'e.g. a bot that transcribes WhatsApp voice notes', 'agent.btn': 'Find repos',
      'agent.config': 'Configure the AI (provider + key)', 'agent.advanced': 'Advanced', 'agent.exLabel': 'Try', 'agent.ex1': 'a bot that transcribes WhatsApp voice notes', 'agent.ex2': 'a self-hosted alternative to Notion', 'agent.ex3': 'turn a PDF into a dataset', 'agent.exHead': 'Sample answer — how a result looks', 'agent.exName': 'openai / whisper', 'agent.exDesc': 'Speech-to-text model that transcribes audio in many languages, offline.', 'agent.exReason': 'Fits a transcription bot: run it on your server to turn voice notes into text before sending them to the chat.',
      'agent.loadingModel': 'Loading the search model', 'agent.starting': 'Starting...',
      'st.loading': 'Loading repos...', 'st.newData': 'New data found, clearing cache...', 'st.emb': 'Loading precomputed embeddings...',
      'st.ready': '>> ready', 'st.error': 'ERROR: ', 'st.needKey': 'Add your API key above first.', 'st.finding': 'finding similar repos...',
      'st.asking': 'asking the AI...', 'st.done': '>> done', 'st.wait': 'Still loading, try again in a moment...',
      'st.noResults': 'No matching repos. Try describing the project in other words.', 'st.why': 'WHY', 'st.recent': 'RECENT:', 'st.remove': 'Remove',
      'st.waiting': 'waiting...',
      'lists.title': 'Lists & directories', 'lists.lede': 'Other curated collections worth bookmarking. My toolbox pulls from some of these; the rest are good places to keep looking.',
      'lists.gh': 'GitHub awesome lists', 'lists.ghDesc': 'Community-maintained lists on GitHub — easy to parse, often the best starting point.',
      'lists.dirs': 'Structured directories', 'lists.dirsDesc': 'Sites with metadata, filters and categories — more polished than raw lists.',
      'lists.niche': 'Niche & learning', 'lists.nicheDesc': 'Specialized collections for specific areas.',
      'lists.ai': 'AI directories', 'lists.aiDesc': 'Directories of AI tools — many items are paid, but useful for discovery.',
      'lists.ref': 'Reference only', 'lists.refDesc': 'No open data or API — useful to browse manually.',
    },
    pt: {
      'nav.library': 'Biblioteca', 'nav.agent': 'Busca IA', 'nav.lists': 'Listas', 'nav.skill': 'skill', 'nav.skillLong': 'Claude ',
      'nav.skillTitle': 'Skill do Claude Code que busca nesta biblioteca e no GitHub o que serve para o seu projeto', 'skill.lede': 'Pergunte ao Claude "tem uma lib pra X?" ou "o que eu uso pra construir Y?" e ele busca nesta biblioteca e no GitHub antes de responder, em vez de sugerir ferramenta de memória.', 'skill.what': 'Uma skill é um conjunto de instruções que o Claude Code — o agente de código no terminal da Anthropic — carrega sozinho quando serve à tarefa.', 'skill.install': 'Instalar', 'skill.copy': 'Copiar', 'skill.needs': 'Precisa de Python 3. A busca ao vivo no GitHub também precisa do <a href="https://cli.github.com" target="_blank" rel="noopener">GitHub CLI</a>, logado.', 'skill.try': 'Testar', 'skill.tryP': 'Ou só peça uma ferramenta ao Claude Code. A skill entra sozinha.', 'skill.files': 'Arquivos', 'skill.fSkill': 'instruções que o Claude lê', 'skill.fScout': 'o script de busca',
      'nav.saved': ' Salvos', 'nav.hint': 'aperte / para buscar', 'lang.other': 'EN', 'lang.label': 'View in English',
      'hero.eyebrow': 'a caixa de ferramentas da ravena · reabastecida em',
      'hero.h1': 'ravena\'s toolbox: ferramentas gratuitas e projetos open source', 'swap.like': 'Tipo', 'swap.but': 'só que open source:', 'swap.app': 'Buscar alternativas a {x}',
      'hero.lede': 'Uma curadoria pessoal de <span class="kind">ferramentas</span> gratuitas e <span class="kind r">projetos open source</span>, organizados pelo que fazem, com recomendações que eu realmente uso.',
      'hero.sticker': 'escolhas primeiro',
      'hello.label': 'Helena dá oi', 'hello.open': 'Oi! Quer um tour rápido?', 'hello.next': 'Próximo', 'hello.done': 'Começar a explorar',
      'hello.skip': 'Pular', 'hello.close': 'Fechar', 'hello.skill': 'Ver a skill', 'hello.step': '{n} de {total}',
      'hello.1': 'Oi! Helena aqui. Este é o meu toolbox: {t} ferramentas grátis (sites e apps) e {r} projetos open source do GitHub, organizados pelo que fazem.',
      'hello.2': 'Busque pelo que você quer fazer, tipo “transcrever áudio”, ou pelo nome de um app pago que quer trocar: as alternativas open source aparecem junto.',
      'hello.3': 'O que está em rosa eu uso de verdade. Salve o que gostar com ☆ e leve a lista com você.',
      'hello.4': 'Usa o Claude Code? A minha skill repo-scout busca aqui antes de te recomendar qualquer coisa.',
      'fig.tools': 'ferramentas', 'fig.repos': 'projetos open source', 'fig.picked': 'a dedo', 'fig.cats': 'categorias',
      'stamp': 'escolha',
      'search.label': 'Buscar ferramentas e projetos', 'search.ph': 'Busque um app, tarefa ou programa pago — tente “transcrever áudio” ou “pdf”',
      'type.all': 'Tudo', 'type.tools': 'Ferramentas', 'type.repos': 'Projetos', 'type.label': 'Mostrar',
      'sort.rec': 'Recomendados primeiro', 'sort.name': 'Nome, de A a Z', 'sort.stars': 'Mais populares (projetos)', 'sort.recent': 'Atualizados recentemente (projetos)',
      'f.anyLang': 'Qualquer linguagem', 'f.anyLic': 'Qualquer licença', 'f.commercial': 'Pode usar comercialmente',
      'f.anyStatus': 'Ativos (esconde arquivados)', 'f.alive': 'Ainda mantidos', 'f.active': 'Atualizado nos últimos 90 dias', 'f.archived': 'Incluir arquivados',
      'pick.all': 'Ferramentas escolhidas + projetos em alta', 'pick.tools': 'Só ferramentas escolhidas', 'pick.repos': 'Só os projetos mais em alta',
      'foot.src': 'Ferramentas do <a href="https://github.com/fmhy/edit" target="_blank" rel="noopener">FMHY</a>, do <a href="https://openalternative.co" target="_blank" rel="noopener">OpenAlternative</a> e do <a href="https://github.com/awesome-selfhosted/awesome-selfhosted-data" target="_blank" rel="noopener">awesome-selfhosted</a>, só as páginas de ferramentas, mais os repos das próprias ferramentas no GitHub, achados em <a href="https://github.com/chaoticravena/github-trending-site#tools" target="_blank" rel="noopener">14 coleções da comunidade</a>; pirataria de mídia e contorno de paywall ou captcha ficam de fora. Repos do <a href="https://github.com/bonfy/github-trending" target="_blank" rel="noopener">bonfy/github-trending</a> e da API do GitHub. Atualizado duas vezes por mês.',
      'foot.code': 'Código no GitHub', 'foot.count': 'As visitas são contadas com o GoatCounter: sem cookies e sem dado pessoal.', 'foot.risk': 'Os links levam a sites de terceiros que não são meus. Confira o site antes de baixar algo ou fazer login.', 'drawer.head': 'Detalhes<span class="d-esc"> · Esc para fechar</span>', 'drawer.close': 'Fechar detalhes', 'foot.who': 'Ravena é a minha persona · Helena Schwantes, Data Engineer',
      'idx.title': 'Índice', 'idx.all': 'Tudo',
      'ch.tools': 'ferramentas', 'ch.repos': 'projetos', 'blk.tools': 'Ferramentas', 'blk.repos': 'Projetos mais em alta',
      'blk.allTools': 'Todas as {n} ferramentas →', 'blk.allRepos': 'Todos os {n} projetos →',
      'hof.eyebrow': 'Hall da fama · desde 2023', 'hof.title': 'Os repos que se recusaram<br>a sair do trending.',
      'hof.note': 'Ordenados pelos dias em que cada um apareceu no GitHub Trending. O Next.js esteve lá {n} dias, mais ou menos um em cada quatro.',
      'hof.days': 'dias',
      'hi.title': 'Destaques', 'hi.lede': 'Seis ferramentas para conhecer nesta semana e o que está em alta no GitHub.', 'hi.tools': 'Ferramentas da semana', 'hi.repos': 'Em alta nas últimas 2 semanas',
      'card.tool': 'Ferramenta', 'card.repo': 'Repo', 'card.fmhy': 'Escolha da comunidade', 'card.days': '{n} dias no Trending',
      'card.noLic': 'sem licença', 'card.noDesc': 'Sem descrição', 'card.details': 'detalhes →',
      'card.save': 'Salvar', 'card.unsave': 'Remover dos salvos', 'card.open': 'Detalhes:', 'card.mine': 'eu uso', 'd.mine': 'no meu stack', 'card.alt': 'substitui {x}', 'd.alt': 'substitui', 'd.oss': 'código aberto', 'd.ossYes': 'sim, via {x}',
      'h.active': 'ativo', 'h.slowing': 'desacelerando', 'h.inactive': 'inativo', 'h.archived': 'arquivado',
      'res.saved': 'Salvos', 'res.shared': 'Lista compartilhada', 'share.lead': 'Leve esta lista com você', 'share.link': 'Compartilhar link', 'share.mail': 'E-mail', 'share.text': 'Copiar como texto', 'share.md': 'Baixar .md', 'share.from': 'Alguém compartilhou {n} itens com você.', 'share.import': 'Salvar tudo na minha lista', 'share.subject': 'Minhas escolhas no ravena\'s toolbox', 'share.full': 'Lista completa:', 'share.more': '…e mais {n}', 'toast.linkCopied': 'Link copiado', 'toast.imported': '{n} itens novos salvos', 'res.allTools': 'Todas as ferramentas', 'res.allRepos': 'Todos os projetos', 'res.all': 'Tudo',
      'res.count': '{t} ferramentas · {r} projetos', 'res.clear': 'Limpar filtros', 'res.allSecs': 'Todas as seções', 'res.allSubs': 'Todas',
      'res.osint': '<b>Use OSINT com responsabilidade.</b> Dados pessoais são protegidos por lei (LGPD, GDPR) mesmo quando públicos. Pesquise com uma finalidade legítima, como checar um parceiro, verificar um golpe ou ver a sua própria exposição, e não junte nem publique dados de alguém sem base legal.',
      'ans.title': 'Preciso…', 'ans.lede': 'O que eu abriria primeiro para cada tarefa.', 'ans.need': 'Preciso:', 'ans.or': 'Ou:', 'ans.label': 'Minha escolha para esta tarefa', 'ans.all': 'Ver as {n} tarefas', 'ans.less': 'Mostrar menos',
      'load.wait': 'Carregando ferramentas e projetos…', 'load.err': 'Não consegui carregar os dados. Recarregue a página.',
      'res.loose': 'Nada tem todas as palavras que você digitou. Estes são os resultados mais próximos.',
      'empty.saved': 'Nada salvo ainda', 'empty.none': 'Nada encontrado',
      'empty.savedP': 'Use ☆ em qualquer ferramenta ou projeto para guardar aqui. Os salvos ficam neste navegador.',
      'empty.noneP': 'Tente menos palavras, outra categoria, ou alterne entre ferramentas e projetos.',
      'empty.tryAi': 'Tentar na Busca IA →',
      'grp.tools': 'Ferramentas · {n}', 'grp.repos': 'Projetos · {n}', 'grp.allTools': 'Ver todas as {n} ferramentas →', 'grp.allRepos': 'Ver todos os {n} projetos →',
      'more.some': '{a} de {b} · continue rolando', 'more.all': 'Todos os {n} exibidos',
      'd.openGh': 'Abrir no GitHub ↗', 'd.openSite': 'Abrir o site ↗', 'd.saved': '★ Salvo', 'd.save': '☆ Salvar', 'd.copy': 'Copiar link',
      'd.cat': 'categoria', 'd.sec': 'seção', 'd.by': 'escolhida por', 'd.byMe': 'toolbox', 'd.byFmhy': 'editores da comunidade', 'd.notes': 'notas',
      'd.status': 'status', 'd.stars': 'popularidade', 'd.trending': 'no Trending', 'd.lang': 'linguagem', 'd.lic': 'licença',
      'd.lastCommit': 'última atualização {x}', 'd.daysSince': 'apareceu {n} dias no Trending desde 2023', 'd.lastOn': 'última vez em {x}',
      'd.commercial': 'pode usar comercialmente', 'd.copyleft': 'copyleft (mudanças devem ser compartilhadas)', 'd.noLic': 'nenhuma licença encontrada',
      'd.links': 'Outros links', 'd.more': 'Mais em {x}', 'd.use': 'Como começar', 'd.copyCmd': 'Copiar',
      'd.clone': 'Desenvolvedor: clonar este projeto',
      'd.skill': 'Para quem usa Claude Code: copie a pasta com SKILL.md para ~/.claude/skills/, ou siga o README se vier como plugin.',
      'd.similar': 'Repos parecidos',
      'tip.trending': 'A lista diária dos projetos mais populares no GitHub',
      'tip.stars': 'Quantas pessoas favoritaram este projeto no GitHub',
      'tip.oss': 'Software gratuito cujo código qualquer pessoa pode ver e melhorar',
      'tip.picked': 'Escolhido a dedo pela autora do site',
      'tip.licFree': 'Livre para usar, inclusive comercialmente',
      'tip.licCopy': 'Livre para usar, mas mudanças devem ser compartilhadas sob a mesma licença', 'd.loading': 'Carregando…', 'd.noSim': 'Ainda sem sugestões para este repo.', 'd.simErr': 'Não foi possível carregar as sugestões.',
      'toast.saved': 'Salvo neste navegador', 'toast.removed': 'Removido dos salvos', 'toast.copied': 'Copiado', 'toast.copyFail': 'Não foi possível copiar',
      'ago.today': 'hoje', 'ago.d': 'há {n} dias', 'ago.mo': 'há {n} meses', 'ago.y': 'há {n} anos',
      'agent.eyebrow': 'Busca IA · usa a sua própria chave de IA',
      'agent.title': 'Descreva um projeto, <em>receba os repos que servem.</em>',
      'agent.lede': 'O agente busca pelo significado entre os 6 mil repos da biblioteca e pede à IA que você escolher para separar os que servem de verdade e explicar por quê. A resposta vem no idioma em que você escrever.',
      'agent.s1': 'Escolha um provedor e cole a sua chave de API. Ela fica neste navegador e só vai para esse provedor.',
      'agent.s2': 'Descreva o que você quer construir, em uma ou duas frases.',
      'agent.s3': 'Abra um resultado para vê-lo na biblioteca, com repos parecidos e como instalar.',
      'agent.provider': 'Provedor de IA', 'agent.key': 'Chave de API', 'agent.keyNote': 'Fica só neste navegador e vai só para o provedor escolhido. Use uma chave com limite de gastos.', 'agent.keyForget': 'Apagar chave', 'agent.keyGone': 'Chave apagada deste navegador', 'agent.keySaved': 'Chave salva só neste navegador.',
      'agent.model': 'Modelo (opcional)', 'agent.modelNote': 'Deixe em branco para o padrão. Se o provedor aposentar um modelo, cole aqui um id de modelo atual.',
      'agent.askLabel': 'O que você quer construir?', 'agent.ph': 'ex.: um bot que transcreve áudios do WhatsApp', 'agent.btn': 'Buscar repos',
      'agent.config': 'Configurar a IA (provedor + chave)', 'agent.advanced': 'Avançado', 'agent.exLabel': 'Tente', 'agent.ex1': 'um bot que transcreve áudios do WhatsApp', 'agent.ex2': 'uma alternativa self-hosted ao Notion', 'agent.ex3': 'transformar um PDF num conjunto de dados', 'agent.exHead': 'Exemplo de resposta — como um resultado aparece', 'agent.exName': 'openai / whisper', 'agent.exDesc': 'Modelo de transcrição que converte áudio em texto em vários idiomas, offline.', 'agent.exReason': 'Serve pra um bot de transcrição: rode no seu servidor pra transformar os áudios em texto antes de mandar pro chat.',
      'agent.loadingModel': 'Carregando o modelo de busca', 'agent.starting': 'Iniciando...',
      'st.loading': 'Carregando repos...', 'st.newData': 'Dados novos, limpando o cache...', 'st.emb': 'Carregando embeddings pré-calculados...',
      'st.ready': '>> pronto', 'st.error': 'ERRO: ', 'st.needKey': 'Coloque a sua chave de API acima primeiro.', 'st.finding': 'buscando repos parecidos...',
      'st.asking': 'consultando a IA...', 'st.done': '>> concluído', 'st.wait': 'Ainda carregando, tente de novo em instantes...',
      'st.noResults': 'Nenhum repo encontrado. Tente descrever o projeto com outras palavras.', 'st.why': 'POR QUÊ', 'st.recent': 'RECENTES:', 'st.remove': 'Remover',
      'st.waiting': 'aguardando...',
      'lists.title': 'Listas e diretórios', 'lists.lede': 'Outras coleções curadas que valem um bookmark. Meu toolbox puxa de algumas dessas; o resto são bons lugares para continuar procurando.',
      'lists.gh': 'Listas awesome do GitHub', 'lists.ghDesc': 'Listas mantidas pela comunidade no GitHub — fáceis de parsear, geralmente o melhor ponto de partida.',
      'lists.dirs': 'Diretórios estruturados', 'lists.dirsDesc': 'Sites com metadados, filtros e categorias — mais polidos que listas brutas.',
      'lists.niche': 'Nicho e aprendizado', 'lists.nicheDesc': 'Coleções especializadas para áreas específicas.',
      'lists.ai': 'Diretórios de IA', 'lists.aiDesc': 'Diretórios de ferramentas de IA — muitos itens são pagos, mas úteis para descoberta.',
      'lists.ref': 'Só referência', 'lists.refDesc': 'Sem dados abertos ou API — úteis para navegar manualmente.',
    },
  };
  // nomes das categorias (os dados vêm em inglês)
  const CAT_PT = {
    'AI': 'IA', 'Developer': 'Desenvolvimento', 'Game dev': 'Desenvolvimento de jogos', 'Internet & Search': 'Internet e busca', 'Privacy & Security': 'Privacidade e segurança',
    'Files & PDF': 'Arquivos e PDF', 'Text & Writing': 'Texto e escrita', 'Image & Design': 'Imagem e design', 'Video': 'Vídeo',
    'Audio': 'Áudio', 'Social Media': 'Redes sociais', 'System': 'Sistema', 'Linux & macOS': 'Linux e macOS', 'Mobile': 'Celular',
    'Learning': 'Aprendizado', 'Business': 'Negócios', 'Useful Sites': 'Sites úteis',
  };

  // seções principais do FMHY e categorias dos repos (as subseções ficam em inglês: são centenas e bem técnicas)
  const SEC_PT = {
    'Developer Learning': 'Aprender programação', 'Language Learning': 'Aprender idiomas', 'Science / Math': 'Ciência e matemática',
    'Skills / Hobbies / DIY': 'Habilidades, hobbies e faça você mesmo', 'Linux Apps': 'Apps para Linux', 'Developer Tools': 'Ferramentas de desenvolvimento',
    'Web Dev Tools': 'Ferramentas para web', 'Android Tools': 'Ferramentas para Android', 'Text Editors': 'Editores de texto', 'Linux Tools': 'Ferramentas para Linux',
    'Maps': 'Mapas', 'Career': 'Carreira', 'Browser Tools': 'Ferramentas de navegador', 'Image Tools': 'Ferramentas de imagem', 'Educational Tools': 'Ferramentas educacionais',
    'iOS Tools': 'Ferramentas para iOS', 'File Tools': 'Ferramentas de arquivos', 'Customization': 'Personalização', 'Text Tools': 'Ferramentas de texto',
    'System Tools': 'Ferramentas de sistema', 'Audio Tools': 'Ferramentas de áudio', 'Audio Editing': 'Edição de áudio', 'Download Images': 'Baixar imagens',
    'IDEs / Code Editors': 'IDEs e editores de código', 'Video Editing': 'Edição de vídeo', 'Hardware Tools': 'Ferramentas de hardware', 'Cybersecurity Tools': 'Cibersegurança',
    'YouTube Tools': 'Ferramentas para YouTube', 'Mac Apps': 'Apps para Mac', 'File Hosts': 'Hospedagem de arquivos', 'Useful Sites': 'Sites úteis',
    'Android Device': 'Aparelho Android', 'Humanities': 'Humanidades', 'Mac Tools': 'Ferramentas para Mac', 'Tracking / Databases': 'Catálogos e bancos de dados',
    'Space': 'Espaço', 'Hosting Tools': 'Hospedagem', 'Image Creation': 'Criação de imagens', 'Design Resources / Ideas': 'Recursos e ideias de design',
    'History': 'História', '3D Models': 'Modelos 3D', 'Video Tools': 'Ferramentas de vídeo', 'News': 'Notícias', 'Discord Tools': 'Ferramentas para Discord',
    'AI Tools': 'Ferramentas de IA', 'Web Privacy': 'Privacidade na web', 'Internet Tools': 'Ferramentas de internet', 'Email Tools': 'Ferramentas de e-mail',
    'AI Chatbots': 'Chatbots de IA', 'Learning Sites': 'Sites de aprendizado', 'Search Tools': 'Ferramentas de busca', 'Indexes': 'Índices', 'URL Tools': 'Ferramentas de links',
    'Image Editing': 'Edição de imagem', 'Audio Generation': 'Geração de áudio', 'Font Tools': 'Ferramentas de fontes', 'Web Development': 'Desenvolvimento web',
    'Privacy / Security': 'Privacidade e segurança', 'Media Servers': 'Servidores de mídia', 'Twitch Tools': 'Ferramentas para Twitch', 'Image Generation': 'Geração de imagens',
    'Reddit Tools': 'Ferramentas para Reddit', 'Proxy': 'Proxy', 'Telegram Tools': 'Ferramentas para Telegram', 'Free Stuff': 'Coisas grátis', 'Fonts': 'Fontes',
    'Programming Languages': 'Linguagens de programação', 'Exam Prep': 'Preparação para provas', 'Video Players': 'Players de vídeo', 'Fediverse Tools': 'Ferramentas do Fediverso',
    'Archiving': 'Arquivamento', 'Photography / Cameras': 'Fotografia e câmeras', 'Aerospace Engineering': 'Engenharia aeroespacial', 'Game Dev Tools': 'Desenvolvimento de jogos', 'Open-source alternatives': 'Alternativas open source', 'Curated': 'Curadoria', 'Tool repos': 'Repos de ferramentas',
    'Markup Tools': 'Markdown e LaTeX', 'PDF Tools': 'Ferramentas de PDF', 'Adblocking': 'Bloqueio de anúncios', 'Windows ISOs': 'ISOs do Windows', 'Android Camera': 'Câmera no Android',
    'VPN': 'VPN', 'RSS Tools': 'Ferramentas de RSS', 'Open Source Intelligence': 'Pesquisa em fontes abertas (OSINT)', 'Twitter/X Tools': 'Ferramentas para Twitter/X',
    'File Transfer': 'Transferência de arquivos', 'Startpages / New Tab Pages': 'Páginas iniciais e nova aba', 'Antivirus': 'Antivírus', 'AI Benchmarks': 'Benchmarks de IA',
    'Browser Bookmarks': 'Favoritos do navegador', 'Emulators': 'Emuladores', '4chan Tools': 'Ferramentas para 4chan', 'Linux Guides': 'Guias de Linux',
    'Social Media Tools': 'Ferramentas de redes sociais', 'Documentaries': 'Documentários', 'Royalty Free Music': 'Música livre de royalties', 'Video Generation': 'Geração de vídeo',
    'TikTok Tools': 'Ferramentas para TikTok', 'Blogging Tools': 'Ferramentas para blogs', 'Dynamic DNS & Subdomains': 'DNS dinâmico e subdomínios', 'Dev Communities': 'Comunidades dev',
    'Tumblr Tools': 'Ferramentas para Tumblr', 'Linux Communities': 'Comunidades Linux', 'Unix-Like': 'Sistemas tipo Unix', 'AI Indexes': 'Índices de IA',
    'Bluesky Tools': 'Ferramentas para Bluesky', 'Facebook Tools': 'Ferramentas para Facebook', 'Linux Distros': 'Distros Linux', 'Dev News': 'Notícias dev',
    'Bilibili Tools': 'Ferramentas para Bilibili', 'Instagram Tools': 'Ferramentas para Instagram', 'AI Agents': 'Agentes de IA',
    'Web & APIs': 'Web e APIs', 'Other': 'Outros', 'Security': 'Segurança', 'Learning': 'Aprendizado', 'Image & Video': 'Imagem e vídeo', 'Self-hosted': 'Auto-hospedados',
    'DevTools': 'Ferramentas dev', 'Games & Creative': 'Jogos e criação', 'Agentic AI': 'IA agêntica', 'LLMs & Models': 'LLMs e modelos', 'Automation & Bots': 'Automação e bots',
    'Claude Skills': 'Skills do Claude', 'Data & Analytics': 'Dados e análise', 'Audio & Voice': 'Áudio e voz',
  };

  // tags mais comuns traduzidas (licenças, plataformas e rótulos técnicos ficam como estão: são universais)
  const TAG_PT = {
    'Depends on a third-party service': 'Depende de serviço de terceiros',
    'Proprietary': 'Proprietário', '⊘ Proprietary': '⊘ Proprietário',
    'Forever': 'Para sempre', 'Forever (w/ Account)': 'Para sempre (com conta)', 'Forever (w/ account)': 'Para sempre (com conta)',
    'Unlimited': 'Ilimitado', 'Guides': 'Guias', 'Resources': 'Recursos', 'Learning': 'Aprendizado',
    'Viewers': 'Visualizadores', 'All Platforms': 'Todas as plataformas', 'Practice': 'Prática',
    'News': 'Notícias', 'Code': 'Código', 'Unknown': 'Desconhecida',
    'Requires Sign-Up': 'Exige cadastro', 'Sign-Up': 'Cadastro', 'No Sign-Up': 'Sem cadastro', 'No signup': 'Sem cadastro',
    'Requires Signup': 'Exige cadastro', 'Signup Required': 'Exige cadastro', 'May Require Sign-Up': 'Pode exigir cadastro',
    'Google Sign-Up': 'Cadastro Google', 'Meta Sign-Up': 'Cadastro Meta', 'Google Login': 'Login Google',
    'Google Login or Phone # Required': 'Exige login Google ou telefone', 'Requires Phone #': 'Exige telefone',
    'NVIDIA Required': 'Exige conta NVIDIA', 'Whitelisting Required': 'Exige aprovação (whitelist)', 'Terminate Old Accounts': 'Encerra contas antigas',
  };

  const KEY = 'toolbox.lang';
  const fromUrl = new URLSearchParams(location.search).get('l');
  let lang = ['en', 'pt'].includes(fromUrl) ? fromUrl : null;
  try { lang = lang || localStorage.getItem(KEY); } catch {}
  if (!['en', 'pt'].includes(lang)) lang = 'en';
  try { if (fromUrl) localStorage.setItem(KEY, lang); } catch {}
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';

  const t = (k, vars = {}) => (D[lang][k] ?? D.en[k] ?? k).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '');
  const cat = c => lang === 'pt' ? (CAT_PT[c] || c) : c;
  const sec = s => lang === 'pt' ? (SEC_PT[s] || s) : s;
  const tag = tg => lang === 'pt' ? (TAG_PT[tg] || tg) : tg;
  const num = n => Number(n).toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US');

  function apply(root = document) {
    root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    root.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    root.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
    root.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  }
  // troca de idioma: guarda a escolha e recarrega mantendo o resto do link
  function set(next) {
    try { localStorage.setItem(KEY, next); } catch {}
    const u = new URL(location.href);
    next === 'en' ? u.searchParams.delete('l') : u.searchParams.set('l', next);
    location.href = u.href;
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-setlang]')) set(lang === 'en' ? 'pt' : 'en'); });
  apply();
  // título da aba no idioma escolhido
  if (lang === 'pt') document.title = document.title
    .replace('useful tools and open-source repos', 'ferramentas úteis e projetos open source')
    .replace(/^Agent ·/, 'Busca IA ·');

  window.I18N = { lang, t, cat, sec, tag, num, apply, set };
})();

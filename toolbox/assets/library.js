// toolbox — biblioteca: ferramentas (FMHY) e repos (GitHub Trending) nas mesmas categorias,
// em blocos próprios dentro de cada uma. TOOLS vem de tools.json e REPOS de repos.json (fetch).
(() => {
  const { $, esc, safeUrl, toast, copy, icon } = TB;
  const { t, cat: catName, sec: secName, tag: tagName, num } = I18N;
  const pickT = () => t('stamp');

  // ── categorias ─────────────────────────────────────────────────────────────
  const MISC = 'Useful Sites';   // o que não cabe nas outras: fica no fim da lista, separada
  const CATS = ['AI', 'Developer', 'Games', 'Game dev', 'Internet & Search', 'Privacy & Security', 'Files & PDF', 'Text & Writing',
    'Image & Design', 'Video', 'Audio', 'Social Media', 'System', 'Linux & macOS', 'Mobile', 'Learning', 'Business', MISC]
    .sort((a, b) => (a === MISC) - (b === MISC) || catName(a).localeCompare(catName(b), I18N.lang, { sensitivity: 'base' }));   // de A a Z, pelo nome no idioma da página
  // categoria do repo (pipeline) → categoria comum
  const REPO_CAT = {
    'Claude Skills': 'AI', 'Agentic AI': 'AI', 'LLMs & Models': 'AI', 'Machine Learning': 'AI', 'Image & Video': 'Image & Design',
    'Games & Creative': 'Image & Design', 'Audio & Voice': 'Audio', 'Security': 'Privacy & Security', 'Internet & Downloads': 'Internet & Search',
    'Learning': 'Learning', 'Self-hosted': 'System', 'Documents & Notes': 'Text & Writing', 'Business & Finance': 'Business',
    'Data & Analytics': 'Developer', 'Web & APIs': 'Developer', 'DevTools': 'Developer', 'Automation & Bots': 'Developer', 'Other': 'Developer',
  };
  // repos de engine/framework de jogo vão para "Game dev" (o pipeline mistura com arte e gráficos em "Games & Creative")
  const GAMEDEV = /game ?engine|\bgodot\b|\bunity\b|\bunreal engine\b|\bbevy\b|\bphaser\b|\bpygame\b|\braylib\b|\blove2d\b|\bdefold\b|\blibgdx\b|\bmonogame\b|rpg ?maker|game framework|game development|\b(2d|3d|html5|browser|multiplayer|indie|pixel)\b.{0,25}\bgames?\b.{0,15}\b(engine|framework|library|toolkit|maker|editor|template|sdk)\b|\bgames?\b.{0,12}\b(engine|framework|sdk|toolkit|maker)\b/i;
  const repoCat = r => GAMEDEV.test(r.name + ' ' + (r.desc || '')) && !/comfyui|\becs\b/i.test(r.name + ' ' + (r.desc || '')) ? 'Game dev' : (REPO_CAT[r.category] || 'Developer');
  const COMMERCIAL = new Set(['MIT', 'Apache-2.0', 'BSD-3-Clause', 'BSD-2-Clause', 'ISC', '0BSD', 'Unlicense', 'CC0-1.0', 'Zlib', 'BSL-1.0', 'MIT-0']);
  const DAY = 864e5, NOW = Date.now(), CHUNK = 48;
  const ageDays = d => d ? Math.floor((NOW - Date.parse(d)) / DAY) : Infinity;
  const fmtK = n => n == null ? '—' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n);
  const ago = d => { const n = ageDays(d); return n === Infinity ? '—' : n < 1 ? t('ago.today') : n < 30 ? t('ago.d', { n }) : n < 365 ? t('ago.mo', { n: Math.floor(n / 30) }) : t('ago.y', { n: Math.floor(n / 365) }); };
  const day = d => { const x = new Date(d + 'T12:00:00'); return isNaN(x) ? d : x.toLocaleDateString(I18N.lang === 'pt' ? 'pt-BR' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const health = r => r.archived ? ['', t('h.archived')] : ageDays(r.pushed) <= 90 ? ['ok', t('h.active')] : ageDays(r.pushed) <= 365 ? ['warn', t('h.slowing')] : ['', t('h.inactive')];
  let tipId = 0;
  const tip = (text, key) => { const id = 'tip-' + (++tipId); return `<span class="tip-wrap">${text}<i class="tip-i" tabindex="0" role="img" aria-label="${esc(t(key))}" data-tip="${esc(t(key))}">ⓘ</i></span>`; };
  const licTipKey = lic => COMMERCIAL.has(lic) ? 'tip.licFree' : /GPL|-SA/i.test(lic) ? 'tip.licCopy' : '';

  // ── cadastro: quem exige conta nova perde prioridade; conta de outro serviço (Google, Meta…) não conta ──
  const LINKED = /google|meta|facebook|discord|github|microsoft|apple|telegram|steam|reddit|twitter|\bx for\b/i;
  const NEEDS_ACCOUNT = /^(requires? )?sign-?up( required)?$|^signup required$|^account required$|phone #|^paid$|^limited registration$|sign-?up\s*\+/i;
  const NO_ACCOUNT = /^no sign-?up$|^no signup$/i;
  function accountPenalty(tags) {
    if (tags.some(g => NO_ACCOUNT.test(g.trim()))) return 5;                       // sem cadastro: leve empurrão
    if (tags.some(g => NEEDS_ACCOUNT.test(g.trim()) && !LINKED.test(g))) return -35;  // conta nova: desce
    return 0;                                                                         // conta de outro serviço ou opcional
  }

  // ── avisos "antes de abrir": nascem das notas da FMHY. Só a nota exata: "Built-in Adblock" descreve um bloqueador, não é aviso ──
  const FLAG_TAG = { adult: /^some nsfw$/i, ads: /^use adblock(er)?$/i };
  const flagTag = tg => Object.keys(FLAG_TAG).find(k => FLAG_TAG[k].test(tg.trim()));
  // a FMHY pôs uma nota só para uma linha com 7 sites de plugins; nestes não há anúncio (conferido em 28/12/2026)
  const NO_ADS = /^https?:\/\/(www\.)?(kilohearts\.com|fx\.amee\.ee|calf-studio-gear\.org|airwindows\.com)(\/|$)/i;
  const ADULT = /^https?:\/\/(www\.)?stashapp\.cc(\/|$)/i;   // organiza mídia adulta e veio sem nota
  function flagsOf(x) {
    const f = new Set((x.tags || []).map(flagTag).filter(Boolean));
    if (NO_ADS.test(x.url)) f.delete('ads');
    if (ADULT.test(x.url)) f.add('adult');
    return Object.keys(FLAG_TAG).filter(k => f.has(k));
  }
  const plainTags = tags => tags.filter(tg => !flagTag(tg));   // a nota que virou aviso não se repete
  const cardTags = x => plainTags(x.tags.slice(0, 2));

  const MINE_REPOS = new Set((TOOLS_META.mineRepos || []).map(n => n.toLowerCase()));

  // ── dados unificados ───────────────────────────────────────────────────────
  const ITEMS = [];
  let BY_ID = new Map(), nT = 0, nR = 0;
  // TOOLS/REPOS chegam por fetch (tools.json/repos.json); initData preenche ITEMS + contadores, indexItems monta hay/BY_ID
  function initData(TOOLS, REPOS) {
  TOOLS.forEach((t, i) => ITEMS.push({
    kind: 't', id: 't:' + t.url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '') + '#' + t.section,
    name: t.name, url: t.url, desc: t.desc || t.sub || t.section, tags: t.tags || [], flags: flagsOf(t),
    cat: t.cat, section: t.section, sub: t.sub || '', pick: !!t.pick, starred: !!t.starred, mine: !!t.mine, ord: i,
    alt: t.alt || [], was: t.was, oss: !!t.oss, via: t.via, stars: t.stars, kw: t.kw || [],
    // open source do OpenAlternative: dá pra usar sem conta (ou hospedar), leva o mesmo empurrão de "No Sign-Up"
    score: (t.mine ? 60 : 0) + (t.pick ? 30 : 0) + (t.starred ? 20 : 0) + (t.oss ? 5 : accountPenalty(t.tags || [])),
  }));
  REPOS.forEach((r, i) => ITEMS.push({
    kind: 'r', id: 'r:' + r.name, name: r.name, url: r.url || 'https://github.com/' + r.name, desc: r.desc || '', tags: [], flags: [],
    cat: repoCat(r), section: r.category || 'Other', sub: '',
    lang: r.lang, stars: r.stars, days: r.days || 0, rating: r.rating, license: r.license, pushed: r.pushed,
    archived: !!r.archived, last_seen: r.last_seen, ord: 100000 + i, mine: MINE_REPOS.has(r.name.toLowerCase()),
    score: (MINE_REPOS.has(r.name.toLowerCase()) ? 60 : 0) + ({ High: 15, Medium: 8 }[r.rating] || 0) + Math.min(r.days || 0, 300) / 30 - (r.archived ? 50 : 0),
  }));
  nT = TOOLS.length; nR = REPOS.length;
  }
  // busca bilíngue: minúsculas + sem acento, para o texto do item e para a consulta
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function indexItems(from = 0, to = ITEMS.length) {
    ITEMS.slice(from, to).forEach(x => { x.hay = norm(x.name + ' ' + x.desc + ' ' + x.tags.join(' ') + ' ' + x.section + ' ' + x.sub + ' ' + (x.lang || '') + ' ' + (x.alt || []).join(' ') + ' ' + (x.kw || []).join(' ')); x.nn = norm(x.name); x.ahay = norm((x.alt || []).join(' ')); x.shay = norm(x.section + ' ' + x.sub); x.khay = norm((x.kw || []).join(' ')); });
    if (to >= ITEMS.length) {
      BY_ID = new Map(ITEMS.map(x => [x.id, x]));
      // ferramenta repetida que foi juntada a outra: link antigo e salvo antigo continuam valendo
      for (const x of ITEMS) for (const id of x.was || []) { if (!BY_ID.has(id)) BY_ID.set(id, x); if (saved.delete(id)) saved.add(x.id); }
    }
  }
  // links de cada tool só aparecem no drawer → carregam sob demanda (tool_links.json), não no load inicial
  let TOOL_LINKS = null, toolLinksReq = null;
  const loadToolLinks = () => (toolLinksReq ||= fetch('tool_links.json?v=c0eb7dc0').then(r => r.ok ? r.json() : {}).then(m => (TOOL_LINKS = m)).catch(() => (TOOL_LINKS = {})));
  const toolLinks = x => (TOOL_LINKS && TOOL_LINKS[x.id]) || [];

  // palavras genéricas descartadas na busca (PT e EN), já sem acento
  const STOP = new Set(('de do da dos das no na nos nas ao aos a o os as e em para pra por com sem um uma uns umas que meu minha meus minhas seu sua ' +
    'gratis gratuito gratuita gratuitos melhor melhores app aplicativo aplicativos programa programas ferramenta ferramentas site sites online ' +
    'como quero preciso onde the a an to of for free best app apps tool tools software online alternative alternatives alternativa alternativas').split(' '));
  // dicionário PT → EN: cada entrada vira um grupo de sinônimos; o item casa se contiver QUALQUER um
  const PTEN = {
    imagem: ['image', 'picture', 'photo'], imagens: ['image', 'picture', 'photo'], foto: ['photo', 'image', 'picture'], fotos: ['photo', 'image'],
    editor: ['editor', 'edit'], editar: ['edit', 'editor'], senha: ['password'], senhas: ['password'], gerenciador: ['manager', 'management'],
    transcrever: ['transcribe', 'transcription'], transcricao: ['transcription', 'transcribe'], audio: ['audio', 'sound'], som: ['sound', 'audio'],
    anuncio: ['ad', 'ads', 'advert', 'adblock'], anuncios: ['ads', 'ad', 'advert', 'adblock'], bloqueador: ['blocker', 'block', 'blocking', 'adblock'], bloquear: ['block', 'blocker', 'adblock'],
    planilha: ['spreadsheet', 'excel', 'google sheets'], planilhas: ['spreadsheet', 'excel', 'google sheets'], gravar: ['record', 'recorder', 'capture'], gravador: ['recorder', 'record'],
    tela: ['screen'], vpn: ['vpn'], antivirus: ['antivirus'], tradutor: ['translator', 'translate', 'translation'], traducao: ['translation', 'translate', 'translator'],
    traduzir: ['translate', 'translator', 'translation'], emulador: ['emulator'], emular: ['emulator', 'emulate'], nuvem: ['cloud'],
    hospedado: ['hosted', 'selfhosted', 'self-hosted'], 'auto-hospedado': ['self-hosted', 'selfhosted', 'hosted'], autohospedado: ['self-hosted', 'selfhosted', 'hosted'], hospedagem: ['hosting', 'hosted'],
    video: ['video'], videos: ['video'], converter: ['convert', 'converter'], conversor: ['converter', 'convert'], converdor: ['converter', 'convert'],
    jogo: ['game'], jogos: ['game', 'games'], navegador: ['browser'], correio: ['mail', 'email'], email: ['email', 'mail'], 'e-mail': ['email', 'mail'],
    mensagem: ['message', 'chat', 'messaging'], mensagens: ['message', 'chat', 'messaging'], conversa: ['chat'], desenho: ['draw', 'drawing'], desenhar: ['draw', 'drawing'],
    musica: ['music', 'audio'], musicas: ['music'], backup: ['backup'], arquivo: ['file'], arquivos: ['file', 'files'], compactar: ['compress', 'zip'], comprimir: ['compress', 'zip'],
    legenda: ['subtitle', 'caption'], legendas: ['subtitle', 'caption'], camera: ['camera'], mapa: ['map'], mapas: ['map', 'maps'], calendario: ['calendar'],
    tarefa: ['task', 'todo'], tarefas: ['task', 'todo', 'tasks'], nota: ['note'], notas: ['note', 'notes'], anotacao: ['note', 'notetaking'], anotacoes: ['note', 'notes'],
    baixar: ['download', 'downloader'], download: ['download', 'downloader'], enviar: ['upload', 'send'], upload: ['upload'], seguranca: ['security', 'secure'],
    privacidade: ['privacy'], fonte: ['font'], fontes: ['font', 'fonts'], icone: ['icon'], icones: ['icon', 'icons'], cor: ['color', 'palette'], cores: ['color', 'palette', 'colors'],
    pdf: ['pdf'], juntar: ['merge', 'combine', 'join'], unir: ['merge', 'combine', 'join'], dividir: ['split'], assinatura: ['signature', 'signing', 'docusign'], assinar: ['signature', 'signing', 'docusign'],
    teclado: ['keyboard'], mouse: ['mouse'], terminal: ['terminal', 'shell'], codigo: ['code'], programacao: ['programming', 'code', 'developer'],
    criptografia: ['encryption', 'crypt'], criptografar: ['encrypt', 'encryption'], firewall: ['firewall'], monitor: ['monitor', 'monitoring'], monitoramento: ['monitoring', 'monitor'],
    recuperar: ['recover', 'recovery'], recuperacao: ['recovery', 'recover'], particao: ['partition'], disco: ['disk', 'drive'], limpeza: ['clean', 'cleaner'], limpar: ['clean', 'cleaner'],
    remover: ['remove', 'remover', 'removal'], tirar: ['remove', 'remover', 'removal'], fundo: ['background'], agenda: ['agenda', 'calendar', 'scheduling'],
    reuniao: ['meeting', 'video conferencing'], reunioes: ['meeting', 'video conferencing'], videochamada: ['video conferencing', 'video call'], videoconferencia: ['video conferencing', 'video call'],
    texto: ['text'], voz: ['voice', 'speech'], apresentacao: ['presentation', 'slides'], apresentacoes: ['presentation', 'slides'], curriculo: ['resume', 'cv'],
    livro: ['book', 'ebook'], livros: ['book', 'ebook'], noticias: ['news'], clima: ['weather'], financas: ['finance', 'budget'], idioma: ['language'], idiomas: ['language'],
    sincronizar: ['sync'], compartilhar: ['share', 'sharing'], remoto: ['remote'], rede: ['network'], diagrama: ['diagram'], diagramas: ['diagram'], fluxograma: ['flowchart', 'diagram'],
    celular: ['mobile', 'android', 'ios'],
    cortar: ['cut', 'cutter', 'trim', 'crop'], ampliar: ['upscale', 'enlarge'], redimensionar: ['resize', 'resizer', 'resizing'], girar: ['rotate'], gerar: ['generate', 'generator', 'create'], gerador: ['generator', 'generate', 'maker'],
    xadrez: ['chess'], abrir: ['open', 'extract'], rar: ['rar', 'archiving / compression'], afinar: ['tuner', 'tuning'], afinador: ['tuner'], violao: ['guitar'], guitarra: ['guitar'], cronometro: ['timer', 'stopwatch'], adesivo: ['sticky', 'stickers'], planejar: ['planner', 'planning', 'plan'], legendar: ['subtitle', 'caption', 'captions'], impressao: ['printing', 'printer', 'print'], impressora: ['printer', 'printing'], previsao: ['forecast', 'weather'], ruido: ['noise', 'denoise'], identificar: ['identify', 'identification', 'identifier'], privado: ['private', 'privacy'], criptografado: ['encrypted', 'encryption'],
    dublar: ['dub', 'dubbing', 'dubs'], dublagem: ['dub', 'dubbing', 'dubs'], virtual: ['virtual'], residencial: ['home'], seguro: ['secure', 'safe'], rapido: ['fast', 'quick'], leve: ['lightweight'], simples: ['simple'], gravacao: ['recording', 'record'], corte: ['cut', 'crop'], planta: ['plant'], estrela: ['star', 'stars'], ceu: ['sky', 'astronomy'],
    criar: ['create', 'creator', 'maker', 'make', 'builder', 'generator'], fazer: ['make', 'maker', 'create', 'creator'], criador: ['creator', 'maker', 'builder'], montar: ['build', 'builder', 'create'],
    transferir: ['transfer', 'send', 'share'], transferencia: ['transfer'], reproduzir: ['player', 'play'], tocar: ['player', 'play'], tocador: ['player'], ouvir: ['listen', 'listening', 'player'], assistir: ['watch', 'streaming'],
    buscar: ['search'], busca: ['search'], buscador: ['search engine', 'search engines'], pesquisar: ['search', 'research'], pesquisa: ['search', 'research', 'survey'], procurar: ['search', 'find', 'finder'], comparar: ['compare', 'comparison'],
    automacao: ['automation', 'automate', 'workflow'], automatizar: ['automation', 'automate', 'workflow'], automatico: ['automatic', 'auto'], automatica: ['automatic', 'auto'], agendar: ['schedule', 'scheduling', 'scheduler'], agendamento: ['scheduling', 'booking', 'scheduler'],
    ingles: ['english'], espanhol: ['spanish'], frances: ['french'], japones: ['japanese'], alemao: ['german'], italiano: ['italian'], coreano: ['korean'], chines: ['chinese'],
    curso: ['course', 'courses', 'learning'], cursos: ['course', 'courses', 'learning'], estudar: ['study', 'learning'], estudo: ['study', 'learning'], estudos: ['study', 'learning'], matematica: ['math'], ciencia: ['science'], historia: ['history'], dicionario: ['dictionary', 'dictionaries'], calculadora: ['calculator', 'calculators'],
    dinheiro: ['money', 'finance', 'budget'], financeiro: ['finance', 'budget'], orcamento: ['budget', 'budgeting'], gastos: ['budget', 'expense', 'expenses'], despesas: ['expense', 'expenses', 'budget'], preco: ['price'], precos: ['price', 'prices'], fatura: ['invoice', 'invoicing'], faturas: ['invoice', 'invoicing'],
    emprego: ['job', 'jobs', 'career'], empregos: ['job', 'jobs', 'career'], vaga: ['job', 'jobs'], vagas: ['job', 'jobs'], trabalho: ['work', 'job', 'jobs'], projeto: ['project'], projetos: ['project', 'projects'], cliente: ['client', 'crm', 'customer'], clientes: ['crm', 'customer', 'clients'], loja: ['store', 'shop', 'e-commerce'],
    social: ['social'], sociais: ['social'], redes: ['network', 'networks', 'social media'], grafico: ['chart', 'graph'], graficos: ['chart', 'charts', 'graph'], dados: ['data'], banco: ['database'], tabela: ['table', 'spreadsheet'], modelo: ['model', 'template'], modelos: ['model', 'models', 'templates'],
    animacao: ['animation', 'animate'], animar: ['animation', 'animate'], ilustracao: ['illustration', 'illustrations'], ilustracoes: ['illustration', 'illustrations'], colorir: ['colorize', 'coloring'], pintura: ['painting', 'paint'], pintar: ['paint', 'painting'], papel: ['wallpaper', 'paper'],
    computador: ['computer', 'pc', 'desktop'], janela: ['window'], janelas: ['window', 'windows'], transferencias: ['transfer'], roteador: ['router'], velocidade: ['speed'], teste: ['test', 'testing'], testar: ['test', 'testing'], wifi: ['wifi', 'wi-fi'], links: ['link', 'links', 'url'],
    apagar: ['delete', 'erase', 'remove'], excluir: ['delete', 'remove'], apagados: ['deleted'], duplicados: ['duplicate', 'duplicates', 'dedupe'], duplicadas: ['duplicate', 'duplicates'], renomear: ['rename', 'renamer'], organizar: ['organize', 'organizer', 'manager'], organizador: ['organizer', 'manager'], visualizador: ['viewer'], visualizar: ['viewer', 'view'], leitor: ['reader', 'viewer'], ler: ['read', 'reader'],
    escrever: ['writing', 'write', 'writer'], escrita: ['writing'], corretor: ['grammar', 'spell'], corrigir: ['grammar', 'spell', 'fix', 'repair'], gramatica: ['grammar'], resumir: ['summarize', 'summary', 'summarizer'], resumo: ['summary', 'summarize'], reparar: ['repair', 'fix'], consertar: ['repair', 'fix'],
    receita: ['recipe', 'recipes'], receitas: ['recipe', 'recipes'], viagem: ['travel', 'trip'], habitos: ['habit', 'habits'], habito: ['habit', 'habits'], saude: ['health', 'fitness'], treino: ['workout', 'fitness'], casa: ['home', 'house'], letra: ['lyrics'], letras: ['lyrics', 'letters'], partitura: ['sheet music'], partituras: ['sheet music'], podcast: ['podcast', 'podcasts'],
    chatbot: ['chatbot', 'chatbots', 'chat'], robo: ['bot', 'robot'], conversar: ['chat'], ligacao: ['call', 'voip'], produtividade: ['productivity'], foco: ['focus', 'pomodoro', 'app blockers'], tempo: ['time', 'time tracking'], extensao: ['extension'], extensoes: ['extension', 'extensions'], atalhos: ['shortcuts', 'hotkey', 'launcher'], servidor: ['server'], anonimo: ['anonymous'], rastreamento: ['tracking'], rastreador: ['tracker'], vazamento: ['breach', 'leak'], vazamentos: ['breach', 'leak'],
    ia: ['ai'], inteligencia: ['ai', 'intelligence'], aprendizado: ['learning', 'learn'], aprender: ['learn', 'learning'],
  };
  // sinônimos em inglês: valem para quem digita em inglês e para o que o dicionário acima traduziu.
  // os kits de PDF juntam/dividem/comprimem, mas a descrição deles não diz: entram pela seção
  const ENSYN = [['merge', 'combine', 'join'], ['download', 'downloader', 'downloading'], ['transcribe', 'transcription', 'speech to text'],
    ['translate', 'translator', 'translation'], ['record', 'recorder', 'recording'], ['remove', 'remover', 'removal'], ['convert', 'converter', 'conversion'],
    ['spreadsheet', 'excel', 'microsoft excel', 'google sheets'], ['calendar', 'scheduling'], ['zoom', 'video conferencing'], ['compress', 'compressor', 'compression'],
    ['signature', 'signing', 'docusign'], ['blocker', 'blocking'], ['encrypt', 'encryption'], ['self-hosted', 'selfhosted'], ['resume', 'cv'], ['background', 'bg']];
  const EN = {};
  ENSYN.forEach(g => g.forEach(w => { if (!w.includes(' ')) EN[w] = g; }));
  EN.adblock = ['adblock', 'ad block', 'ad-block', 'block ads', 'ublock'];
  EN.sign = ['signature', 'signing', 'docusign'];
  // assuntos de mais de uma palavra, em que traduzir palavra por palavra erra ou não acha nada: a expressão vira um termo só.
  // Os sinônimos trazem os nomes das seções da base, que é onde está a melhor resposta. Testes: scripts/test_search.js
  const TOPICS = [
    [/\b(cort(ar|e|ador)|aparar) (de )?videos?\b/, ['video cutter', 'cut video', 'trim video', 'video trimmer', 'video editors']],
    [/\b(editor(es)? (de )?videos?|edi(tar|cao) (de )?videos?|video edit(or|ors|ing))\b/, ['video editor', 'video editors', 'editor de video']],
    [/\b(edit(ar|or|ores)|edicao) (de )?(fotos?|imagens|imagem)\b|\b(photo|image) edit(or|ors|ing)\b/, ['photo editor', 'image editor', 'photo editors', 'editing software', 'photo editing', 'image editing']],
    [/\b(aumentar|melhorar) (a )?(resolucao|qualidade)( (de|da|das) )?(imagens|imagem|fotos?)?\b|\b(enhance|upscale) (photo|image)s?\b|\b(photo|image) (enhance|upscale)r?\b/, ['upscale', 'upscaler', 'upscaling']],
    [/\be-?mails? (temporarios?|descartave(l|is))\b|\b(temp(orary)?|disposable) e?-?mails?\b/, ['temp mail', 'temporary mail', 'temp-mail', 'disposable email']],
    [/\bconver(ter|sor|t) (de )?pdf( (para|em|to) \w+)?\b|\bpdf (para|em|to) (word|docx?|excel|imagem|jpg|epub)\b|\bpdf converter\b/, ['pdf conversion tools', 'pdf converter', 'convert pdf', 'online pdf toolkits', 'offline pdf toolkits']],
    [/\bassin(ar|atura) (de |digital (de )?)?(documentos?|contratos?|digital|eletronica)\b|\b(sign (documents?|contracts?)|e-?signature)\b/, ['e-signature', 'docusign', 'sign document', 'signature']],
    [/\bextrair (o )?textos? (de|da|das) (imagem|imagens|fotos?)\b|\bimagem (para|em) texto\b|\bextract text from (an )?images?\b/, ['ocr', 'image to text']],
    [/\blistas? de (tarefas?|afazeres)\b|\bto-?do( lists?)?\b/, ['to do lists', 'to-do lists', 'to-do apps', 'todo manager', 'todo list', 'to-do list', 'to do list', 'todo app', 'todoist']],
    [/\b(quadros? )?kanban( boards?)?\b/, ['kanban']],
    [/\bmapas? menta(l|is)\b|\bmind ?maps?\b/, ['mind map', 'mind mapping', 'mindmap', 'mind maps']],
    [/\b(fazer|criar|editor de) (uma )?(apresentac(ao|oes)|slides)\b/, ['presentation', 'presentations', 'slides', 'powerpoint']],
    [/\b(criar|fazer|gerar|criador de|gerador de) (uma? )?logo(tipo|marca)?s?\b|\blogo (maker|creator|generator)\b/, ['logo maker', 'logomaker', 'logo creator', 'logo generator', 'create logos', 'design apps']],
    [/\bbancos? de (imagens|fotos)\b|\b(imagens|fotos) (gratis|gratuitas|livres)\b|\bstock (photo|image)s?\b/, ['stock images', 'stock photos', 'stock photo']],
    [/\bbancos? de videos?\b|\bstock videos?\b/, ['stock videos', 'stock video', 'stock footage']],
    [/\bpalet(a|as) (de )?cor(es)?\b/, ['color palette', 'palette generators', 'color schemes']],
    [/\b(criar|fazer|montar|criador de|construtor de) (um )?sites?\b|\b(web)?site (builder|maker)s?\b/, ['website builder', 'website builders', 'static site generator', 'site builder']],
    [/\b(hospedar|hospedagem)( (de |um |meu )?sites?)?\b/, ['hosting tools', 'web hosting', 'static page hosting', 'dynamic page hosting', 'website hosting']],
    [/\bformularios?\b/, ['form builder', 'form builders', 'forms', 'survey', 'google forms', 'typeform']],
    [/\b(encurtar|encurtador(es)?)( (de |o |um )?(links?|urls?))?\b|\b(link|url) shorteners?\b/, ['url shorteners', 'url shortener', 'link shortener', 'shorteners', 'shorten']],
    [/\b(rodar|usar|instalar) (uma )?(ia|llm|modelos?)( de ia)? (local(mente)?|no (pc|computador)|offline)\b|\bia local\b|\brun ai locally\b|\blocal (ai|llms?)\b/, ['local ai', 'local llm', 'local llms', 'local ai frontends', 'run ai locally', 'llms locally', 'local model runner', 'local model runners']],
    [/\b(programar|codar) com ia\b|\bia (para|pra) (programar|codigo)\b|\bai coding( tools?)?\b/, ['ai coding', 'ai web coding', 'ai coding agents', 'coding agent', 'coding harnesses', 'ai code editor']],
    [/\bagentes? (de )?ia\b|\bai agents?\b/, ['ai agent', 'ai agents', 'ai agent platforms', 'agentic ai']],
    [/\b(gerar |criar |fazer |colocar )?legendas? automaticas?\b|\bauto(matic)? (subtitles?|captions?)\b/, ['auto-subs', 'subtitle generator', 'generate subtitles', 'subtitle generation', 'automatic subtitles', 'auto subtitles', 'auto captions', 'audio & subtitles']],
    [/\befeitos? (sonoros?|de som)\b|\bsound effects?\b|\bsfx\b/, ['sound effects', 'sound effect', 'sfx']],
    [/\b(baixar|baixador de|download(er)?) (de )?(videos?|musicas?)?( (do|no|from))? ?youtube\b|\byoutube (video )?download(er|s)?\b/, ['youtube downloader', 'youtube-dl', 'yt-dlp', 'ytdownloader', 'download youtube', 'youtube videos download']],
    [/^(automacao|automatizar|automation)( de)?( tarefas| processos| tasks)?$/, ['workflow automation', 'low-code/no-code', 'task automation', 'automation platform', 'zapier']],
    [/\b(vagas?|empregos?|trabalhos?) remot[oa]s?\b|\bremote jobs?\b/, ['remote jobs', 'remote job', 'remote work']],
    [/\bprevisao do tempo\b|\bweather( forecast)?\b/, ['weather', 'weather apps', 'climate / weather', 'forecast']],
    [/\bpape(l|is) de parede\b|\bwallpapers?\b/, ['wallpaper', 'wallpapers', 'wallpaper tools']],
    [/\b(gerenciador de )?area de transferencia\b|\bclipboard( managers?)?\b/, ['clipboard', 'clipboard managers', 'clipboard manager']],
    [/\b(remover|tirar|reduzir|reducao de) (o )?ruidos?( (de|do|no) (audio|fundo|som))?\b|\bnoise (removal|reduction|cancell?ing)\b/, ['noise reduction', 'noise suppression', 'noise removal', 'remove noise', 'background noise', 'denoise', 'noise cancelling', 'noise cancellation']],
    [/\b(identificar|reconhecer|descobrir) (a |uma )?musicas?\b|\bsong (identification|recognition|finder)\b/, ['song identification', 'song recognition', 'music recognition', 'shazam', 'identify songs']],
    [/\bmaquinas? virtua(l|is)\b|\bvirtual machines?\b/, ['virtual machine', 'virtual machines', 'virtualization', 'virtualbox']],
    [/\bautomacao residencial\b|\bcasa inteligente\b|\bsmart home\b/, ['home automation', 'smart home', 'smart home automation', 'internet of things']],
    [/\bloja (virtual|online)\b|\be-?commerce\b/, ['e-commerce', 'ecommerce', 'online store', 'headless commerce', 'shopify']],
    [/\bquadros? branc[oa]s?\b|\blousa (digital|virtual)\b|\bwhiteboards?\b/, ['whiteboard', 'whiteboards', 'whiteboards / handwritten']],
    [/\bmarcas? d'? ?agua\b|\bwatermarks?\b/, ['watermark', 'watermarks']],
    [/\bnotas? fisca(l|is)\b|\binvoices?\b/, ['invoice', 'invoices', 'invoicing']],
    [/\b(comparar|comparador de) (textos?|arquivos?|codigos?)\b|\b(text|file) (diff|compare)\b/, ['diffs', 'difftool', 'text compare', 'compare text', 'file comparison', 'compare files', 'diff tool', 'diff viewer']],
    [/\bimpress(ao|ora) 3d\b|\b3d print(ing|er)\b/, ['3d printing', '3d printer', '3d print', '3d printable']],
    [/\bresum(ir|o|idor)( de| o)? (textos?|artigos?|videos?|livros?)\b|\bsummari[sz]e (text|article|video)s?\b/, ['summarize', 'summarizer', 'summary', 'summaries', 'summarization']],
    [/\b(gerador de|gerar|criar) senhas?\b|\bpassword generators?\b/, ['password generator', 'generate passwords', 'password managers']],
    [/\bassinaturas? de e-?mails?\b|\be-?mail signatures?\b/, ['email signature', 'email signatures']],
    [/\bbloquear (sites|apps|aplicativos|distracoes)\b|\b(site|app|website) blockers?\b/, ['app blockers', 'block sites', 'block websites', 'website blocker', 'site blocker', 'block distracting']],
    [/\b(controle|controlar|planilha) (de )?(gastos|despesas|financeiro|financas)\b|\b(financas|orcamento) (pessoais|pessoal|domestico|familiar)\b|\b(expense tracker|personal finance)s?\b/, ['personal finance', 'budgeting', 'expense tracker', 'expense tracking', 'expenses', 'budget']],
    [/\bjogos? (gratis|gratuitos?)\b|\bfree games?\b/, ['free games', 'free game', 'open source games']],
    [/\bcursos? de (programacao|codigo)\b|\baprender (a )?programa(r|cao)\b|\blearn (to code|programming)\b|\bprogramming courses?\b/, ['developer learning', 'learn to code', 'learn programming', 'programming courses', 'coding courses']],
    [/\brecupera(r|cao) (de )?(arquivos?|dados|fotos?)( apagad[oa]s?| deletad[oa]s?| perdid[oa]s?)?\b|\b(file|data) recovery\b/, ['file recovery', 'data recovery', 'recover deleted', 'undelete']],
    [/\blimp(ar|eza|ador) (de |do |o |meu )?(pc|computador|windows|disco)\b|\b(pc|disk) clean(er|up)\b/, ['disk cleaner', 'disk cleanup', 'system cleaner', 'pc cleaner', 'disk cleaning', 'junk files', 'bleachbit']],
    [/\b(acesso|area de trabalho|desktop|controle) remot[oa]\b|\bacessar (o )?(pc|computador) (de longe|remot\w+)\b|\bremote (desktop|access)\b/, ['remote desktop', 'remote access', 'remote control', 'teamviewer']],
    [/\b(transferir|transferencia|enviar|mandar|compartilhar) (de )?arquivos?( grandes?)?\b|\bfile (transfer|sharing)\b/, ['file transfer', 'file sharing', 'share files', 'send files', 'wetransfer']],
    [/\b(agendar|agendador de|programar) (posts?|postagens|publicac(ao|oes)|redes sociais)\b|\b(schedule posts|social media (scheduler|manager|management))\b/, ['schedule posts', 'social media management', 'social media scheduling', 'social media scheduler', 'scheduling posts', 'hootsuite']],
    [/\b(monitor(ar)?|acompanhar|comparar|comparador|historico) (de )?precos?\b|\bprice (track(er|ing)|histor(y|ies)|comparison)\b/, ['price tracker', 'price tracking', 'price history', 'price monitoring', 'camelcamelcamel']],
    [/\b(tirar |captura de |capturar )?(print|tela)s? (da|de|do) (tela|site|pagina)\b|\b(captura|capturar|print) (de |da |a )?tela\b|\bscreenshots?\b/, ['screenshot', 'screenshot tools', 'screen capture']],
  ];
  const PDF_KIT = new Set(['merge', 'combine', 'join', 'split', 'compress', 'compressor', 'sign', 'signature', 'edit', 'editor']);
  // onde o termo aparece: 1 = palavra inteira · .8 = começo de palavra ("record" em "recorder") · .4 = no meio ("pdf" em "ihatepdf")
  const AN = /[a-z0-9]/;
  function level(h, w) {
    let best = 0;
    for (let i = h.indexOf(w); i >= 0; i = h.indexOf(w, i + 1)) {
      if (i && (AN.test(h[i - 1]) || (h[i - 1] === '-' && w.includes(' ')))) {   // "hosting tools" não é "self-hosting tools"
        best = best || .4; continue; }
      const e = h[i + w.length];
      if (!e || !AN.test(e) || (e === 's' && !AN.test(h[i + w.length + 1] || ''))) return 1;
      best = .8;
    }
    return best;
  }
  // o que foi digitado casa até no meio da palavra; sinônimo só casa no começo (e, se curto, só inteiro):
  // "ad" não acha "download", "sheet" não acha "cheatsheet"
  const hit = (h, g) => {
    let best = 0;
    for (const m of g) {
      if (!h.includes(m.w)) continue;
      const l = level(h, m.w);
      if (l >= (m.lit && ALT_INTENT ? 1 : m.lit ? (m.w.length > 2 ? .4 : .8) : m.w.length > 3 ? .8 : 1)) best = Math.max(best, m.lit ? l : l * .85);
      if (best === 1) break;
    }
    return best;
  };
  const ALT_Q = /(^|\s)(alternativa|alternativas|substituto|substitutos|parecido|semelhante|concorrente|alternative|alternatives|replacement|instead|versus)(\s|$)/;
  // consulta → grupos de termos; o item casa quando cada grupo casa com pelo menos um termo
  function parseQuery(q) {
    // "bloqueador de anúncios" / "ad blocker" é um assunto só; palavra por palavra vinham bloqueadores de chamada
    const q0 = norm(q).replace(/\b(bloque\w+ (de )?(anuncio|propaganda)s?|ads?[ -]?block\w*)\b/g, 'adblock');
    // assunto conhecido vira o marcador §n; o que sobrar da frase continua valendo como filtro. "alternativa a X" fala de um app, não de um assunto
    const phr = ALT_Q.test(q0) ? q0 : TOPICS.reduce((s, [re], i) => s.replace(re, ` §${i} `), q0);
    const raw = phr.split(/\s+/).filter(Boolean);
    let toks = raw.filter(w => !STOP.has(w));
    if (!toks.length) toks = raw;
    const pdf = toks.includes('pdf');
    return toks.map(w => {
      if (w[0] === '§' && TOPICS[w.slice(1)]) return TOPICS[w.slice(1)][1].map(s => ({ w: s, lit: false }));
      // plural e feminino caem na mesma entrada: "remotas" → "remoto"
      const one = w.replace(/s$/, ''), key = [w, one, one.replace(/a$/, 'o')].find(k => Object.hasOwn(PTEN, k)), pt = key ? PTEN[key] : null;
      const lit = !pt || pt.includes(w);   // palavra só do português ("som") não casa no meio das inglesas ("awesome")
      const syn = new Set([w, ...(pt || [])]);
      if (w.length > 4 && w.endsWith('s') && !w.endsWith('ss')) syn.add(w.slice(0, -1));
      [...syn].forEach(s => Object.hasOwn(EN, s) && EN[s].forEach(e => syn.add(e)));
      if (pdf && [...syn].some(s => PDF_KIT.has(s))) syn.add('pdf toolkits');
      return [...syn].map(s => ({ w: s, lit: s === w && lit }));
    });
  }
  // dedup na exibição: a mesma URL aparece em várias seções do FMHY; mantém a primeira (melhor ranqueada)
  const normUrl = u => String(u || '').toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/#.*$/, '').replace(/\/+$/, '');
  const uk = x => (x.uk ||= x.kind + (normUrl(x.url) || x.id));
  function dedup(items) {
    const seen = new Set(), out = [];
    for (const x of items) { const k = uk(x); if (seen.has(k)) continue; seen.add(k); out.push(x); }
    return out;
  }
  // conta do mesmo jeito que a lista mostra (sem repetidos), para abas, índice e título nunca discordarem
  function tally(ok) {
    const seen = new Set(), out = { t: 0, r: 0, cats: {} };
    for (const x of ITEMS) {
      if (!ok(x)) continue;
      const k = uk(x), kc = x.cat + '|' + k;
      if (!seen.has(k)) { seen.add(k); out[x.kind]++; }
      if (!seen.has(kc)) { seen.add(kc); (out.cats[x.cat] ||= { t: 0, r: 0 })[x.kind]++; }
    }
    return out;
  }

  // ── salvos (migra as listas antigas de favoritos) ──────────────────────────
  const KEY = 'toolbox.saved';
  let saved = new Set();
  try {
    saved = new Set(JSON.parse(localStorage.getItem(KEY) || 'null') || [
      ...JSON.parse(localStorage.getItem('toolFavs') || '[]').map(id => 't:' + id),
      ...JSON.parse(localStorage.getItem('favs') || '[]').map(n => 'r:' + n),
    ]);
  } catch {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify([...saved])); } catch {} $('savedN').textContent = saved.size; };

  // ── estado (espelhado na URL) ──────────────────────────────────────────────
  const S = { q: '', type: 'all', cat: '', sec: '', sub: '', sort: 'rec', pick: false, fav: false, lang: '', lic: '', st: '', only: '', open: null, list: null, why: '' };
  // lista compartilhada: os ids vão no próprio link (?list=), em base64url, sem servidor nem conta
  const encList = ids => btoa(String.fromCharCode(...new TextEncoder().encode(ids.join('\n')))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const decList = s => { try { return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))).split('\n').map(id => BY_ID.get(id)?.id).filter(Boolean); } catch { return null; } };
  let LIST = new Set();
  function readURL() {
    const p = new URLSearchParams(location.search);
    S.q = p.get('q') || ''; S.type = ['tools', 'repos'].includes(p.get('type')) ? p.get('type') : 'all';
    S.cat = CATS.includes(p.get('cat')) ? p.get('cat') : '';
    [S.sec, S.sub = ''] = (p.get('sec') || '').split(' › '); if (p.get('sub')) S.sub = p.get('sub');
    S.sort = ['rec', 'name', 'stars', 'recent'].includes(p.get('sort')) ? p.get('sort') : 'rec';
    S.pick = p.get('pick') === '1'; S.fav = p.get('fav') === '1';
    S.list = p.get('list') ? decList(p.get('list')) : null; LIST = new Set(S.list || []);
    S.lang = p.get('lang') || ''; S.lic = p.get('lic') || ''; S.st = p.get('st') || p.get('status') || '';
    S.only = (p.get('only') || p.get('cost') || '').split(',').filter((k, i, a) => FACETS[k] && a.indexOf(k) === i).join(',');   // ?cost= é de links antigos
    S.why = CAUSES.some(c => c.id === p.get('why')) ? p.get('why') : '';
    const open = p.get('open') || (p.get('tool') && 't:' + p.get('tool')) || (p.get('repo') && 'r:' + p.get('repo'));
    S.open = BY_ID.get(open)?.id || null;
    if ((p.get('repo') || repoFilters()) && S.type === 'all') S.type = 'repos';   // linguagem, licença e situação só existem na aba Projetos
    if (S.type !== 'repos') S.lang = S.lic = S.st = ''; else S.only = '';   // preço e cadastro só existem para ferramentas; projeto é sempre código aberto
  }
  function writeURL(replace) {
    const p = new URLSearchParams();
    if (S.q) p.set('q', S.q); if (S.type !== 'all') p.set('type', S.type); if (S.cat) p.set('cat', S.cat);
    if (S.sec) p.set('sec', S.sec); if (S.sub) p.set('sub', S.sub); if (S.sort !== 'rec') p.set('sort', S.sort);
    if (S.pick) p.set('pick', '1'); if (S.fav) p.set('fav', '1'); if (S.list) p.set('list', encList(S.list));
    if (S.lang) p.set('lang', S.lang); if (S.lic) p.set('lic', S.lic); if (S.st) p.set('st', S.st);
    if (S.only) p.set('only', S.only);
    if (S.why) p.set('why', S.why);
    if (S.open) p.set('open', S.open);
    if (I18N.lang !== 'en') p.set('l', I18N.lang);   // link compartilhado abre no mesmo idioma
    const url = p.toString() ? `?${p}` : location.pathname;
    replace ? history.replaceState(S.open ? history.state : null, '', url) : history.pushState(S.open ? { painel: true } : null, '', url);
  }

  // ── filtro e ordem ─────────────────────────────────────────────────────────
  let words = [], HL = null, ALT_INTENT = false, QID = 0, LOOSE = false;
  let PART = '';   // o tipo que ainda está chegando ('t' ou 'r'), quando a página já mostra o outro; vazio = base inteira
  // casa com a busca? guardado por consulta: a página pergunta isso três vezes por item (lista, índice e abas)
  function textMatch(x) {
    if (!words.length) return true;
    if (x._qid === QID) return x._ok;
    x._qid = QID;
    // intenção "alternativa a X": tira o próprio X dos resultados (o nome bate, mas ele não substitui nada)
    return x._ok = words.every(g => hit(x.hay, g)) && !(ALT_INTENT && words.every(g => hit(x.nn, g)) && !words.every(g => hit(x.ahay, g)));
  }
  // relevância do texto: app que substitui o buscado > nome > palavra-chave > seção > descrição
  const COMMUNITY = /^https?:\/\/(www\.|old\.)?(reddit\.com|discord\.(gg|com\/invite)|t\.me)\//i;
  function relevance(x) {
    if (!words.length) return 0;
    const q = norm(S.q).trim(), avg = f => words.reduce((s, g) => s + f(g), 0) / words.length;
    if (ALT_INTENT) return words.every(g => hit(x.ahay, g)) ? 100 : avg(g => hit(x.shay, g)) * 20;
    // substituto direto: a lista "substitui" tem o próprio app buscado ("excel" → "Microsoft Excel"), não só uma palavra em comum
    const alts = (x.alt || []).map(norm), bare = a => a.replace(/^(adobe|microsoft|apple) /, '');
    const exact = alts.some(a => a === q || bare(a) === q);
    const direct = exact || (words.length === 1 && alts.some(a => words[0].some(m => a === m.w)));
    const inName = g => Math.max(hit(x.nn, g), g.some(m => m.w.length > (m.lit ? 2 : 4) && x.nn.includes(m.w)) ? .8 : 0);   // "BentoPDF", "NextCloud"
    let r = avg(g => Math.max(direct ? 90 : 45 * hit(x.ahay, g), 80 * inName(g), 70 * hit(x.khay, g), 55 * hit(x.shay, g), 45 * hit(x.hay, g))
      + 10 * hit(x.shay, g) + 5 * hit(x.hay, g));
    if (x.nn === q || x.nn.split('/')[1] === q) r += 60;                 // o próprio app buscado
    else if (exact) r += 30;
    if (COMMUNITY.test(x.url)) r -= 40;                                  // fórum ou grupo sobre o assunto, não a ferramenta
    return r;
  }
  const repoFilters = () => S.lang || S.lic || S.st;
  // ── preço e cadastro: só o que está escrito na base ou nas fichas das tarefas (tasks.js). Sem informação, a ferramenta fica de fora ──
  // ── perfil: as respostas às perguntas da Helena (quiz.js). Fica só neste navegador; muda a ordem das coisas, nunca esconde ferramenta ──
  const CAUSES = window.CAUSES || [];   // listas pelas premissas do site (causes.js); ?why=
  const PRO_KEY = 'toolbox.profile';
  let PRO = {}; try { PRO = JSON.parse(localStorage.getItem(PRO_KEY) || 'null') || {}; } catch {}
  // perfil estragado ou de uma versão antiga: vale só o que o site entende
  { const one = (v, l) => l.includes(v) ? v : undefined, p = PRO && typeof PRO === 'object' ? PRO : {}, level = one(p.level, ['ready', 'ai', 'code']);
    PRO = { skip: p.skip, simple: p.simple, goal: one(p.goal, ['now', 'swap', 'build', 'browse']), level, topics: Array.isArray(p.topics) ? p.topics : [], weight: one(p.weight, ['cost', 'account', 'data', 'easy']) || (level && 'cost') }; }
  const savePro = p => { PRO = p; try { localStorage.setItem(PRO_KEY, JSON.stringify(p)); } catch {} };
  const TOPIC = {   // assunto escolhido -> categorias da biblioteca e tarefas conferidas (grupo ou id em tasks.js)
    image: [['Image & Design'], ['imagem']], video: [['Video'], ['video']], sound: [['Audio'], ['som']], study: [['Learning'], ['estudo']],
    work: [['Business', 'Text & Writing', 'Files & PDF'], ['trabalho', 'texto']], code: [['Developer', 'AI', 'Game dev'], ['codigo', 'programar', 'ia-local', 'site-proprio', 'diagrama', 'ia', 'remoto']], privacy: [['Privacy & Security'], ['seguranca']],
  };
  const topics = () => (PRO.topics || []).filter(k => TOPIC[k]);
  const catsForMe = () => {   // só os blocos da home; a lista de categorias fica sempre de A a Z
    if (!PRO.level) return CATS;
    const mine = topics().flatMap(k => TOPIC[k][0]), extra = { ai: ['AI'], code: ['Developer'] }[PRO.level] || [], last = PRO.level === 'ready' ? ['Developer', 'Game dev'] : [];
    const first = [...new Set([...mine, ...extra])];
    return [...first, ...CATS.filter(c => !first.includes(c) && !last.includes(c)), ...last.filter(c => !first.includes(c))];
  };
  const facetOrder = () => [...new Set([...({ account: ['free-access'], data: ['open', 'server'], easy: ['simple'] }[PRO.weight] || []),
    ...({ ready: ['simple', 'free-access', 'mobile', 'web'], ai: ['web', 'open', 'server'], code: ['open', 'server', 'linux'] }[PRO.level] || []), ...Object.keys(FACETS)])]
    .filter(k => k !== 'server' || PRO.level === 'ai' || PRO.level === 'code');
  // quem usa o que já vem pronto começa a busca com "Sem coisa técnica" ligado, à vista; desligou uma vez, fica desligado
  let AUTO = false;
  const withProfile = patch => {
    // uma lista (?why=) ocupa a página sozinha: buscar ou filtrar sai dela, e abrir uma sai da busca
    if (patch.why) return { q: '', type: 'all', cat: '', sec: '', sub: '', pick: false, fav: false, list: null, only: '', open: null, ...patch };
    if (Object.keys(patch).some(k => k !== 'open')) patch = { ...patch, why: '' };
    // apagou a busca que começou com "Sem coisa técnica" ligado: volta ao começo, não a uma lista de 7 mil ferramentas
    if ('q' in patch && !patch.q && !('only' in patch) && S.q && S.only === 'simple' && PRO.level === 'ready' && !S.cat && S.type === 'all') { AUTO = false; return { ...patch, only: '' }; }
    const start = PRO.level === 'ready' && PRO.simple !== false && browsing() && (patch.q || patch.cat || patch.type === 'tools') && !patch.only && patch.type !== 'repos' && !patch.fav && !patch.list && !patch.pick && !patch.open;
    if (start) AUTO = true; else if ('only' in patch) AUTO = false;
    return start && !['Developer', 'Game dev'].includes(patch.cat) && !TECH_SEC.has(patch.sec) ? { ...patch, only: 'simple' } : patch;
  };
  // tarefas conferidas dos assuntos escolhidos, um de cada por vez; primeiro as que já atendem ao que mais pesa para a pessoa
  const myTasks = (max = 6) => {
    const at = { account: 2, easy: 4 }[PRO.weight] ?? (PRO.level === 'ready' ? 4 : -1), ok = x => at < 0 || x.o[0][4]?.[at] === '1' ? 0 : 1;
    const pools = (topics().length ? topics() : ['work', 'image', 'privacy']).map(k => TOPIC[k][1].flatMap(g => TASKS.filter(x => (x.g === g || x.id === g) && !(PRO.level === 'code' && x.id === 'programar'))).sort((a, b) => ok(a) - ok(b)));
    const out = []; for (let i = 0; out.length < max && i < 12; i++) for (const p of pools) if (p[i] && out.length < max && !out.includes(p[i])) out.push(p[i]);
    return out;
  };
  // botões acima dos resultados: podem ser combinados (a ferramenta precisa atender a todos)
  const FACETS = { mobile: 'on.mobile', windows: 'on.windows', mac: 'on.mac', linux: 'on.linux', web: 'on.web', simple: 'on.simple', 'free-access': 'cost.noacc', open: 'cost.open', server: 'on.server', paid: 'cost.paid', account: 'cost.acc', clear: 'flag.hide' };
  const PAID = /^(free & )?paid$|^freemium$|\bfree plan\b|^~?\$[\d.]+( |$)(?!account)/i;
  const PAID_TASK = /\bpaid\b(?! sites)|\bfree plan\b|\bpay for\b/i;
  const NO_ACC = /\b(no|without)( an?| any)? (sign-?\s?up|signup|accounts?\b|registration|log-?in)/i;
  const ACC = /^((google|meta|microsoft) )?(sign-?up|log-?in)( with phone #| or phone # required)?$|^requires? (sign-?up|email|phone)(?! for)|^(signup|account|username|microsoft login) required$|^invite required|^x for signup$|^limited registration$|^requires library card$/i;
  const CODE = /^https?:\/\/(www\.)?(github\.com|gitlab\.com|codeberg\.org)\/[^/]+\/[^/]+/i;
  let KNOWN = null;
  function taskFacts() {
    KNOWN = new Map();
    for (const o of (window.TASKS || []).flatMap(k => k.o)) {
      const f = KNOWN.get(normUrl(o[1])) || {};
      if (PAID_TASK.test(o[2][0] + ' ' + o[3][0])) f.paid = true;
      if (o[4][2] !== '?') f.free = o[4][2] === '1';
      if (o[4][0] === '1') f.mobile = true;
      if (o[4][1] === '1') f.web = true;   // "sem instalar"
      f.task = true;
      KNOWN.set(normUrl(o[1]), f);
    }
  }
  function hasCost(x, cost) {
    if (x.kind === 'r') return cost === 'open';
    if (!KNOWN) taskFacts();
    const f = KNOWN.get(normUrl(x.url)) || {}, txt = [...x.tags, x.en || x.desc], cloud = x.sub === 'Cloud Storage' && x.tags.length > 0;
    if (cost === 'open') return x.oss || x.via === 'awesome-selfhosted' || CODE.test(x.url);
    if (cost === 'paid') return !!f.paid || txt.some(g => PAID.test(g));
    const free = f.free ?? (txt.some(g => NO_ACC.test(g)) || null);
    return cost === 'free-access' ? free === true : free !== true && (free === false || cloud || x.tags.some(g => ACC.test(g)));
  }
  // ── onde funciona: só com sinal claro (nota de plataforma, seção do sistema, "para Windows e Mac", ficha da tarefa). "Android" solto no texto não basta ──
  const OS = 'windows(?: ?1[01](?:/11)?)?|mac ?os(?: ?x)?|macs?|osx|(?:gnu/)?linux|android|ios|iphone|ipad(?:os)?|web';
  const OS_LIST = new RegExp(`^(?:for )?(?:all platforms|(?:${OS}|docker|bsd|freebsd|chromeos))(?:\\s*[,/+&]\\s*(?:${OS}|docker|bsd|freebsd|chromeos))*$`, 'i');
  const OS_JOIN = new RegExp(`\\b(?:${OS})(?:(?:\\s*[,、/+&]\\s*(?:and |or )?|\\s+(?:and|or)\\s+)(?:${OS})\\b)+`, 'gi');
  const OS_FOR = new RegExp(`\\b(?:for|on)\\s+(?:${OS})\\b|\\b(?:${OS})\\s+(?:menu bar |desktop |native )?(?:app|client)\\b`, 'gi');
  const DEV_TALK = /\b(librar(y|ies)|frameworks?|sdk|parser|roadmap|emulat\w*|api|toolkit|reverse|pentest\w*|apks?|develop\w*|components?|themes?|awesome|guides?|vulnerab\w*|control\w*|mirror\w*)\b/i;
  const IN_WEB = /\b(runs?|works?|works entirely|right|directly|entirely|fully|locally) in (the|your|a) (web )?browser\b|\bbrowser-based\b|\bno install(ation|s)?\b/i;
  const TECH = /\b(cli|command[- ]line|terminal|docker|kubernetes|k8s|self-?host\w*|apis?|sdk|librar(y|ies)|frameworks?|npm|devops|compiler)\b/i;
  const TECH_SEC = new Set(['Tool repos', 'Self-hosted', 'Linux Tools', 'Android Device', 'Cybersecurity Tools', 'Hosting Tools', 'Web Development', 'Developer Learning', 'Developer Tools', 'Web Dev Tools', 'IDEs / Code Editors', 'Media Servers', 'Unix-Like', 'Proxy', 'AI Benchmarks']);
  const addOS = (f, txt) => {
    if (/windows/i.test(txt)) f.windows = true;
    if (/\bmac|\bosx/i.test(txt)) f.mac = true;
    if (/linux/i.test(txt)) f.linux = true;
    if (/android|\bios|iphone|ipad/i.test(txt)) f.mobile = true;
    if (/\bweb\b/i.test(txt)) f.web = true;
    if (/all platforms/i.test(txt)) f.windows = f.mac = f.linux = f.mobile = true;
  };
  function facets(x) {
    if (x._f) return x._f;
    const f = x._f = {};
    for (const k of ['paid', 'open', 'free-access', 'account']) if (hasCost(x, k)) f[k] = true;
    if (!x.flags.length) f.clear = true;
    if (x.kind === 'r') return f;
    const known = KNOWN.get(normUrl(x.url)) || {}, desc = x.en || x.desc, all = [desc, ...x.tags, x.sub].join(' | ');
    for (const g of [...x.tags, desc]) if (OS_LIST.test(g.trim())) addOS(f, g);
    for (const g of x.tags) if (/^web-based$/i.test(g)) f.web = true; else if (/^(ios [\d.]+ & above|android app|rooted android)$/i.test(g)) f.mobile = true;
    if (/^Android (Tools|Camera)$/.test(x.section) || (x.section === 'iOS Tools' && !/Jailbreak|Sideload/.test(x.sub)) || x.sub === 'Emulators on Android') f.mobile = true;
    if (/^Mac (Apps|Tools)$/.test(x.section)) f.mac = true;
    if (/^Linux (Apps|Tools)$/.test(x.section)) f.linux = true;
    if (!DEV_TALK.test(desc)) for (const re of [OS_JOIN, OS_FOR]) for (const m of desc.match(re) || []) addOS(f, m.replace(/\bweb\b/gi, ''));
    const hosted = x.via === 'awesome-selfhosted' || /self-?host/i.test(all);
    if (hosted) f.server = true;
    if (!hosted && (/^Online |^Browser Editors/.test(x.sub) || IN_WEB.test(desc))) f.web = true;
    if (known.mobile) f.mobile = true;
    if (known.web) f.web = true;
    // sem coisa técnica: fora programação, servidor próprio, linha de comando e o que só existe como página de código
    if (known.task || x.pick && !hosted && !CODE.test(x.url) && !TECH_SEC.has(x.section) && !['Developer', 'Game dev'].includes(x.cat)) f.simple = !TECH.test(desc) || !!known.task;
    else f.simple = !['Developer', 'Game dev'].includes(x.cat) && !TECH_SEC.has(x.section) && !hosted && !CODE.test(x.url) && !/Jailbreak|Sideload/.test(x.sub) && !TECH.test(all);
    return f;
  }
  const onlyOn = () => S.only ? S.only.split(',') : [];
  const passes = x => { const f = facets(x); return onlyOn().every(k => f[k]); };
  function facetBar(list) {
    if (S.type === 'repos' || S.list) return '';
    const on = onlyOn(), n = {};
    for (const x of list) { const f = facets(x); for (const k in f) if (f[k]) n[k] = (n[k] || 0) + 1; }
    // só aparece o que muda alguma coisa: nem os vazios, nem os que valem para todos os resultados
    const show = [...new Set([...facetOrder(), ...on])].filter(k => on.includes(k) || (k !== 'account' && n[k] && n[k] < list.length));
    return show.length ? `<div class="chips facets" role="group" aria-label="${t('on.label')}">${show.map(k => `<button class="chip" data-only="${k}" aria-pressed="${on.includes(k)}">${t(FACETS[k])}${on.includes(k) ? '<span class="n" aria-hidden="true">×</span>' : `<span class="n">${num(n[k])}</span>`}</button>`).join('')}</div>` : '';
  }
  const browsing = () => !S.why && !S.q && !S.cat && !S.pick && !S.fav && !S.list && S.type === 'all' && !S.only && !repoFilters();
  function matches(x, ignoreType, ignoreCost) {
    if (PART && x.kind === PART) return false;
    if (!ignoreType && S.type === 'tools' && x.kind !== 't') return false;
    if (!ignoreType && S.type === 'repos' && x.kind !== 'r') return false;
    if (S.cat && x.cat !== S.cat) return false;
    if (S.sec && x.section !== S.sec) return false;
    if (S.sub && x.sub !== S.sub) return false;
    if (S.pick && !(x.mine || x.pick || (x.kind === 'r' && x.rating === 'High'))) return false;
    if (S.fav && !saved.has(x.id)) return false;
    if (S.list && !LIST.has(x.id)) return false;
    if (S.only && !ignoreCost && !passes(x)) return false;
    if (x.kind === 'r') {
      if (S.lang && x.lang !== S.lang) return false;
      if (S.lic === 'commercial' && !COMMERCIAL.has(x.license)) return false;
      if (S.st === 'alive' && x.archived) return false;
      if (S.st === 'active' && ageDays(x.pushed) > 90) return false;
      if (S.st !== 'all' && x.archived) return false;   // arquivados escondidos por padrão; "Incluir arquivados" (all) mostra
    } else if (repoFilters() && S.type === 'repos') return false;
    return textMatch(x);
  }
  function order(list) {
    // numa busca, a escolha pessoal pesa um pouco menos (80%): ajuda a desempatar e não passa na frente do que foi pedido
    list.forEach(x => { x._r = words.length ? relevance(x) + x.score * .8 : x.score; });
    const by = {
      rec: (a, b) => b._r - a._r || a.ord - b.ord,
      name: (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
      stars: (a, b) => (b.stars ?? -1) - (a.stars ?? -1) || b._r - a._r,
      recent: (a, b) => (b.pushed || '').localeCompare(a.pushed || '') || b._r - a._r,
    }[S.sort];
    return list.sort(by);
  }
  // destaca as palavras da busca no texto sem acento e devolve o texto original: "edicao" marca "edição", e "amp" não quebra o "&"
  const tidy = s => String(s).replace(/`/g, '');
  const hl = raw => {
    const s = tidy(raw); if (!HL) return esc(s);
    let flat = '', out = '', end = 0, i = 0; const at = [];
    for (const c of s) { for (const k of norm(c)) { flat += k; for (let j = 0; j < k.length; j++) at.push(i); } i += c.length; }
    at.push(s.length);
    for (const m of flat.matchAll(HL)) { const a = at[m.index], b = at[m.index + m[0].length]; if (b <= a || a < end) continue; out += esc(s.slice(end, a)) + `<mark>${esc(s.slice(a, b))}</mark>`; end = b; }
    return out + esc(s.slice(end));
  };
  // ── cartões ────────────────────────────────────────────────────────────────
  const saveBtn = x => `<button class="save" data-save="${esc(x.id)}" aria-pressed="${saved.has(x.id)}" aria-label="${saved.has(x.id) ? t('card.unsave') : t('card.save')} ${esc(x.name)}">${saved.has(x.id) ? '★' : '☆'}</button>`;
  const avatar = (name, size) => `<span class="ico avatar" style="width:${size}px;height:${size}px"><img src="https://github.com/${esc(name.split('/')[0])}.png?size=${size * 2}" alt="" loading="lazy" width="${size}" height="${size}"></span>`;
  // em português compara também o texto original (x.en): a tradução da descrição pode não sair igual à do assunto
  const showDesc = x => x.desc && [x.desc, x.en].every(d => !d || ![x.sub || '', x.sub ? I18N.topic(x.sub) : '', x.section, secName(x.section)].some(s => norm(d) === norm(s)));
  // nuvem: na FMHY as notas são "prazo para apagar a conta grátis sem uso / menor preço em US$ por TB ao mês (plano)".
  // sozinhas não dizem nada, então o cartão e o painel explicam (o plano só aparece no painel)
  const note = (x, tg, full) => {
    if (x.sub !== 'Cloud Storage') return tagName(tg);
    if (tg === 'Forever') return t('cloud.never');
    const d = /^(\d+ (?:Years?|Months?))(?: \(Inactive\))?$/.exec(tg);
    if (d) return t('cloud.idle', { n: I18N.lang === 'pt' ? tagName(d[1]) : d[1].toLowerCase() });
    const p = /^(~?)\$([\d.]+)(?: \((.+)\)| for (.+))?$/.exec(tg);
    if (!p) return tagName(tg);
    return t('cloud.price', { c: p[1] && t('cloud.about'), p: I18N.lang === 'pt' ? p[2].replace('.', ',') : p[2] }) + (full && (p[3] || p[4]) ? ` (${p[3] || p[4]})` : '');
  };
  function card(x) {
    if (x.kind === 't') {
      // "substitui X" é o que responde "serve pro que eu uso?" → sobe pra logo abaixo do nome.
      // a descrição só aparece quando acrescenta algo (não repete a subseção/seção já mostrada no topo).
      return `<article class="card t${x.id === S.open ? ' sel' : ''}" data-open="${esc(x.id)}">
        <div class="c-top">${icon(x.url, x.name, 28)}<span class="c-kind kind">${esc(x.sub ? I18N.topic(x.sub) : secName(x.section))}</span>${saveBtn(x)}</div>
        ${x.pick ? `<span class="stamp" data-tip="${esc(t('tip.picked'))}">${pickT()}</span>` : ''}
        <h3 class="c-name"><a href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">${hl(x.name)}</a></h3>
        ${x.alt.length ? `<p class="c-alt">${t('card.alt', { x: '<b>' + x.alt.slice(0, 2).map(hl).join(', ') + '</b>' })}</p>` : ''}
        ${showDesc(x) ? `<p class="c-desc">${hl(x.desc)}</p>` : ''}
        <div class="c-meta">${x.flags.map(k => `<span class="flag">${t('flag.' + k)}</span>`).join('')}${x.mine ? `<span class="mine">${t('card.mine')}</span>` : ''}${x.starred ? `<span>${t('card.fmhy')}</span>` : ''}${cardTags(x).map(tg => `<span class="tg">${hl(note(x, tg))}</span>`).join('')}</div>
        <button class="c-hit" data-open="${esc(x.id)}" aria-label="${t('card.open')} ${esc(x.name)}"></button>
      </article>`;
    }
    const [h, hlabel] = health(x), [owner, repo] = x.name.split('/');
    return `<article class="card r${x.archived ? ' dim' : ''}${x.id === S.open ? ' sel' : ''}" data-open="${esc(x.id)}">
      <div class="c-top">${avatar(x.name, 28)}<span class="c-kind kind r">${esc(x.lang === 'Javascript' ? 'JavaScript' : x.lang)}, ${esc(secName(x.section))}</span>${saveBtn(x)}</div>
      <h3 class="c-name"><a href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener"><span style="color:var(--muted);font-weight:400">${hl(owner)}/</span>${hl(repo)}</a></h3>
      <p class="c-desc">${hl(x.desc || t('card.noDesc'))}</p>
      <div class="c-meta">${x.mine ? `<span class="mine">${t('card.mine')}</span>` : ''}<span>${tip('★ ' + fmtK(x.stars), 'tip.stars')}</span><span>${tip(t('card.days', { n: x.days }), 'tip.trending')}</span><span>${esc(x.license === 'NOASSERTION' ? (I18N.lang === 'pt' ? 'Desconhecida' : 'Unknown') : x.license || t('card.noLic'))}</span><span><i class="dot ${h}"></i>${hlabel}</span></div>
      <button class="c-hit" data-open="${esc(x.id)}" aria-label="${t('card.open')} ${esc(x.name)}"></button>
    </article>`;
  }
  function repoRow(x, i) {
    const [owner, repo] = x.name.split('/');
    return `<li><div class="row" role="button" tabindex="0" data-open="${esc(x.id)}">
      ${avatar(x.name, 28)}
      <span><span class="r-name"><small>${esc(owner)}/</small>${esc(repo)}</span>
      <span class="r-desc">${esc(x.desc || t('card.noDesc'))}</span>
      <span class="r-meta">★ ${fmtK(x.stars)}, ${t('card.days', { n: x.days })}, ${esc(x.lang === 'Javascript' ? 'JS' : x.lang)}</span></span></div></li>`;
  }

  // ── índice lateral ─────────────────────────────────────────────────────────
  // casa com a busca e os filtros atuais, menos a categoria/seção (pra poder trocar de categoria pela lateral)
  function matchNoCat(x) {
    if (PART && x.kind === PART) return false;
    if (S.type === 'tools' && x.kind !== 't') return false;
    if (S.type === 'repos' && x.kind !== 'r') return false;
    if (S.pick && !(x.mine || x.pick || (x.kind === 'r' && x.rating === 'High'))) return false;
    if (S.fav && !saved.has(x.id)) return false;
    if (S.list && !LIST.has(x.id)) return false;
    if (S.only && !passes(x)) return false;
    if (x.kind === 'r') {
      if (S.lang && x.lang !== S.lang) return false;
      if (S.lic === 'commercial' && !COMMERCIAL.has(x.license)) return false;
      if (S.st === 'alive' && x.archived) return false;
      if (S.st === 'active' && ageDays(x.pushed) > 90) return false;
      if (S.st !== 'all' && x.archived) return false;
    } else if (repoFilters() && S.type === 'repos') return false;
    return textMatch(x);
  }
  function renderIndex() {
    const counts = {}; let total = 0;
    const N = homeNow() ? { t: HOME.counts.tools, r: HOME.counts.repos, cats: HOME.counts.cats } : tally(matchNoCat);
    total = N.t + N.r; CATS.forEach(c => { const n = N.cats[c]; if (n) counts[c] = n.t + n.r; });
    const ct = n => PART && !homeNow() ? '' : num(n);   // com metade da base, o total ainda não é conhecido
    $('index').innerHTML = `<h2>${t('idx.title')}</h2><ol>
      <li><button data-cat="" aria-current="${!S.cat}"><span>${t('idx.all')}</span><span class="ct">${ct(total)}</span></button></li>` +
      CATS.filter(c => counts[c]).map(c => `<li${c === MISC ? ' class="misc"' : ''}><button data-cat="${esc(c)}" aria-current="${S.cat === c}"><span>${esc(catName(c))}</span><span class="ct">${ct(counts[c])}</span></button></li>`).join('') + '</ol>';
    // celular: a faixa rola de lado; a categoria aberta fica à vista
    const ol = $('index').querySelector?.('ol'), on = ol?.querySelector('[aria-current="true"]');
    if (on && S.cat && ol.scrollWidth > ol.clientWidth) ol.scrollLeft = on.getBoundingClientRect().left - ol.getBoundingClientRect().left - 12;
  }

  // ── respostas por tarefa: "preciso de X → uso Y" ──────────────────────────
  // tasks.js (120 tarefas com ponto fraco e atributos) lido por ask.js; answers.js completa com casos mais específicos.
  // Sem certeza, não responde: a página diz isso e mostra os resultados
  const ANS = window.ANSWERS || [], TASKS = window.TASKS || [], PT = I18N.lang === 'pt', tr = v => v ? v[PT ? 1 : 0] : '';
  const low = s => /^[A-ZÀ-Ý][a-zà-ÿ]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
  const fromAns = a => ({ task: { id: 'a-' + a.id, t: a.task.map(low), o: [a.first, ...a.alts].map(o => [o.name, o.url, o.note || null, null, '????']) }, option: null, asks: [], more: a.more || a.q[0] });
  // "editar foto sem conta": o pedido escolhe a ferramenta; a busca da biblioteca usa só o assunto
  const plain = q => { const r = ASK.understand(q); return r.asks.length && r.rest ? r.rest : q; };
  function answerFor() {
    if (!S.q || S.cat || S.fav || S.pick || S.list || S.type === 'repos') return null;   // só numa busca simples
    const r = ASK.understand(S.q);
    if (r.task) return { ...r, more: r.task.m || r.task.t[0] };   // m: termo que acha mais na biblioteca (em inglês)
    const q = norm(S.q).trim().replace(/\s+/g, ' '), a = ANS.find(a => a.m.test(q));
    return a ? fromAns(a) : null;
  }
  // ── fim das respostas

  // ── kits (kits.js): uma ferramenta por passo. Não depende dos dados grandes para aparecer ──
  const KITS = window.KITS || []; let kitOpen;   // sem escolha: abre o primeiro da ordem de quem está vendo
  // "Para você": o que as respostas mudam, com um botão para mudar. Quem pulou vê só o convite
  function forYou() {
    if (!PRO.goal && !PRO.skip) return '';
    if (!PRO.level) return `<section class="you ask"><p>${t('you.ask')}</p><button class="btn" type="button" data-quiz>${t('you.start')}</button></section>`;
    return `<section class="you" aria-labelledby="youH">
      <div class="tasks-head"><h2 id="youH" tabindex="-1">${t('you.title')}</h2><p>${t('you.sum', { l: t('you.l.' + PRO.level), w: t('you.w.' + PRO.weight) })} <button class="link" type="button" data-quiz>${t('you.edit')}</button></p></div>
      <ul class="finds">${(PRO.goal === 'swap' ? myTasks() : myTasks(7).slice(1)).map(x => `<li><button data-ask="${esc(tr(x.t))}">${icon(x.o[0][1], x.o[0][0], 40)}<span><b>${esc(tr(x.t).replace(/^./, c => c.toUpperCase()))}</b><span class="f-why">${t('you.use', { x: esc(x.o[0][0]) })}</span></span></button></li>`).join('')}</ul>
      <div class="chips facets" role="group" aria-label="${t('you.only')}"><span>${t('you.only')}</span>${facetOrder().slice(0, 4).map(k => `<button class="chip" data-only="${k}">${t(FACETS[k])}</button>`).join('')}</div>
    </section>`;
  }
  // ── seis listas pelas premissas do site ──
  const cause = () => CAUSES.find(c => c.id === S.why);
  const causesForMe = () => {
    const first = [...({ data: ['data', 'watch'], cost: ['create', 'know'] }[PRO.weight] || []), ...topics().map(k => ({ image: 'create', video: 'create', sound: 'create', study: 'know', privacy: 'watch', code: 'ai' }[k])),
      ...({ ready: ['create', 'leave'], ai: ['ai', 'create'], code: ['data', 'ai'] }[PRO.level] || [])], at = c => first.indexOf(c.id) + 1 || 99;
    return CAUSES.slice().sort((a, b) => at(a) - at(b));
  };
  const causesHome = () => CAUSES.length ? `<section class="causes" aria-labelledby="causesH">
      <div class="tasks-head"><h2 id="causesH">${t('why.title')}</h2><p>${t('why.lede')}</p></div>
      <ul>${causesForMe().map(c => `<li><button type="button" data-why="${c.id}"><span class="cz-t"><b>${esc(tr(c.name))}</b><span>${esc(tr(c.p))}</span></span>
        <span class="cz-i" aria-hidden="true">${c.o.slice(0, 5).map(o => icon(o[1], o[0], 34)).join('')}</span></button></li>`).join('')}</ul></section>` : '';
  function renderCause() {
    const c = cause(), urls = new Set(c.o.map(o => normUrl(o[1])));
    list = ITEMS.filter(x => x.kind === 't' && urls.has(normUrl(x.url))); shown = list.length;
    $('main').removeAttribute('aria-busy'); $('more').textContent = '';
    if (document.querySelector('.cause')?.dataset.id === c.id) return;   // a base terminou de chegar: a lista já está na tela
    $('main').innerHTML = `<div class="results-head"><h2>${title()}</h2><span class="count">${t('res.tn', { n: num(c.o.length) })}</span><button class="link clear" data-clear>${t('why.back')}</button></div>
      <div class="cause" data-id="${c.id}"><p class="cause-p">${esc(tr(c.p))} ${t('why.how')}</p>
      <ul class="finds">${c.o.map(([n, u, w]) => `<li><a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${icon(u, n, 40)}<span><b>${esc(n)}</b><span class="f-why">${esc(tr(w))}</span></span></a></li>`).join('')}</ul>
      <h3>${t('why.more')}</h3><div class="chips facets">${CAUSES.filter(x => x !== c).map(x => `<button class="chip" type="button" data-why="${x.id}">${esc(tr(x.name))}</button>`).join('')}</div></div>`;
  }
  const kitsForMe = () => {
    const first = [...(PRO.level === 'ai' ? ['ai-app', 'local-ai'] : []), ...topics().map(k => ({ video: 'video', study: 'study', privacy: 'safe', code: 'ai-app', work: 'launch' }[k]))], at = k => (first.indexOf(k.id) + 1 || 99);
    return KITS.slice().sort((a, b) => at(a) - at(b));
  };
  function kitsHome() {
    if (!KITS.length) return '';
    return `<section class="kits" aria-labelledby="kitsH">
      <div class="tasks-head"><h2 id="kitsH">${t('kit.title')}</h2><p>${t('kit.lede')}</p></div>
      ${kitsForMe().map((k, i) => `<details class="kit" name="kit" data-kit="${esc(k.id)}"${(kitOpen === undefined ? !i && !matchMedia('(max-width:760px)').matches : k.id === kitOpen) ? ' open' : ''}>
        <summary><span class="kit-name">${esc(tr(k.name))}</span><span class="kit-n">${t('kit.steps', { n: k.steps.length })}</span></summary>
        <ol class="kit-steps">${k.steps.map(([what, name, url], i) => `<li><span class="kit-no">${i + 1}</span><span class="kit-what">${esc(tr(what))}</span>
          <a href="${esc(safeUrl(url))}" target="_blank" rel="noopener">${icon(url, name, 28)}<span>${esc(name)}</span></a></li>`).join('')}</ol>
        <div class="kit-acts"><button class="btn primary" type="button" data-kitsave="${esc(k.id)}">${t('kit.save', { n: k.steps.length })}</button><button class="btn" type="button" data-kitlink="${esc(k.id)}">${t('kit.link')}</button></div>
      </details>`).join('')}</section>`;
  }
  document.addEventListener('toggle', e => { if (e.target.matches?.('.kit') && e.target.open) kitOpen = e.target.dataset.kit; }, true);
  const kitIds = id => KITS.find(k => k.id === id).steps.map(st => ITEMS.filter(x => x.kind === 't' && normUrl(x.url) === normUrl(st[2])).sort((a, b) => b.pick - a.pick)[0]?.id).filter(Boolean);
  function kitDo(d) {
    if (DATA !== 'ready' && !HOME) return toast(t('load.wait'));
    const ids = kitIds(d.kitsave || d.kitlink);
    if (d.kitlink) return copy(location.origin + location.pathname + '?list=' + encList(ids) + (I18N.lang !== 'en' ? '&l=' + I18N.lang : ''), t('toast.copied'));
    ids.forEach(id => saved.add(id)); persist(); toast(t('kit.saved', { n: ids.length })); document.dispatchEvent(new Event('toolbox:party'));
    document.querySelectorAll('[data-save]').forEach(b => { if (ids.includes(b.dataset.save)) { b.setAttribute('aria-pressed', true); b.setAttribute('aria-label', `${t('card.unsave')} ${BY_ID.get(b.dataset.save)?.name || ''}`); b.textContent = '★'; } });
  }

  // ── destaques (highlights.js): seis ferramentas por semana + projetos em alta nas últimas duas semanas ──
  function highlightsHome() {
    const byUrl = new Map();
    ITEMS.forEach(x => { if (x.kind === 't' && !byUrl.has(normUrl(x.url))) byUrl.set(normUrl(x.url), x); });
    const pool = (window.HIGHLIGHTS || []).map(h => ({ h, x: byUrl.get(normUrl(h.url)) })).filter(o => o.x);
    const pins = pool.filter(o => o.h.pin).slice(0, 6), rest = pool.filter(o => !o.h.pin);
    const free = Math.min(6 - pins.length, rest.length), week = Math.floor((NOW / DAY + 3) / 7);   // vira na segunda-feira (UTC)
    const tools = pins.concat(Array.from({ length: free }, (_, i) => rest[(week * free + i) % rest.length]));
    // em alta: visto no Trending nos 14 dias antes da última coleta; quem mora lá (mais de 30 dias) já está no hall da fama
    const repos = ITEMS.filter(x => x.kind === 'r' && !x.archived && x.desc && x.last_seen);
    const last = repos.reduce((m, x) => x.last_seen > m ? x.last_seen : m, '');
    const hot = repos.filter(x => Date.parse(last) - Date.parse(x.last_seen) < 14 * DAY && x.days <= 30)
      .sort((a, b) => (b.stars || 0) - (a.stars || 0)).slice(0, 5);
    if (!tools.length && !hot.length) return '';
    return `<section class="highlights" aria-labelledby="hlH">
      <div class="${tools.length && hot.length ? 'ch-split' : ''}">
        ${tools.length ? `<div><h2 class="h-sec" id="hlH">${t('hi.title')}</h2>
          <ul class="finds">${tools.map(({ x, h }) => `<li><button data-open="${esc(x.id)}">${icon(x.url, x.name, 40)}<span><b>${esc(x.name)}</b><span class="f-why">${esc(tr(h.why))}</span></span></button></li>`).join('')}</ul></div>` : ''}
        ${hot.length ? `<div><h2 class="h-sec sm">${t('hi.repos')}</h2>
          <ol class="replist">${hot.map(repoRow).join('')}</ol></div>` : ''}
      </div></section>`;
  }

  // intervalo entre capítulos: os repos que ficaram mais tempo em alta, em lista tipográfica grande
  function hallOfFame() {
    const top = ITEMS.filter(x => x.kind === 'r').sort((a, b) => b.days - a.days).slice(0, 5);
    return `<section class="interlude rest" aria-labelledby="hof">
      <div class="il-head"><h2 id="hof">${t('hof.title')}</h2>
        <p class="il-note">${t('hof.note')}</p></div>
      <ol class="il-list">${top.map(x => `<li><button data-open="${esc(x.id)}">
        <span class="il-name">${esc(x.name.split('/')[1])}<small>${esc(x.name.split('/')[0])}</small></span>
        <span class="il-days">${x.days}<small>${t('hof.days')}</small></span></button></li>`).join('')}</ol>
    </section>`;
  }
  // home leve (home.json): poucos itens mais os totais; os cartões saem dela enquanto a base inteira carrega
  let HOME = null;
  const setHome = h => { HOME = h; };
  const homeNow = () => HOME && (!PART || browsing());   // os números da home valem até a base (ou metade dela, numa busca) chegar
  function homeCounts() {
    const { t: tools, r: repos, cats } = tally(x => !x.archived);
    for (const x of ITEMS) { if (x.kind !== 't') continue; const l = cats[x.cat].secs ||= []; if (l.length < 8 && !l.includes(x.section)) l.push(x.section); }
    return { cats, tools, repos, picks: ITEMS.filter(x => x.pick).length };
  }
  // no celular a home mostra só as primeiras categorias (as dos assuntos da pessoa, se ela respondeu); as outras (.rest) abrem com um botão
  const FIRST = 3;
  function homeHtml() {
    const N = HOME ? HOME.counts : homeCounts();
    return forYou() + causesHome() + (PRO.goal === 'browse' ? highlightsHome() + kitsHome() : kitsHome() + highlightsHome()) + catsForMe().map((c, i) => {
      const tools = ITEMS.filter(x => x.kind === 't' && x.cat === c);
      const repos = ITEMS.filter(x => x.kind === 'r' && x.cat === c && !x.archived);
      if (!tools.length && !repos.length) return '';
      const topT = order(tools.slice()).slice(0, 3);
      const topR = repos.slice().sort((a, b) => b.days - a.days || (b.stars || 0) - (a.stars || 0)).slice(0, 3);
      const { t: nTools, r: nRepoAll, secs = [] } = N.cats[c];
      return `<section class="chapter${i < FIRST ? '' : ' rest'}" id="ch-${i + 1}">
        <div class="ch-head"><h2>${esc(catName(c))}</h2>
          <span class="count">${num(nTools)} ${t('ch.tools')}${nRepoAll ? `, ${num(nRepoAll)} ${t('ch.repos')}` : ''}</span>
          ${secs.length ? `<div class="ch-secs">${secs.map(s => `<button data-cat="${esc(c)}" data-sec="${esc(s)}">${esc(secName(s))}</button>`).join('')}</div>` : ''}</div>
        <div class="${topR.length && topT.length ? 'ch-split' + (i % 2 ? ' flip' : '') : ''}">
          ${topT.length ? `<div><div class="block-h"><span class="kind">${t('blk.tools')}</span><button data-cat="${esc(c)}" data-type="tools">${t('blk.allTools', { n: num(nTools) })}</button></div>
            <div class="grid">${topT.map(card).join('')}</div></div>` : ''}
          ${topR.length ? `<div><div class="block-h"><span class="kind r">${t('blk.repos')}</span><button data-cat="${esc(c)}" data-type="repos">${t('blk.allRepos', { n: num(nRepoAll) })}</button></div>
            <ol class="replist">${topR.map(repoRow).join('')}</ol></div>` : ''}
        </div></section>` + (i === 1 ? hallOfFame() : '');
    }).join('') + `<p class="home-more"><button class="btn" type="button" data-morecats>${t('home.more', { n: CATS.length - FIRST })}</button></p>`;
  }
  const renderChapters = () => { $('main').innerHTML = homeHtml(); };

  // ── modo explorar: filtros, seções e resultados ────────────────────────────
  let list = [], shown = 0;
  function sectionChips() {
    if (!S.cat) return '';
    const pool = dedup(ITEMS.filter(x => x.cat === S.cat && (S.st === 'all' || !x.archived) && (S.type === 'all' || (S.type === 'tools') === (x.kind === 't')) && (!S.only || passes(x))));
    const secs = new Map(); pool.forEach(x => secs.set(x.section, (secs.get(x.section) || 0) + 1));
    let html = `<div class="chips" role="group" aria-label="${t('d.sec')}"><button class="chip" data-sec="" aria-pressed="${!S.sec}">${t('res.allSecs')}</button>` +
      [...secs].map(([s, n]) => `<button class="chip" data-sec="${esc(s)}" aria-pressed="${S.sec === s}">${esc(secName(s))}<span class="n">${n}</span></button>`).join('') + '</div>';
    if (S.sec) {
      const subs = new Map(); pool.filter(x => x.section === S.sec && x.sub).forEach(x => subs.set(x.sub, (subs.get(x.sub) || 0) + 1));
      if (subs.size) html += `<div class="chips sub" role="group" aria-label="${t('res.allSubs')}"><button class="chip" data-sub="" aria-pressed="${!S.sub}">${t('res.allSubs')}</button>` +
        [...subs].map(([s, n]) => `<button class="chip" data-sub="${esc(s)}" aria-pressed="${S.sub === s}">${esc(I18N.topic(s))}<span class="n">${n}</span></button>`).join('') + '</div>';
    }
    return html;
  }
  function title() {
    if (S.why) return esc(tr(cause().name));
    if (S.list) return t('res.shared');
    if (S.fav) return t('res.saved');
    if (S.q) return t(heroOn() ? 'res.for' : 'res.q', { q: esc(S.q) });   // "mais na biblioteca" só quando a resposta da Helena está acima
    if (S.cat) return esc(S.sub ? I18N.topic(S.sub) : (S.sec ? secName(S.sec) : catName(S.cat)));
    if (S.only) return onlyOn().map(k => t(FACETS[k])).join(', ');
    return S.type === 'tools' ? t('res.allTools') : S.type === 'repos' ? t('res.allRepos') : t('res.all');
  }
  function shareBar(list) {
    if (S.list) return list.length ? `<div class="share-bar"><span>${t('share.from', { n: num(list.length) })}</span>
      <button class="chip on" data-share="import">${t('share.import')}</button></div>` : '';
    if (!S.fav || !list.length) return '';
    return `<div class="share-bar" role="group" aria-label="${t('share.lead')}"><span>${t('share.lead')}</span>
      <button class="chip on" data-share="link">${t('share.link')}</button>
      <button class="chip" data-share="wa">WhatsApp</button>
      <button class="chip" data-share="mail">${t('share.mail')}</button>
      <button class="chip" data-share="text">${t('share.text')}</button>
      <button class="chip" data-share="md">${t('share.md')}</button></div>`;
  }
  function share(how) {
    if (how === 'import') {
      const before = saved.size; S.list.forEach(id => saved.add(id)); persist();
      toast(t('toast.imported', { n: num(saved.size - before) }));
      return update({ list: null, fav: true, open: null }, { top: true });
    }
    const items = order(ITEMS.filter(x => saved.has(x.id)));
    const link = location.origin + location.pathname + '?list=' + encList(items.map(x => x.id)) + (I18N.lang !== 'en' ? '&l=' + I18N.lang : '');
    const line = x => `- ${x.name}: ${x.url}`;
    // WhatsApp e e-mail têm limite de tamanho: mandam os 20 primeiros e o link com a lista inteira
    const short = () => [t('share.subject'), '', ...items.slice(0, 20).map(line), ...(items.length > 20 ? [t('share.more', { n: num(items.length - 20) })] : []), '', t('share.full') + ' ' + link].join('\n');
    if (how === 'link') {
      if (navigator.share && matchMedia('(pointer:coarse)').matches) return navigator.share({ title: t('share.subject'), url: link }).catch(() => {});
      return copy(link, t('toast.linkCopied'));
    }
    if (how === 'wa') return window.open('https://wa.me/?text=' + encodeURIComponent(short()), '_blank', 'noopener');
    if (how === 'mail') return void (location.href = 'mailto:?subject=' + encodeURIComponent(t('share.subject')) + '&body=' + encodeURIComponent(short()));
    if (how === 'text') return copy([t('share.subject'), '', ...items.map(line), '', t('share.full') + ' ' + link].join('\n'), t('toast.copied'));
    if (how === 'md') {
      const md = [`# ${t('share.subject')}`, '', ...items.map(x => `- [${x.name.replace(/[\[\]]/g, '')}](${x.url})${x.desc ? ': ' + x.desc.replace(/\s+/g, ' ') : ''}`), '', `[${t('share.full')}](${link})`, ''].join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' })); a.download = 'toolbox-saved.md';
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
  }
  function renderExplore() {
    if (S.why) return renderCause();
    list = dedup(order(ITEMS.filter(x => matches(x))));
    if (AUTO && S.only === 'simple' && list.length < 3) { AUTO = false; S.only = ''; writeURL(true); return renderExplore(); }   // ligado por mim e quase nada sobrou ("docker"): desligo
    if (PART && !list.length) return renderWaiting();   // pode estar no tipo que ainda não chegou: nunca "nada encontrado" antes da hora
    DRAWN = true; $('main').removeAttribute('aria-busy');
    const nt = list.filter(x => x.kind === 't').length, nr = list.length - nt;
    const wait = FAIL ? t('load.errRepos') : t('load.repos');
    const osint = /Intelligence/.test(S.sec) || /\bosint\b/i.test(S.q);
    let html = `<div class="results-head${heroOn() ? ' sub' : ''}"><h2>${S.q && !list.length ? `“${esc(S.q)}”` : title()}</h2>
      <span class="count">${S.type === 'all' ? [t(nt === 1 ? 'res.t1' : 'res.tn', { n: num(nt) }), PART ? '' : t(nr === 1 ? 'res.r1' : 'res.rn', { n: num(nr) })].filter(Boolean).join(', ') : S.type === 'tools' ? t(nt === 1 ? 'res.t1' : 'res.tn', { n: num(nt) }) : t(nr === 1 ? 'res.r1' : 'res.rn', { n: num(nr) })}</span>
      ${list.length ? `<button class="link clear" data-clear>${t(S.fav ? 'res.back' : 'res.clear')}</button>` : ''}</div>` + shareBar(list) + sectionChips() + facetBar(list) +
      (LOOSE && list.length ? `<p class="note">${t('res.loose')}</p>` : '') +
      (onlyOn().some(k => k !== 'open' && k !== 'simple') && list.length ? `<p class="note">${t('cost.note')}</p>` : '') +
      (osint ? `<p class="note">${t('res.osint')}</p>` : '');
    if (!list.length) {
      if (heroOn()) html = '';   // a Helena já disse que não achou: não repete o título nem o zero
      html += `<div class="empty${heroOn() ? ' short' : ''}"><h3>${S.fav ? t('empty.saved') : t('empty.none')}</h3>
        <p>${S.fav ? t('empty.savedP') : S.only ? t('empty.costP') : t('empty.noneP')}</p>
        <div class="empty-acts">${S.q && !S.fav && !S.list ? `<a class="btn" href="agent.html?q=${encodeURIComponent(S.q)}">${t('empty.tryAi')}</a>` : ''}<button class="${S.fav ? 'btn' : 'link'}" data-clear>${t(S.fav ? 'res.back' : 'res.clear')}</button></div></div>`;
      $('main').innerHTML = html; shown = 0; $('more').textContent = ''; return;
    }
    if (S.type === 'all') {
      // os dois tipos separados em grupos, cada um com atalho para ver tudo daquele tipo
      const T = list.filter(x => x.kind === 't'), R = list.filter(x => x.kind === 'r');
      html += `<div class="results">` +
        (T.length ? `<div class="group"><div class="block-h"><span class="kind">${t('grp.tools', { n: num(T.length) })}</span>${T.length > 12 ? `<button data-type="tools">${t('grp.allTools', { n: num(T.length) })}</button>` : ''}</div><div class="grid">${T.slice(0, 12).map(card).join('')}</div></div>` : '') +
        (R.length ? `<div class="group"><div class="block-h"><span class="kind r">${t('grp.repos', { n: num(R.length) })}</span>${R.length > 12 ? `<button data-type="repos">${t('grp.allRepos', { n: num(R.length) })}</button>` : ''}</div><div class="grid">${R.slice(0, 12).map(card).join('')}</div></div>` : '') + (PART ? `<p class="more-line" role="status">${wait}</p>` : '') + `</div>`;
      $('main').innerHTML = html; shown = list.length; $('more').textContent = '';
      return;
    }
    html += `<div class="results"><div class="grid" id="grid"></div></div>`;
    $('main').innerHTML = html; shown = 0; more();
  }
  function more() {
    const grid = $('grid'); if (!grid || shown >= list.length) return;
    const next = list.slice(shown, shown + CHUNK);
    grid.insertAdjacentHTML('beforeend', next.map(card).join(''));
    shown += next.length;
    $('more').textContent = shown < list.length ? t('more.some', { a: num(shown), b: num(list.length) }) : list.length > CHUNK ? t('more.all', { n: num(list.length) }) : '';
  }
  new IntersectionObserver(es => es.some(e => e.isIntersecting) && more(), { rootMargin: '800px' }).observe($('more'));

  // ── controles ──────────────────────────────────────────────────────────────
  // antes de os dados chegarem: mostra que está carregando (nunca "nada encontrado") e guarda a busca na URL,
  // que o boot lê quando os dados chegam
  // loading → home (só os itens da home) → partial (um dos tipos; o que falta está em PART) → ready (base inteira); ou error
  let DATA = 'loading', DRAWN = false, FAIL = false;   // DRAWN: há resultados na tela · FAIL: metade chegou, a outra falhou
  const homeReady = () => HOME && browsing() && S.sort === 'rec';
  function renderWaiting() {
    if (S.why) { renderCause(); phrase.sync(); return; }   // não depende da base: aparece na hora
    DRAWN = false;
    const m = $('main'), err = DATA === 'error' || FAIL;
    if (homeReady()) { renderIndex(); updateTypeCounts(); m.removeAttribute('aria-busy'); renderChapters(); if (err) m.insertAdjacentHTML('afterbegin', `<p class="more-line" role="status">${t('load.err')}</p>`); return syncDrawer(); }
    m.setAttribute('aria-busy', String(!err));
    m.innerHTML = (browsing() ? kitsHome() : `<div class="results-head${heroOn() ? ' sub' : ''}"><h2>${err ? '' : title()}</h2></div>`) + `
      <p class="more-line" role="status">${t(err ? 'load.err' : 'load.wait')}</p>` +
      (err ? '' : `<div class="results"><div class="grid">${'<div class="skeleton"></div>'.repeat(6)}</div></div>`);
    phrase.sync();
  }
  function updateEarly(patch, replace) {
    if (patch.type) patch = { ...patch, ...(patch.type === 'repos' ? { only: '' } : { lang: '', lic: '', st: '' }) };
    const p = new URLSearchParams(location.search);
    for (const [k, v] of Object.entries(patch)) v && v !== 'all' && v !== 'rec' ? p.set(k, v === true ? '1' : v) : p.delete(k);
    history[replace ? 'replaceState' : 'pushState'](null, '', p.toString() ? `?${p}` : location.pathname);
    readURL(); syncControls(); renderWaiting();
    if (HERE.t && soon() === 't') startPartial('t').catch(() => {});   // começou a buscar na home com as ferramentas já baixadas
  }
  function syncControls() {
    document.dispatchEvent(new Event('toolbox:where'));   // antes mesmo de a base chegar: as perguntas (quiz.js) saem da frente de uma busca
    if ($('q').value.trim() !== S.q) $('q').value = S.q;   // igual: não mexe, senão apaga o espaço de quem ainda está digitando
    $('sort').value = S.sort; $('pick').checked = S.pick;
    $('lang').value = S.lang; $('lic').value = S.lic; $('st').value = S.st;
    document.querySelectorAll('#type button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === S.type));
    $('repoFilters').hidden = S.type !== 'repos';
    // celular: o que está ligado dentro do botão Filtros aparece como número nele
    const on = [S.sort !== 'rec', S.pick, ...(S.type === 'repos' ? [S.lang, S.lic, S.st] : [])].filter(Boolean).length;
    $('filtersN').hidden = !on; $('filtersN').textContent = on;
    $('btnSaved').setAttribute('aria-pressed', S.fav);
    document.body.classList.toggle('home', browsing() || !!S.why); document.body.classList.toggle('asking', heroOn() && !browsing());
    $('pickLabel').textContent = t(S.type === 'repos' ? 'pick.repos' : S.type === 'tools' ? 'pick.tools' : 'pick.all');
  }
  // contagem das abas (Tudo / Ferramentas / Projetos) sobre a busca e os filtros atuais, ignorando só o tipo
  function updateTypeCounts() {
    let nt = 0, nr = 0;
    const half = PART && !homeNow();
    if (homeNow()) ({ tools: nt, repos: nr } = HOME.counts);
    else ({ t: nt, r: nr } = tally(x => matches(x, true)));
    const map = { all: nt + nr, tools: nt, repos: nr };
    document.querySelectorAll('#type .n').forEach(el => el.textContent = half && el.dataset.n !== (PART === 'r' ? 'tools' : 'repos') ? '' : num(map[el.dataset.n] ?? 0));
  }
  // a busca é a primeira coisa da página: mostrar resultados novos é voltar ao topo
  const toLibrary = immediate => TB.scrollTo(0, { immediate, offset: 0 });
  function setQuery() {
    QID++;
    words = S.q.trim() ? parseQuery(plain(S.q)) : [];
    // a tarefa tem resposta, mas as palavras digitadas acham quase nada na base: usa os termos em inglês da resposta
    const ans = answerFor();
    const hits = () => ITEMS.filter(x => x.kind === 't' && textMatch(x)).length, few = ans ? hits() : 9;
    if (few < 6) { const mine = words; words = parseQuery(ans.more); QID++; if (hits() <= few) { words = mine; QID++; } }
    // "alternativa a / substituto de X": muda o ranqueamento e tira o próprio X (ver matches/order)
    ALT_INTENT = !!S.q && words.length > 0 && ALT_Q.test(norm(S.q));
    // nenhum item tem tudo o que foi digitado: tira primeiro o que não existe na base, depois o que o dicionário não conhece, depois o termo mais comum
    // (o raro é o que diz o assunto), até achar algo. A página avisa
    LOOSE = false; QID++;
    while (!PART && words.length > 1 && !ALT_INTENT && !ITEMS.some(x => matches(x, false, true))) {
      const freq = words.map(g => ITEMS.reduce((n, x) => n + (hit(x.hay, g) ? 1 : 0), 0));
      const unk = words.findIndex(g => g.length === 1);   // palavra fora do dicionário ("controle" em "controle de gastos")
      words.splice(!Math.min(...freq) ? freq.indexOf(0) : unk >= 0 ? unk : freq.indexOf(Math.max(...freq)), 1); LOOSE = true; QID++;
    }
    const w = words.flat().map(m => (m.lit && m.w.length > 2 ? '' : '\\b') + m.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (m.w.length > (m.lit ? 2 : 3) ? '' : 's?\\b'));
    HL = w.length ? new RegExp(w.join('|'), 'gi') : null;
  }
  const TITLE = document.title;
  function render(opts = {}) {
    if (DATA !== 'ready' && !(PART && soon() === (PART === 'r' ? 't' : 'r'))) { syncControls(); return renderWaiting(); }
    setQuery();
    syncControls();
    if (!opts.keepHome) { renderIndex(); updateTypeCounts(); }   // mantida: refazer o índice zeraria a rolagem dele
    if (!browsing()) renderExplore();
    else { if (!opts.keepHome) renderChapters(); $('more').textContent = ''; }
    if (PART && !DRAWN) return;
    // o leitor de tela ouve só o total: com aria-live na lista, cada busca lia todos os cartões
    $('srCount').textContent = browsing() ? '' : (document.querySelector('#main .count')?.textContent || '') + (S.type === 'all' ? '' : ' ' + t(S.type === 'tools' ? 'type.tools' : 'type.repos'));
    if (!opts.keepHome && !opts.keepPanel) syncDrawer();
    if (opts.top) toLibrary(TB.reduced);
    phrase.sync();
    document.title = browsing() ? TITLE : `${S.q || title().replace(/&amp;/g, '&')} | ravena's toolbox`;
    document.dispatchEvent(new Event('toolbox:render'));   // a Helena (hello.js) acompanha a busca
    backFromList();
  }
  // saiu de uma lista (?why=) para o começo: volta à linha em que a pessoa clicou, não ao alto da página
  let LASTWHY = '';
  function backFromList() {
    const id = LASTWHY; LASTWHY = S.why;
    if (!id || !browsing()) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const b = document.querySelector(`.causes [data-why="${id}"]`); if (!b || !browsing()) return;
      TB.scrollTo(0, { immediate: true, offset: 0 });   // interrompe a rolagem suave, que ainda guarda a altura da página curta
      window.scrollTo({ top: b.getBoundingClientRect().top + scrollY - innerHeight * .4, behavior: 'instant' }); b.focus({ preventScroll: true });
    }));
  }
  const update = (patch, opts = {}) => { patch = withProfile(patch); if (DATA !== 'ready' && !PART) return updateEarly(patch, opts.replace); Object.assign(S, patch); if (S.type !== 'repos') S.lang = S.lic = S.st = ''; else S.only = ''; writeURL(opts.replace); render(opts); };

  // ── painel de detalhes ─────────────────────────────────────────────────────
  let SIMILAR = null;
  async function similarFor(name) {
    if (!SIMILAR) {
      const r = await fetch('data/similar.json'); if (!r.ok) throw new Error(r.status);
      const { names, sim } = await r.json(); SIMILAR = new Map(names.map((n, i) => [n, sim[i].map(j => names[j])]));
    }
    return (SIMILAR.get(name) || []).map(n => BY_ID.get('r:' + n)).filter(Boolean);
  }
  const relRow = x => `<li><button data-open="${esc(x.id)}">${x.kind === 'r' ? avatar(x.name, 28) : icon(x.url, x.name, 28)}
    <span><span class="r-name">${esc(x.name)}</span><span class="r-desc">${esc(tidy(x.desc || ''))}</span></span></button></li>`;
  function drawerHtml(x) {
    const share = location.origin + location.pathname + '?open=' + encodeURIComponent(x.id) + (I18N.lang !== 'en' ? '&l=' + I18N.lang : '');
    const actions = `<div class="d-actions"><a class="btn primary" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">${x.kind === 'r' ? t('d.openGh') : t('d.openSite')}</a>
      <button class="btn" data-save="${esc(x.id)}">${saved.has(x.id) ? t('d.saved') : t('d.save')}</button>
      <button class="btn" data-copy="${esc(share)}">${t('d.copy')}</button></div>`;
    if (x.kind === 't') {
      const near = order(ITEMS.filter(y => y.kind === 't' && y.section === x.section && y.sub === x.sub && y.id !== x.id)).slice(0, 6);
      return `<span class="d-kind">${t('card.tool')}</span>
        <div class="d-title">${icon(x.url, x.name, 44)}<h2>${esc(x.name)}</h2></div>
        <p class="d-desc">${esc(tidy(x.desc))}</p>
        <dl class="d-facts"><dt>${t('d.cat')}</dt><dd><button data-cat="${esc(x.cat)}">${esc(catName(x.cat))}</button></dd>
          <dt>${t('d.sec')}</dt><dd><button data-cat="${esc(x.cat)}" data-sec="${esc(x.section)}">${esc(secName(x.section))}</button>${x.sub ? ` › <button data-cat="${esc(x.cat)}" data-sec="${esc(x.section)}" data-sub="${esc(x.sub)}">${esc(I18N.topic(x.sub))}</button>` : ''}</dd>
          ${x.mine ? `<dt>${t('d.mine')}</dt><dd class="mine">${t('card.mine')}</dd>` : ''}${x.pick || x.starred ? `<dt>${t('d.by')}</dt><dd>${[x.pick && t('d.byMe'), x.starred && t('d.byFmhy')].filter(Boolean).join(', ')}</dd>` : ''}
          ${x.alt.length ? `<dt>${t('d.alt')}</dt><dd>${x.alt.map(esc).join(', ')}</dd>` : ''}
          ${x.oss ? `<dt>${t('d.oss')}</dt><dd>${t('d.ossYes', { x: esc(x.via || 'OpenAlternative') })}${x.stars ? `, ★ ${fmtK(x.stars)}` : ''}</dd>` : ''}
          ${plainTags(x.tags).length ? `<dt>${t('d.notes')}</dt><dd class="d-tags">${plainTags(x.tags).map(tg => esc(note(x, tg, true))).join(', ')}</dd>` : ''}</dl>
        ${x.flags.length ? `<div class="d-flags">${x.flags.map(k => `<p><b>${t('flag.' + k)}.</b> ${t('flag.' + k + 'P')}</p>`).join('')}</div>` : `<p class="d-noflag">${t('flag.none')}</p>`}
        ${actions}
        ${TB.report?.html(x.id, x.name) || ''}
        ${toolLinks(x).length ? `<div class="d-h">${t('d.links')}</div><ul class="links">${toolLinks(x).map(l => `<li><span>${esc(l.label)}</span><a class="link" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${esc(l.url.replace(/^https?:\/\//, ''))}</a></li>`).join('')}</ul>` : ''}
        ${near.length ? `<div class="d-h">${t('d.more', { x: esc(x.sub ? I18N.topic(x.sub) : secName(x.section)) })}</div><ul class="rel">${near.map(relRow).join('')}</ul>` : ''}`;
    }
    const [h, hlabel] = health(x), clone = `git clone ${x.url}.git`;
    const licDisplay = x.license === 'NOASSERTION' ? (I18N.lang === 'pt' ? 'Desconhecida' : 'Unknown') : x.license;
    const licExtra = x.license && x.license !== 'NOASSERTION' ? (COMMERCIAL.has(x.license) ? `, ${t('d.commercial')}` : /GPL|-SA/i.test(x.license) ? `, ${t('d.copyleft')}` : '') : '';
    const lKey = licTipKey(x.license || '');
    return `<span class="d-kind">${t('card.repo')}, ${esc(secName(x.section))}</span>
      <div class="d-title">${avatar(x.name, 44)}<h2>${esc(x.name)}</h2></div>
      <p class="d-desc">${esc(x.desc || t('card.noDesc'))}</p>
      <dl class="d-facts">${x.mine ? `<dt>${t('d.mine')}</dt><dd class="mine">${t('card.mine')}</dd>` : ''}<dt>${t('d.status')}</dt><dd><i class="dot ${h}"></i>${hlabel}${x.pushed ? `, ${t('d.lastCommit', { x: ago(x.pushed) })}` : ''}</dd>
        <dt>${t('d.stars')}</dt><dd>${tip(x.stars != null ? num(x.stars) : '—', 'tip.stars')}</dd>
        <dt>${t('d.trending')}</dt><dd>${tip(t('d.daysSince', { n: x.days }) + (x.last_seen ? `, ${t('d.lastOn', { x: esc(day(x.last_seen)) })}` : ''), 'tip.trending')}</dd>
        <dt>${t('d.lang')}</dt><dd>${esc(x.lang === 'Javascript' ? 'JavaScript' : x.lang)}</dd>
        <dt>${t('d.lic')}</dt><dd>${licDisplay ? (lKey ? tip(esc(licDisplay) + licExtra, lKey) : esc(licDisplay) + licExtra) : t('d.noLic')}</dd>
        <dt>${t('d.cat')}</dt><dd><button data-cat="${esc(x.cat)}" data-type="repos" data-sec="${esc(x.section)}">${esc(secName(x.section))}</button></dd></dl>
      ${actions}
      ${TB.report?.html(x.id, x.name) || ''}
      <details class="clone-details"><summary>${t('d.clone')}</summary><div class="code"><code>${esc(clone)}</code><button data-copy="${esc(clone)}">${t('d.copyCmd')}</button></div></details>
      ${x.section === 'Claude Skills' ? `<p class="hint-line">${t('d.skill')}</p>` : ''}
      <div class="d-h">${t('d.similar')}</div><ul class="rel" id="similar"><li class="hint-line">${t('d.loading')}</li></ul>`;
  }
  async function fillSimilar(x) {
    try {
      const items = (await similarFor(x.name)).slice(0, 5);
      if (S.open !== x.id || !$('similar')) return;
      $('similar').innerHTML = items.length ? items.map(relRow).join('') : `<li class="hint-line">${t('d.noSim')}</li>`;
    } catch { $('similar') && ($('similar').innerHTML = `<li class="hint-line">${t('d.simErr')}</li>`); }
  }
  let lastFocus = null, lastOpen = null;
  // trap de foco: inerta o resto da página enquanto o painel está aberto (irmãos do drawer, menos o scrim)
  const drawerBg = on => { const d = $('drawer'), s = $('scrim'); [...d.parentElement.children].forEach(el => { if (el !== d && el !== s) el.inert = on; }); };
  function syncDrawer() {
    const x = S.open && BY_ID.get(S.open), d = $('drawer');
    document.querySelectorAll('.card').forEach(c => c.classList.toggle('sel', c.dataset.open === S.open));
    if (!x) {
      if (d.classList.contains('open')) {
        d.classList.remove('open'); d.inert = true; $('scrim').classList.remove('on');
        d.setAttribute('aria-hidden', 'true'); d.removeAttribute('aria-modal');
        drawerBg(false); TB.lock(false);
        // devolve o foco ao gatilho; se ele não for mais focável, cai na busca — nunca fica no botão de fechar escondido
        const back = lastFocus?.isConnected && lastFocus !== document.body ? lastFocus : [...document.querySelectorAll('#main .c-hit')].find(b => b.dataset.open === lastOpen);
        (back || $('main')).focus({ preventScroll: true });   // nunca a busca: no celular ela abriria o teclado
      }
      return;
    }
    $('dBody').innerHTML = drawerHtml(x); $('dBody').scrollTop = 0;
    if (!d.classList.contains('open')) { lastFocus = document.activeElement; lastOpen = x.id; TB.lock(true); }
    d.classList.add('open'); d.inert = false; $('scrim').classList.add('on');
    d.setAttribute('aria-hidden', 'false'); d.setAttribute('aria-modal', 'true'); drawerBg(true);
    $('dClose').focus({ preventScroll: true });
    if (x.kind === 'r') fillSimilar(x);
    else if (x.kind === 't' && !TOOL_LINKS) loadToolLinks().then(() => { if (S.open === x.id && toolLinks(x).length && !document.querySelector('#dBody .rep[open]')) $('dBody').innerHTML = drawerHtml(x); });
  }
  // abrir cria um passo no histórico; fechar desfaz esse passo, então "voltar" nunca reabre o painel. Ir de um item a outro lá dentro não cria outro
  const openItem = id => { const was = !!S.open; S.open = id; writeURL(was); syncDrawer(); };
  const closeItem = () => { if (!S.open) return; const mine = history.state?.painel; S.open = null; syncDrawer(); mine ? history.back() : writeURL(true); };

  // ── eventos ────────────────────────────────────────────────────────────────
  document.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const el = e.target.closest('[data-save],[data-copy],[data-share],[data-cat],[data-type],[data-sec],[data-sub],[data-open],[data-clear],[data-why],[data-only],[data-ask],[data-kitsave],[data-kitlink],[data-morecats]');
    if (!el) return;
    const d = el.dataset;
    if (d.kitsave || d.kitlink) return kitDo(d);
    if ('morecats' in d) {   // mostra o resto e leva o teclado para a primeira categoria nova
      $('main').classList.add('all');
      const h = document.querySelector('.chapter.rest h2'); h.tabIndex = -1; return h.focus({ preventScroll: true });
    }
    if (d.ask) return update({ q: d.ask, type: 'all', cat: '', sec: '', sub: '', pick: false, only: '', fav: false, list: null, open: null }, { top: true });
    if (d.share) return share(d.share);
    if (d.save) {
      saved.has(d.save) ? saved.delete(d.save) : saved.add(d.save); persist();
      document.querySelectorAll(`[data-save="${CSS.escape(d.save)}"]`).forEach(b => {
        const on = saved.has(d.save); b.setAttribute('aria-pressed', on);
        if (b.hasAttribute('aria-label')) b.setAttribute('aria-label', `${t(on ? 'card.unsave' : 'card.save')} ${BY_ID.get(d.save)?.name || ''}`);
        b.textContent = b.classList.contains('btn') ? (on ? t('d.saved') : t('d.save')) : (on ? '★' : '☆');
      });
      toast(saved.has(d.save) ? t('toast.saved') : t('toast.removed'));
      if (S.fav) {   // o cartão sai da lista: o foco passa para o vizinho, em vez de voltar ao começo da página
        const inPanel = !!S.open, at = [...document.querySelectorAll('#main .save')].indexOf(el);
        render();
        const left = document.querySelectorAll('#main .save');
        (inPanel ? $('dBody').querySelector('[data-save]') : left[Math.min(Math.max(at, 0), left.length - 1)] || document.querySelector('.empty .btn'))?.focus({ preventScroll: true });
      }
      return;
    }
    if (d.copy) return copy(d.copy, t('toast.copied'));
    if (d.only) {
      if (d.only === 'simple' && PRO.level) savePro({ ...PRO, simple: !onlyOn().includes('simple') });
      const on = onlyOn(), left = el.parentElement.scrollLeft;
      update({ only: (on.includes(d.only) ? on.filter(k => k !== d.only) : [...on, d.only]).join(','), open: null }, { top: true });
      const bar = document.querySelector('.facets'); if (bar) bar.scrollLeft = left;   // a lista é refeita: mantém a rolagem e o foco no mesmo botão
      return void document.querySelector(`[data-only="${d.only}"]`)?.focus({ preventScroll: true });
    }
    if (d.why) { update({ why: d.why }, { top: true }); const h = document.querySelector('.results-head h2'); h.tabIndex = -1; return h.focus({ preventScroll: true }); }
    if (d.clear !== undefined) return update({ q: '', cat: '', sec: '', sub: '', pick: false, fav: false, list: null, lang: '', lic: '', st: '', only: '', sort: 'rec', type: 'all', open: null }, { top: true });
    if (d.open && !el.matches('[data-cat],[data-type],[data-sec]')) return openItem(d.open);
    const patch = { open: null };
    if (d.cat !== undefined) Object.assign(patch, { cat: d.cat, sec: '', sub: '' });
    if (d.type) patch.type = d.type;
    if (d.sec !== undefined) Object.assign(patch, { sec: d.sec, sub: '' });
    if (d.sub !== undefined) patch.sub = d.sub;
    update(patch, { top: true });
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.replist .row')) { e.preventDefault(); return openItem(e.target.dataset.open); }
    const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName);
    if (e.key === 'Escape') { if (S.open) return closeItem(); if (typing) document.activeElement.blur(); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey || S.open) return;
    if (e.key === '/') { e.preventDefault(); $('q').focus(); }
    else if (e.key === 'j' || e.key === 'k') {
      const cards = [...document.querySelectorAll('#main .card')]; if (!cards.length) return;
      document.activeElement?.blur?.();   // senão o Enter seguinte também aciona o botão que estava em foco
      let i = cards.findIndex(c => c.classList.contains('kb'));
      i = Math.max(0, Math.min(cards.length - 1, i + (e.key === 'j' ? 1 : -1)));
      cards.forEach((c, j) => c.classList.toggle('kb', j === i));
      cards[i].scrollIntoView({ block: 'center', behavior: TB.reduced ? 'auto' : 'smooth' });
      if (i >= cards.length - 4) more();
    } else if (e.key === 'Enter' && !e.target.closest?.('a,button,summary,[role="button"]')) {
      const c = document.querySelector('#main .card.kb'); if (c) openItem(c.dataset.open);
    }
  });
  let qt = 0;
  // a primeira letra cria um passo no histórico ("voltar" leva de volta à home); as seguintes só o atualizam
  const typed = top => { clearTimeout(qt); qt = 0; const q = $('q').value.trim(); update({ q, open: null }, { replace: !!S.q || !q, top }); };
  $('q').addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(typed, 180, false); });
  $('q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); phrase.enter?.(); typed(true); } });
  $('btnFilters').addEventListener('click', e => e.currentTarget.setAttribute('aria-expanded', $('filters').classList.toggle('open')));
  $('sort').addEventListener('change', e => update({ sort: e.target.value }));
  $('pick').addEventListener('change', e => update({ pick: e.target.checked }, { top: true }));
  ['lang', 'lic', 'st'].forEach(id => $(id).addEventListener('change', e => update({ [id]: e.target.value }, { top: true })));
  $('type').addEventListener('click', e => { const b = e.target.closest('button'); if (b) update({ type: b.dataset.t, sec: '', sub: '' }, { top: true }); });
  // entrar em Salvos limpa a busca e os filtros (senão a lista sai filtrada por uma busca antiga); sair só desliga o filtro
  $('btnSaved').addEventListener('click', () => update(S.fav
    ? { fav: false, open: null }
    : { q: '', cat: '', sec: '', sub: '', pick: false, lang: '', lic: '', st: '', only: '', type: 'all', sort: 'rec', fav: true, list: null, open: null }, { top: true }));
  // celular: a busca sai da tela ao rolar; a lupa do menu, que fica preso no topo, leva de volta a ela
  $('btnFind').addEventListener('click', () => { TB.scrollTo(0, { immediate: true, offset: 0 }); $('q').focus({ preventScroll: true }); });
  new IntersectionObserver(es => document.body.classList.toggle('past', !es[0].isIntersecting)).observe($('library'));
  $('dClose').addEventListener('click', closeItem);
  $('scrim').addEventListener('click', closeItem);
  // só o painel mudou: não redesenha a lista (perderia a rolagem e os cartões já carregados)
  const view = () => JSON.stringify({ ...S, open: null });
  addEventListener('popstate', () => { const was = view(); readURL(); if ((DATA === 'ready' || PART && DRAWN) && was === view()) syncDrawer(); else render(); });

  // ── abertura: "Eu preciso [juntar um PDF]" e a resposta, na fala da Helena ──
  // Um <select> transparente cobre a parte que muda: teclado, leitor de tela e o seletor do próprio celular.
  // Digitar na busca completa a mesma frase; sem resposta certa, ela pensa e a página mostra os resultados.
  const heroOn = () => browsing() || (!!S.q && !S.cat && !S.fav && !S.pick && (!S.only || S.only === 'simple') && !S.list && S.type !== 'repos');
  const has = (o, i) => o[4][i];
  // atributos de tasks.js: [coluna da comparação, frase quando sim, frase quando não, "ainda não conferi…"]
  const FACTS = [0, 1, 2, 3, 4].map(i => ['c', 'y', 'n', 'u'].map(k => t(`fact.${i}${k}`))), COLS = PT ? [0, 1, 2, 3, 4] : [0, 1, 2, 4];
  // [opção, atende a todos os pedidos?]: a primeira que atende a tudo; se nenhuma, a que atende a mais
  function pickFor(a) {
    if (a.option) return [a.option, true];
    const asks = a.asks.filter(i => COLS.includes(i)), n = o => asks.filter(i => has(o, i) === '1').length, all = [...a.task.o].sort((x, y) => n(y) - n(x));
    return [all[0], n(all[0]) === asks.length];
  }
  const phrase = (() => {
    const box = $('hero'), sel = $('phS'), out = $('phOut'), word = $('phT'), raven = $('ravenBox');
    const groups = ['imagem', 'video', 'som', 'texto', 'arquivos', 'estudo', 'trabalho', 'computador', 'seguranca', 'lazer'].map(g => [g, t('grp.' + g)]);
    if (!box || !TASKS.length) return { sync() {}, groups };
    let now = null, chosen = null, wait = 0, dots = 0, first = true, lastQ = '', asked = false, quiet = false;
    // "Tipo Notion, só que open source": cada programa de swaps.js vira uma tarefa como as outras
    const SWAPS = (window.SWAPS || []).map(([app, o]) => ({ id: 'troca-' + norm(app).replace(/\W+/g, '-'), app, nome: app.replace(/^(Adobe|Microsoft) /, ''), t: [`replace ${app}`, `trocar o ${app}`], o: o.map(([n, u, d]) => [n, u, d, null, '????']) }));
    const ALL = [...SWAPS, ...TASKS], pre = $('phPre'), pos = $('phPos'), alts = $('phAlts');
    const bare = x => norm(x).replace(/^(adobe|microsoft|google) /, ''), NICK = { 'google fotos': 'google photos', 'pacote office': 'office', premiere: 'premiere pro', gpt: 'chatgpt', 'chat gpt': 'chatgpt' };
    // "notion", "alternativa ao notion", "tipo photoshop", "slack open source"
    function swapFor(q) {
      if (!heroOn()) return null;
      let k = norm(q).replace(/[?!.,]/g, ' ').replace(/^\s*(uma? |algo )?(alternativas?|substitut[oa]s?|parecid[oa]|programa|app|tipo|like|alternatives?|replacement|replace|trocar|substituir)\s+/, '').replace(/^(tipo|a|ao|aos|do|da|o|to|for|com|como)\s+/, '')
        .replace(/\s+(so que )?(but )?(open ?source|gratis|gratuit[oa]|free|livre|de graca|alternatives?|alternativas?)\s*$/, '').replace(/\s+/g, ' ').trim();
      k = NICK[k] || k; if (!k || k === 'drive' && !/drive/.test(norm(q))) return null;
      const f = SWAPS.find(x => norm(x.app) === k || bare(x.app) === k); return f ? { task: f, option: null, asks: [] } : null;
    }
    const answer = () => swapFor(S.q) || answerFor();
    const voted = new Map();   // tarefa e ferramenta -> 'sim' ou 'nao', só nesta visita
    sel.innerHTML = (SWAPS.length ? `<optgroup label="${esc(t('grp.troca'))}">${SWAPS.map(x => `<option value="${x.id}">${esc(x.app)}</option>`).join('')}</optgroup>` : '') + groups.map(([g, n]) => `<optgroup label="${esc(n)}">${TASKS.filter(x => x.g === g).map(x => `<option value="${x.id}">${esc(tr(x.t))}</option>`).join('')}</optgroup>`).join('');
    const pose = p => document.dispatchEvent(new CustomEvent('toolbox:pose', { detail: p }));
    // a parte que muda se monta em quadradinhos: cada letra guarda o lugar dela, então nada sai do lugar
    function write(text) {
      clearInterval(dots);
      const parts = text.split(' '), end = parts.pop();
      word.innerHTML = [...parts.map(p => esc(p)), `<span class="ph-end">${esc(end)}<i class="ph-down"></i></span>`].join(' ');
      if (TB.reduced || first) return;
      const ls = [];
      const w = document.createTreeWalker(word, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
      nodes.forEach(n => { const f = document.createDocumentFragment(); [...n.data].forEach(c => { if (c === ' ') return f.append(c); const e = document.createElement('span'); e.className = 'px'; e.textContent = c; f.append(e); ls.push(e); }); n.replaceWith(f); });
      let i = 0; dots = setInterval(() => { for (let k = 0; k < 2; k++) ls[i++]?.classList.remove('px'); if (i >= ls.length) { clearInterval(dots); word.normalize(); } }, 34);
    }
    // o corvo voa da última posição até o nome recomendado
    function perch(from) {
      const at = out.querySelector('.ph-perch'); if (!at) return;
      raven.hidden = false; at.append(raven);
      if (TB.reduced || !from || !raven.animate) return;
      const r = raven.getBoundingClientRect(), x = from.left - r.left, y = from.top - r.top; if (Math.hypot(x, y) < 8) return;
      raven.getAnimations().forEach(a => a.cancel()); raven.classList.add('up'); raven.classList.toggle('flip', x < -20);
      raven.animate([{ transform: `translate(${x}px,${y}px)`, easing: 'ease-out' }, { transform: `translate(${x / 2}px,${Math.min(0, y) - 34}px)`, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 760 })
        .onfinish = () => raven.classList.remove('up', 'flip');
    }
    const fact = (o, i) => ({ 1: t('fact.yes'), 0: t('fact.no') })[has(o, i)] || t('fact.unk');
    function show(a, o) {
      const from = raven.hidden || !raven.offsetWidth ? null : raven.getBoundingClientRect(), f = a.task, [best, ok] = pickFor(a), asks = a.asks.filter(i => COLS.includes(i));
      now = a; chosen = o = o || best;
      alts.hidden = !f.app;
      if (f.app) alts.innerHTML = f.o.map((x, n) => `<li><button type="button" data-opt="${n}" aria-pressed="${x === o}">${icon(x[1], x[0], 22)}<span>${esc(x[0])}</span></button></li>`).join('');
      let note = '';
      if (!ok && o === best) { const no = asks.filter(i => has(o, i) === '0'), unk = asks.filter(i => has(o, i) !== '1' && has(o, i) !== '0'); note = [no.length && t('ph.none'), ...no.map(i => FACTS[i][2]), ...unk.map(i => FACTS[i][3])].filter(Boolean).join(' '); }
      const known = COLS.filter(i => i < 4 && '10'.includes(has(o, i))).map(i => FACTS[i][has(o, i) === '1' ? 1 : 2]).filter(Boolean).join(' ');
      const rest = f.o.filter(x => x !== o), rated = f.o.length > 1 && f.o.every(x => x[4] !== '????');
      const wasOpen = out.querySelector('details')?.open;
      out.innerHTML = `<p class="ph-k">${t(o === best ? 'ph.go' : 'ph.other')}</p>
        <p class="ph-name">${icon(o[1], o[0], 40)}<span>${esc(o[0]).replace(/(\S+)$/, '<span class="ph-last">$1<span class="ph-perch"></span></span>')}</span></p>
        ${note ? `<p class="ph-note">${esc(note)}</p>` : ''}
        ${o[2] ? `<p class="ph-does">${esc(tr(o[2]))}</p>` : ''}
        ${o[3] ? `<p class="ph-weak"><b>${t('ph.weak')}</b> ${esc(tr(o[3]))}</p>` : ''}
        ${known ? `<p class="ph-facts">${esc(known)}</p>` : ''}
        <div class="ph-acts"><a class="btn primary" href="${esc(safeUrl(o[1]))}" target="_blank" rel="noopener">${t('ph.open', { x: esc(o[0]) })}</a>
          ${rest.length && !f.app ? `<span class="ph-or">${t('ans.or')} ${rest.map(x => `<button type="button" class="link" data-opt="${f.o.indexOf(x)}">${esc(x[0])}</button>`).join(', ')}</span>` : ''}</div>
        ${rated ? `<details class="ph-cmp"${wasOpen ? ' open' : ''}><summary>${t('ph.cmp', { n: f.o.length })}</summary><table><thead><tr><td></td>${f.o.map((x, n) => `<th scope="col"${x === o ? ' class="on"' : ''}><button type="button" class="link" data-opt="${n}">${esc(x[0])}</button></th>`).join('')}</tr></thead>
          <tbody>${COLS.map(i => `<tr><th scope="row">${esc(FACTS[i][0])}</th>${f.o.map(x => `<td data-v="${esc(has(x, i))}">${fact(x, i)}</td>`).join('')}</tr>`).join('')}</tbody></table></details>` : ''}
        ${!browsing() || asked ? `<div class="ph-fb" role="group" aria-label="${esc(t('fb.q'))}">${feedback()}</div>${TB.report?.html(o[1].replace(/^https?:\/\//, ''), o[0]) || ''}` : ''}
        ${browsing() ? `<button class="link ph-more" type="button" data-ask="${esc(f.app || tr(f.t))}">${t(f.app ? 'ph.moreApp' : 'ph.more', { x: esc(f.app || '') })}</button>` : ''}`;
      if (!first && !quiet) $('phLive').textContent = t('ph.say', { x: tr(f.t), y: o[0] });
      perch(from); pose('point');
    }
    // "Era isso que você procurava?": conta tarefa, ferramenta e sim/não no GoatCounter; o texto digitado não vai
    const key = () => `${now.task.id}/${chosen[0]}`;
    function feedback() {
      const v = voted.get(key()), next = now.task.o[now.task.o.indexOf(chosen) + 1] || now.task.o.find(x => !voted.has(`${now.task.id}/${x[0]}`));
      if (!v) return `<span>${t('fb.q')}</span> <button type="button" class="btn" data-fb="sim">${t('fb.yes')}</button><button type="button" class="btn" data-fb="nao">${t('fb.no')}</button>`;
      if (v === 'sim') return `<span tabindex="-1">${t('fb.thx')}</span>`;
      return `<span tabindex="-1">${t('fb.sorry')}</span> ${next && next !== chosen ? `<button type="button" class="link" data-opt="${now.task.o.indexOf(next)}">${t('fb.next', { x: esc(next[0]) })}</button>` : ''}
        <button type="button" class="link" data-fb="${browsing() ? 'mais' : 'lista'}">${t('fb.more')}</button><button type="button" class="link" data-fb="busca">${t('fb.again')}</button>`;
    }
    function vote(v) {
      if (v === 'busca') { TB.scrollTo(0, { immediate: true, offset: 0 }); $('q').focus({ preventScroll: true }); return $('q').select(); }
      if (v === 'mais') return update({ q: now.task.app || tr(now.task.t) });
      if (v === 'lista') return TB.scrollTo(document.querySelector('.results-head'), { offset: -TB.barHeight() - 64 });
      voted.set(key(), v);
      try { window.goatcounter?.count?.({ path: `resposta-${v}/${key()}`, title: `${now.task.t[1]}: ${chosen[0]}`, event: true }); } catch {}
      const box = out.querySelector('.ph-fb'); box.innerHTML = feedback(); box.querySelector('span').focus({ preventScroll: true });
      if (v === 'sim') document.dispatchEvent(new Event('toolbox:open')); else pose('think');
    }
    // a frase tem duas formas: "Tipo [programa], só que open source" e "Eu preciso [tarefa]"
    function say(f) {
      box.classList.toggle('swap', !!f.app); sel.value = f.id;
      pre.textContent = t(f.app ? 'ph.like' : 'ph.i'); pos.textContent = f.app ? t('ph.but') : '';
      $('phSpin').textContent = t(f.app ? 'ph.spinApp' : 'ph.spin'); $('phMode').textContent = t(f.app ? 'ph.toTask' : 'ph.toApp');
      write(f.nome || tr(f.t));
    }
    function task(id) { const f = ALL.find(x => x.id === id), was = box.classList.contains('swap'); say(f); show({ task: f, option: null, asks: [] }); if (was !== !!f.app && !first) room(); }
    // reserva a altura da troca mais comprida: a página não pula quando a frase muda sozinha
    const copy = box.querySelector('.ph-copy');
    const room = () => {
      if (!SWAPS.length || !box.classList.contains('swap') || box.classList.contains('on')) { copy.style.minHeight = ''; return; }
      const c = copy.cloneNode(true), w = c.querySelector('#phT'), u = c.querySelector('#phAlts'); let h = 0;
      c.querySelector('select').remove(); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
      c.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;width:${copy.clientWidth}px`; box.append(c);
      SWAPS.filter(f => f.nome.length < 10).forEach(f => {
        const p = f.nome.split(' '), end = p.pop(); w.innerHTML = `${esc(p.join(' '))} <span class="ph-end">${esc(end)}<i class="ph-down"></i></span>`;
        u.innerHTML = f.o.map(x => `<li><button><i style="width:22px"></i><span>${esc(x[0])}</span></button></li>`).join(''); h = Math.max(h, c.offsetHeight);
      });
      c.remove(); copy.style.minHeight = h + 'px';
    };
    addEventListener('resize', room); document.fonts?.ready.then(room);
    const rnd = l => l[Math.floor(Math.random() * l.length)].id;
    const SHORT = SWAPS.filter(x => x.nome.length < 10);   // cabem numa linha: só esses passam sozinhos
    const next = () => task(SWAPS[(SWAPS.indexOf(now?.task) + 1) % SWAPS.length].id);
    const other = () => { asked = false; now?.task.app ? next() : task(rnd(TASKS.filter(x => x.id !== now?.task.id))); };
    // a home mostra um programa depois do outro; para de vez no primeiro toque, clique ou foco na abertura
    let turns = 0, still = TB.reduced || SWAPS.length < 2;
    ['pointerdown', 'focusin', 'keydown'].forEach(e => box.addEventListener(e, () => { still = true; }));
    const turn = setInterval(() => {
      if (still || turns > 8) return clearInterval(turn);
      if (document.hidden || scrollY > 200 || !browsing() || !now?.task.app || box.matches(':hover') || S.open) return;
      turns++; quiet = true; task(SHORT[(SHORT.indexOf(now.task) + 1) % SHORT.length].id); quiet = false;
    }, 4500);
    const unsure = () => { out.innerHTML = `<p class="ph-does">${t(document.querySelector('#main .empty') ? 'ph.nothing' : 'ph.unsure')}</p>`; };
    function reply() {   // a busca parou: completa a frase ou diz que não sabe
      const a = answer(); box.classList.toggle('unsure', !a); box.classList.remove('busy');
      if (a) { if (a.task.id !== now?.task.id || box.dataset.q !== S.q) { say(a.task); show(a); } }
      else { now = null; raven.hidden = true; box.append(raven); unsure(); $('phLive').textContent = out.textContent; pose('think'); }
      box.dataset.q = S.q;
    }
    function sync() {
      clearTimeout(wait);
      const on = !browsing(); box.hidden = !heroOn(); box.classList.toggle('on', on);
      if (box.hidden) { box.dataset.q = ''; now = null; return; }
      if (on) {
        if (S.q === lastQ && box.dataset.q === S.q) { if (!now) unsure(); return; }   // a base terminou de carregar
        const typing = document.activeElement === $('q') && lastQ !== S.q && !enter; lastQ = S.q; enter = false;
        if (!typing || first) reply();
        else { if (!box.dataset.q) { box.classList.add('unsure', 'busy'); raven.hidden = true; box.append(raven); out.innerHTML = `<p class="ph-does">${t('ph.wait')}</p>`; pose('think'); } wait = setTimeout(reply, 420); }   // só troca a resposta quando a pessoa para de digitar
      } else {
        lastQ = ''; box.dataset.q = ''; box.classList.remove('unsure', 'busy');
        if (!now || out.dataset.on === '1') { if (now) task(now.task.id); else task(PRO.level && PRO.goal !== 'swap' ? myTasks()[0].id : SWAPS.length ? SWAPS[0].id : START[0]); }
      }
      out.dataset.on = on ? '1' : ''; first = false; room();
    }
    // tarefas que quase todo mundo já precisou fazer: as primeiras de quem troca para "Eu preciso…"
    const START = ['pdf', 'fundo', 'voz', 'senha', 'transcrever', 'enviar', 'foto', 'curriculo'].filter(id => TASKS.some(x => x.id === id));
    let enter = false;
    sel.addEventListener('change', () => { const f = ALL.find(x => x.id === sel.value); if (browsing()) { asked = true; task(f.id); } else update({ q: f.app || tr(f.t) }, { replace: true }); });
    $('phMode').addEventListener('click', () => { asked = false; task(now?.task.app ? START[Math.floor(Math.random() * START.length)] : SWAPS[0].id); });
    alts.addEventListener('click', e => { const b = e.target.closest('[data-opt]'); if (b && now) { const n = b.dataset.opt; show(now, now.task.o[n]); alts.querySelector(`[data-opt="${n}"]`).focus({ preventScroll: true }); } });
    $('phSpin').addEventListener('click', other); raven.addEventListener('click', () => browsing() && other());
    out.addEventListener('click', e => {
      const b = e.target.closest('[data-opt]'); if (b && now) { const inTable = b.closest('table'), n = b.dataset.opt; show(now, now.task.o[n]); (inTable ? out.querySelector(`table [data-opt="${n}"]`) : out.querySelector('.btn')).focus({ preventScroll: true }); }
      const v = e.target.closest('[data-fb]'); if (v && now) vote(v.dataset.fb);
      if (e.target.closest('.btn.primary')) document.dispatchEvent(new Event('toolbox:open'));
    });
    return { sync, groups, options: () => now ? [chosen, ...now.task.o.filter(x => x !== chosen)] : [], again: () => { now = null; sync(); }, enter: () => { enter = true; } };
  })();

  // ── início ─────────────────────────────────────────────────────────────────
  function initStats() {
  const N = HOME ? HOME.counts : homeCounts();
  document.querySelectorAll('[data-count]').forEach(el => {
    const n = { tools: N.tools, repos: N.repos, picks: N.picks, cats: CATS.length }[el.dataset.count] ?? 0;
    el.textContent = num(n);
    if (window.gsap && !TB.reduced) {
      const o = { v: 0 };
      gsap.to(o, { v: n, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = num(Math.round(o.v)); } });
    }
  });
  }
  const FAMOUS = ['Notion', 'Adobe Photoshop', 'Slack', 'Google Analytics', 'Figma', 'Trello', 'ChatGPT', 'Zapier', 'Vercel',
    'Canva', 'Dropbox', 'Zoom', 'Claude Code', 'Postman', 'Jira', 'Google Docs', '1Password', 'Airtable', 'Miro', 'Obsidian'];
  // ── o que a Helena (hello.js) pode ver e fazer na biblioteca ──
  const isMine = x => x.mine || x.pick;
  TB.lib = {
    ready: () => DATA === 'ready',
    state: () => ({ q: S.q, browsing: browsing(), fav: S.fav, pick: S.pick, n: browsing() ? 0 : list.length, mine: browsing() ? 0 : list.filter(isMine).length, saved: saved.size }),
    go: patch => update({ q: '', type: 'all', cat: '', sec: '', sub: '', sort: 'rec', pick: false, fav: false, lang: '', lic: '', st: '', only: '', list: null, open: null, ...patch }, { top: true }),
    only: patch => update(patch, { top: true }),
    open: id => openItem(id),
    totals: () => HOME ? HOME.counts : homeCounts(),
    groups: () => phrase.groups, tasks: g => TASKS.filter(x => x.g === g).map(x => tr(x.t)),
    apps: () => { const n = {}; ITEMS.forEach(x => (x.alt || []).forEach(a => { n[a] = (n[a] || 0) + 1; })); return FAMOUS.filter(a => n[a] >= 3); },
    // indicações para a busca atual: a resposta da tarefa, depois as escolhas da Helena, depois as mais bem colocadas
    best: () => {
      const a = answerFor(), u = a && normUrl((a.option || pickFor(a)[0])[1]), first = u && ITEMS.find(x => x.kind === 't' && normUrl(x.url) === u);
      return [...new Set([first, ...list.filter(isMine), ...list.slice(0, 5)].filter(Boolean))].slice(0, 6).map(x => ({ id: x.id, name: x.name, mine: x === first || !!isMine(x) }));
    },
    // do que dá para reclamar na tela atual: as ferramentas da lista aberta ou da resposta. [endereço, nome]
    shown: () => (S.why && cause() ? cause().o : phrase.options()).map(o => [o[1].replace(/^https?:\/\//, ''), o[0]]),
    profile: () => PRO,
    setProfile: p => { savePro(p); kitOpen = undefined; renderIndex(); if (browsing() && document.querySelector('#main .chapter')) renderChapters(); phrase.again(); },
    lucky: () => { const p = ITEMS.filter(x => isMine(x) && !x.archived), x = p[Math.floor(Math.random() * p.length)]; return x && { id: x.id, name: x.name, mine: true }; },
  };
  // descrições em PT (projetos e ferramentas): carregadas só no modo PT; cai no inglês se faltar ou falhar.
  // ferramenta sem descrição mostra o assunto, já traduzido. O texto em inglês fica em x.en e no x.hay (a busca acha pelos dois)
  const applyPt = map => {
    const isPt = I18N.lang === 'pt';
    for (const x of ITEMS) {
      // a nota em português que aparece no cartão também é achada pela busca
      if (isPt && !x.ptTags && x.tags.length) { x.ptTags = true; for (const g of x.tags) { const n = note(x, g); if (n !== g) x.hay += ' ' + norm(n); } }
      if (x.en || (x.kind !== 'r' && !isPt)) continue;
      const pt = Object.hasOwn(map, x.desc) ? map[x.desc] : !isPt || x.kind !== 't' ? '' : x.desc === x.sub ? I18N.topic(x.sub) : x.desc === x.section ? secName(x.section) : '';
      if (pt && pt !== x.desc) { x.hay += ' ' + norm(pt); x.en = x.desc; x.desc = pt; }
    }
  };
  let shownOnce = false;
  const firstShow = () => {
    if (shownOnce) return; shownOnce = true; persist();
    requestAnimationFrame(() => setTimeout(() => { initStats(); TB.smooth(); TB.intro(); }));   // depois de os cartões aparecerem: a animação obriga a medir a página
  };
  // primeira etapa: a home aparece com o home.json, sem esperar a base
  function bootHome(h) {
    setHome(h); I18N.addTags(h.tags); initData(h.tools, h.repos); indexItems(); applyPt(I18N.lang === 'pt' ? h.pt : h.en);
    DATA = 'home'; readURL(); syncControls(); renderWaiting(); firstShow();
  }
  // segunda etapa: a base inteira chegou. A home já desenhada fica como está (os cartões são os mesmos)
  const boot = () => {
    if (qt) typed();   // o que foi digitado há menos de 180 ms também conta
    const open = DATA === 'home' && S.open;
    DATA = 'ready'; $('main').removeAttribute('aria-busy');
    readURL();
    const keepHome = !!document.querySelector('#main .kits') && !document.querySelector('#main .skeleton') && browsing() && S.sort === 'rec';
    HOME = null;
    render({ keepHome }); firstShow();
    // painel: se já estava aberto, só completa as listas (mais como esta, parecidos), sem mexer no foco nem na rolagem
    if (keepHome && (!open || open !== S.open)) syncDrawer();
    else if (keepHome && S.open) { const b = $('dBody'), y = b.scrollTop, f = b.contains(document.activeElement); if (!f) { b.innerHTML = drawerHtml(BY_ID.get(S.open)); b.scrollTop = y; } if (S.open.startsWith('r:')) fillSimilar(BY_ID.get(S.open)); }
  };
  // ── carga da base ──────────────────────────────────────────────────────────
  // Numa busca, as ferramentas aparecem assim que chegam e os projetos entram depois; em ?type=repos, o contrário.
  // As traduções vêm em pt_tools.json e pt_repos.json: só os textos, na ordem da lista (build_home.js). A assinatura
  // confirma que são da mesma lista; se não forem, valem os dicionários completos (desc_pt*.json)
  const PTBR = I18N.lang === 'pt', HERE = {}, GOT = {};
  const json = r => r.ok ? r.json() : Promise.reject(r.status), soft = f => f.then(json).catch(() => null);
  const GET = {
    t: () => fetch('tools.json?v=35424fb3').then(json),
    r: () => fetch('repos.json?v=9b347a3a').then(json),
    ptt: () => soft(fetch('pt_tools.json?v=366a3514')),
    ptr: () => soft(fetch('pt_repos.json?v=6aa5c099')),
    tags: () => soft(fetch('tags_pt.json?v=d954b296')).then(m => m && I18N.addTags(m)),
    old: () => Promise.all([soft(fetch('desc_pt.json?v=b8f53f03')), soft(fetch('desc_pt_tools.json?v=d4f84b34'))]).then(m => Object.assign({}, ...m)),
  };
  const need = k => GOT[k] ||= GET[k]().then(v => { HERE[k] = true; return v; });
  function signOf(raw) {
    let h = raw.length;
    for (const o of raw) h = Math.imul(h ^ o.name.length * 7919 ^ o.name.charCodeAt(0) ^ (o.desc || '').length << 8, 16777619) >>> 0;
    return h.toString(36);
  }
  async function ptMap(k, raw) {
    const f = await need('pt' + k);
    if (f?.s !== signOf(raw)) return need('old');
    const map = Object.create(null);
    raw.forEach((o, i) => { if (f.d[i]) map[o.desc || o.sub || o.section] = f.d[i]; });
    return map;
  }
  // qual tipo basta para a tela atual ('t', 'r'); vazio = só com a base inteira
  function soon() {
    const p = new URLSearchParams(location.search), id = p.get('open') || (p.get('tool') ? 't:' : p.get('repo') ? 'r:' : '');
    if (S.why || S.fav || S.list || p.get('list')) return '';
    if (S.type === 'repos') return S.q || id.startsWith('t:') ? '' : 'r';
    return (S.q || S.type === 'tools') && !id.startsWith('r:') ? 't' : '';
  }
  // a base (~5 MB de JSON) é preparada em fatias, para não travar a rolagem e os toques
  const breathe = () => new Promise(r => setTimeout(r));
  async function indexSlow(from) {
    const n = ITEMS.length;
    for (let i = from; i < n; i += 1500) { await breathe(); indexItems(i, Math.min(i + 1500, n - 1)); }
    indexItems(n - 1, n);   // o último item fecha o índice por id
  }
  let running = null, closing = false;
  const startPartial = k => running ||= (async () => {
    if (PTBR) { need('pt' + k); need('tags'); }   // a tela espera por eles também: já começam junto
    const raw = await need(k), [map] = await Promise.all([PTBR ? ptMap(k, raw) : null, PTBR ? need('tags') : null]);
    const other = k === 't' ? 'r' : 't';
    need(other).catch(() => {}); if (PTBR) need('pt' + other);   // baixam enquanto esta metade é preparada
    if (closing || soon() !== k) return void (running = null);   // a pessoa mudou de tela: segue o caminho comum
    const rest = ITEMS.splice(0).filter(x => x.kind !== k);       // da home: continua à mão até a outra metade chegar
    initData(k === 't' ? raw : [], k === 'r' ? raw : []); ITEMS.unshift(...rest);
    await indexSlow(rest.length);
    if (map) applyPt(map);
    if (qt) typed();   // digitado há menos de 180 ms: também conta
    PART = other; DATA = 'partial';
    readURL(); render();
  })();
  async function addRest(T, R) {
    const k = PART, raw = k === 't' ? T : R, map = PTBR ? await ptMap(k, raw) : null;
    ITEMS.splice(0, Infinity, ...ITEMS.filter(x => x.kind !== k));
    const from = ITEMS.length;
    initData(k === 't' ? raw : [], k === 'r' ? raw : []);
    await indexSlow(from);
    if (map) applyPt(map);
    ITEMS.sort((a, b) => a.ord - b.ord);
    PART = '';
    if (!DRAWN) return boot();
    DATA = 'ready'; HOME = null;
    if (qt) typed();
    else if (S.type === 'all') {   // entram os projetos; foco, painel e rolagem ficam onde estavam
      const a = document.activeElement, id = a?.closest?.('#main .card')?.dataset.open, at = id && [...a.closest('.card').querySelectorAll('a,button')].indexOf(a);
      render({ keepPanel: true });
      if (id) [...document.querySelectorAll('#main .card')].find(c => c.dataset.open === id)?.querySelectorAll('a,button')[at]?.focus({ preventScroll: true });
    } else { renderIndex(); updateTypeCounts(); }
    firstShow();
  }
  // descrições que entram depois dos cartões: em português, quando a tela esperou os dois tipos; em inglês, só as que vieram em chinês, coreano ou japonês
  const describe = maps => maps.then(m => {
    applyPt(Object.assign({}, ...m));
    if (S.q && !S.open && PTBR) return render();   // a busca também procura no texto em português
    document.querySelectorAll('#main [data-open]').forEach(el => {
      const d = el.querySelector('.c-desc, .r-desc'), x = BY_ID.get(el.dataset.open);
      if (x && PTBR) { const sp = el.querySelectorAll('.c-meta .tg'); cardTags(x).forEach((tg, i) => { if (sp[i]) sp[i].innerHTML = hl(note(x, tg)); }); }
      if (!d || !x?.en) return;
      if (x.kind === 't' && !showDesc(x)) d.remove(); else d.innerHTML = hl(x.desc);
    });
    const o = S.open && BY_ID.get(S.open), dd = document.querySelector('#dBody .d-desc');
    if (o?.en && dd) dd.textContent = tidy(o.desc);
    const dt = document.querySelector('#dBody .d-tags');
    if (o && dt && PTBR) dt.textContent = plainTags(o.tags).map(tg => note(o, tg, true)).join(', ');
    // "mais como esta" no painel
    if (o) document.querySelectorAll('#dBody [data-open]').forEach(el => { const d = el.querySelector('.r-desc'), x = BY_ID.get(el.dataset.open); if (d && x?.en) d.textContent = tidy(x.desc); });
  }).catch(() => {});
  async function loadAll() {
    try {
      const k = soon();
      if (k) await startPartial(k);   // o outro tipo só começa a baixar depois: os dois juntos dividiriam a conexão
      else if (early) { await need('t'); if (soon() === 't') await startPartial('t'); }
      const [T, R] = await Promise.all([need('t'), need('r')]);
      while (running && !PART) await running;
      closing = true;
      const half = !!PART;
      if (half) await addRest(T, R);
      else {
        const old = ITEMS.splice(0);   // a home continua clicável: BY_ID só troca no fim
        try { initData(T, R); } catch (e) { ITEMS.splice(0, Infinity, ...old); throw e; }
        await indexSlow(0);
        if (HOME) applyPt(PTBR ? HOME.pt : HOME.en);
        boot();
      }
      if (!PTBR) describe(soft(fetch('desc_en.json?v=268dd540')).then(m => [m]));
      else if (!half) describe(Promise.all([ptMap('t', T), ptMap('r', R), need('tags')]).then(m => m.slice(0, 2)));
    } catch (err) {
      console.error('toolbox: falha ao carregar os dados', err);
      if (!PART) { DATA = 'error'; return renderWaiting(); }
      FAIL = true;   // metade já está na tela: ela fica, com o aviso no lugar da outra
      const w = DRAWN && document.querySelector('#main .results > .more-line'); if (w) w.textContent = t('load.errRepos'); else if (!DRAWN) renderWaiting();
    }
  }
  // links da home anterior: #q=busca, #t=tarefa, #explore
  const hash = /^#(q|t)=(.+)/.exec(location.hash);
  if (hash || location.hash === '#explore') {
    let v = ''; try { v = hash ? decodeURIComponent(hash[2]) : ''; } catch {}
    if (hash?.[1] === 't') v = tr(TASKS.find(x => x.id === v)?.t);
    const p = new URLSearchParams(location.search); if (v) p.set('q', v);
    history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
  }
  readURL(); render();   // já mostra a busca do link e o aviso de carregando
  const early = browsing() && S.sort === 'rec';   // entrou pela home
  if (early) fetch('home.json?v=e5432fa5').then(r => r.ok ? r.json() : Promise.reject(r.status)).then(bootHome)
    .catch(err => console.warn('toolbox: home.json falhou, esperando a base inteira', err)).then(loadAll);
  else loadAll();
})();

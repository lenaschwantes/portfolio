// toolbox — a frase da abertura ("Eu preciso [tirar] [a voz de uma música]") e os kits da home. Editado à mão.
// Depois de editar: node scripts/test_answers.js && python scripts/stamp_assets.py
//
// PHRASE: verbo → complementos. O último campo é o id da resposta em answers.js. Textos em [en, pt].
window.PHRASE = [
  { v: ['remove', 'tirar'], o: [
    [['the vocals from a song', 'a voz de uma música'], 'vocals'],
    [['an object from a photo', 'um objeto de uma foto'], 'erase-object'],
    [['private data from a text', 'dados sensíveis de um texto'], 'redact']] },
  { v: ['create', 'criar'], o: [
    [['a voice-over', 'uma narração'], 'tts'],
    [['a soundtrack', 'uma trilha musical'], 'music'],
    [['an image for an ad', 'uma imagem para anúncio'], 'image-ai'],
    [['a short AI video', 'um vídeo curto com IA'], 'video-ai'],
    [['icons and vectors', 'ícones e vetores'], 'icons'],
    [['sound for a silent clip', 'som para um vídeo mudo'], 'sfx']] },
  { v: ['convert', 'converter'], o: [
    [['or compress a video', 'ou comprimir um vídeo'], 'video-compress'],
    [['many videos at once', 'muitos vídeos de uma vez'], 'video-batch'],
    [['a document into audio', 'um documento em áudio'], 'doc-audio']] },
  { v: ['chat', 'conversar'], o: [[['with my PDFs', 'com os meus PDFs'], 'chat-pdf']] },
  { v: ['check', 'conferir'], o: [
    [['if a site is safe', 'se um site é confiável'], 'safe-site'],
    [['if my PC can run an AI', 'se o meu PC aguenta uma IA'], 'can-run']] },
  { v: ['save', 'guardar'], o: [
    [['my links', 'os meus links'], 'bookmarks'],
    [['pages to read later', 'páginas para ler depois'], 'read-later']] },
  { v: ['compare', 'comparar'], o: [
    [['AI models', 'modelos de IA'], 'which-model'],
    [['AI prices', 'preços de IA'], 'model-price'],
    [['screens made by AI', 'telas feitas por IA'], 'design-compare']] },
  { v: ['show up', 'aparecer'], o: [[['on video without my face', 'em vídeo sem mostrar o rosto'], 'avatar']] },
  { v: ['clone', 'clonar'], o: [[['my own voice', 'a minha própria voz'], 'clone-voice']] },
  { v: ['search', 'pesquisar'], o: [[['the web by meaning', 'na web pelo significado'], 'semantic-search']] },
  { v: ['write', 'montar'], o: [[['an FFmpeg command', 'um comando FFmpeg'], 'ffmpeg']] },
  { v: ['test', 'testar'], o: [[['prompts and agents', 'prompts e agentes'], 'test-prompts']] },
  { v: ['summarize', 'resumir'], o: [[['thousands of items cheaply', 'milhares de itens gastando pouco'], 'batch-classify']] },
];

// KITS: uma ferramenta por passo, na ordem de uso. Só entram ferramentas que estão na biblioteca como escolha da Helena.
window.KITS = [
  { id: 'video', name: ['make videos without showing my face', 'fazer vídeos sem mostrar o rosto'], steps: [
    [['Find ideas and hooks', 'Achar ideias e ganchos'], 'TextFX', 'https://textfx.withgoogle.com/'],
    [['Record the voice-over', 'Gerar a narração'], 'ElevenLabs', 'https://elevenlabs.io/'],
    [['Put an avatar on screen', 'Pôr um avatar na tela'], 'veadotube mini', 'https://olmewe.itch.io/veadotube-mini'],
    [['Add a soundtrack', 'Criar a trilha'], 'Suno', 'https://suno.com/'],
    [['Shrink the final file', 'Comprimir o arquivo final'], 'CompressO', 'https://compresso.codeforreal.com/']] },
  { id: 'launch', name: ['launch a product', 'lançar um produto'], steps: [
    [['Look at the competition', 'Pesquisar os concorrentes'], 'Perplexity', 'https://www.perplexity.ai/'],
    [['Brainstorm the pitch', 'Achar o jeito de vender'], 'TextFX', 'https://textfx.withgoogle.com/'],
    [['Make the icons', 'Criar os ícones'], 'Recraft', 'https://www.recraft.ai/'],
    [['Make images and the ad', 'Fazer as imagens e o anúncio'], 'Google Flow', 'https://flow.google.com/'],
    [['Narrate the ad', 'Narrar o anúncio'], 'ElevenLabs', 'https://elevenlabs.io/']] },
  { id: 'study', name: ['study something hard', 'estudar um assunto difícil'], steps: [
    [['Find the papers', 'Achar os artigos'], 'Elicit', 'https://elicit.com/'],
    [['Ask your documents', 'Perguntar aos documentos'], 'NotebookLM', 'https://notebooklm.google.com/'],
    [['Listen on the go', 'Ouvir no caminho'], 'Google Illuminate', 'https://illuminate.google.com/'],
    [['Keep the links', 'Guardar os links'], 'Raindrop.io', 'https://raindrop.io/']] },
  { id: 'local-ai', name: ['run AI on my own computer', 'rodar IA no meu computador'], steps: [
    [['See what your PC can run', 'Ver o que o PC aguenta'], 'Can I Run AI Locally', 'https://www.canirun.ai/'],
    [['Run the model', 'Rodar o modelo'], 'Ollama', 'https://ollama.com/'],
    [['Chat in a nice window', 'Conversar numa tela boa'], 'Open WebUI', 'https://openwebui.com/'],
    [['Use your own files', 'Usar os seus arquivos'], 'AnythingLLM', 'https://anythingllm.com/']] },
  { id: 'ai-app', name: ['build an app with AI', 'criar um app com IA'], steps: [
    [['Choose the model', 'Escolher o modelo'], 'Artificial Analysis', 'https://artificialanalysis.ai/'],
    [['Work out the cost', 'Calcular o custo'], 'models.dev', 'https://models.dev/'],
    [['Test the prompts', 'Testar os prompts'], 'promptfoo', 'https://www.promptfoo.dev/'],
    [['Hide private data', 'Ocultar dados sensíveis'], 'Privatiser', 'https://privatiser.net/']] },
  { id: 'safe', name: ['check a suspicious site', 'conferir um site suspeito'], steps: [
    [['Check the blocklists', 'Ver se está em listas de bloqueio'], 'URL Void', 'https://www.urlvoid.com/'],
    [['See what the page loads', 'Ver o que a página carrega'], 'URLScan', 'https://urlscan.io/'],
    [['Check its reputation', 'Conferir a reputação'], 'Talos', 'https://talosintelligence.com/'],
    [['Get warned next time', 'Ser avisada da próxima vez'], 'FMHY SafeGuard', 'https://fmhy.github.io/FMHY-SafeGuard/']] },
];

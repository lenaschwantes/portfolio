// toolbox — a frase da abertura ("Eu preciso [tirar] [a voz de uma música]") e os kits da home. Editado à mão.
// Depois de editar: node scripts/test_answers.js && python scripts/stamp_assets.py
//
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

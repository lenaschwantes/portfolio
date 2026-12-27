// toolbox — "Tipo Notion, só que open source": programa pago e o que usar no lugar, a primeira opção é a recomendada.
// Só entra o que é open source de verdade (n8n, NocoDB, Open WebUI e Outline ficam de fora por causa da licença).
// [programa, [[nome, url, [en, pt]], …]]. Depois de editar: node scripts/test_tasks.js && python scripts/stamp_assets.py
window.SWAPS = [
  ['Notion', [
    ['AppFlowy', 'https://appflowy.io/', ['Notes, wikis and tasks in one app, on your computer or phone.', 'Notas, wikis e tarefas num app só, no computador ou no celular.']],
    ['Siyuan', 'https://b3log.org/siyuan/en', ['Notes that link to each other and work offline.', 'Notas que se ligam umas às outras e funcionam sem internet.']],
    ['Memos', 'https://usememos.com/', ['Quick notes on a server of your own.', 'Notas rápidas, num servidor seu.']]]],
  ['Adobe Photoshop', [
    ['GIMP', 'https://www.gimp.org/', ['A complete photo editor for your computer.', 'Editor de fotos completo, para o computador.']],
    ['Krita', 'https://krita.org/en/', ['Made for drawing and digital painting.', 'Feito para desenho e pintura digital.']],
    ['PixiEditor', 'https://pixieditor.net/', ['Pixel art, drawing and image editing.', 'Pixel art, desenho e edição de imagem.']]]],
  ['Google Photos', [
    ['Immich', 'https://immich.app/', ['Backs up your phone’s photos to a server of your own.', 'Guarda as fotos do celular num servidor seu.']],
    ['Ente', 'https://ente.io/', ['Photo storage with end-to-end encryption.', 'Guarda fotos com criptografia de ponta a ponta.']],
    ['Piwigo', 'https://piwigo.org/', ['An online gallery to organize and share albums.', 'Galeria na internet para organizar e mostrar álbuns.']]]],
  ['ChatGPT', [
    ['LibreChat', 'https://librechat.ai/', ['One chat screen for several AI models.', 'Uma tela de conversa para vários modelos de IA.']],
    ['AnythingLLM', 'https://anythingllm.com/', ['Chat with your own documents, on your computer.', 'Converse com os seus documentos, no seu computador.']],
    ['Khoj', 'https://khoj.dev/', ['An assistant that searches your notes and files.', 'Assistente que procura nas suas notas e arquivos.']]]],
  ['Figma', [
    ['Penpot', 'https://penpot.app/', ['Interface design and prototypes, right in the browser.', 'Desenho de telas e protótipos, direto no navegador.']],
    ['Grida', 'https://grida.co/', ['A design canvas in the browser.', 'Tela de design no navegador.']],
    ['Quant-UX', 'https://quant-ux.com', ['Prototypes you can test with real people.', 'Protótipos para testar com pessoas de verdade.']]]],
  ['1Password', [
    ['Bitwarden', 'https://bitwarden.com/', ['A password manager for phone and computer.', 'Gerenciador de senhas para celular e computador.']],
    ['VaultWarden', 'https://github.com/dani-garcia/vaultwarden', ['A light server to host your own Bitwarden passwords.', 'Servidor leve para hospedar as suas senhas do Bitwarden.']],
    ['Passbolt', 'https://passbolt.com', ['Passwords shared with a team.', 'Senhas compartilhadas com a equipe.']]]],
  ['Microsoft Office', [
    ['LibreOffice', 'https://www.libreoffice.org/', ['Documents, spreadsheets and slides, on your computer.', 'Textos, planilhas e apresentações, no computador.']],
    ['CryptPad', 'https://cryptpad.fr/', ['Documents edited together in the browser, encrypted.', 'Documentos em grupo no navegador, com criptografia.']],
    ['Collabora Online', 'https://www.collaboraonline.com', ['LibreOffice in the browser, on a server of your own.', 'O LibreOffice no navegador, num servidor seu.']]]],
  ['Google Drive', [
    ['NextCloud', 'https://nextcloud.com/', ['Files, calendar and contacts on a server of your own.', 'Arquivos, agenda e contatos num servidor seu.']],
    ['SeaFile', 'https://www.seafile.com/en/home/', ['Fast file sync on a server of your own.', 'Sincroniza arquivos num servidor seu.']],
    ['Puter', 'https://puter.com/', ['A desktop in the browser, with your files.', 'Uma área de trabalho no navegador, com os seus arquivos.']]]],
  ['Adobe Illustrator', [
    ['Inkscape', 'https://inkscape.org/', ['Vector drawing for logos, icons and illustration.', 'Desenho vetorial para logos, ícones e ilustração.']],
    ['Graphite', 'https://graphite.art', ['Vector drawing in the browser.', 'Desenho vetorial no navegador.']],
    ['Penpot', 'https://penpot.app/', ['Vectors and interface design, in the browser.', 'Vetores e desenho de telas, no navegador.']]]],
  ['Adobe Premiere Pro', [
    ['Kdenlive', 'https://kdenlive.org/en/', ['Video editing with several tracks and effects.', 'Edição de vídeo com várias faixas e efeitos.']],
    ['Shotcut', 'https://shotcut.org/', ['Video editing that opens almost any format.', 'Edição de vídeo que abre quase todo formato.']],
    ['OpenShot', 'https://www.openshot.org/', ['Simple video editing, good for a first project.', 'Edição de vídeo simples, boa para começar.']]]],
  ['Slack', [
    ['Zulip', 'https://zulip.com/', ['Team chat organized by topic.', 'Conversa de equipe organizada por assunto.']],
    ['Rocket.Chat', 'https://rocket.chat/', ['Team chat on a server of your own.', 'Conversa de equipe num servidor seu.']],
    ['Mattermost', 'https://mattermost.com/', ['Channels and files for teams, on your own server.', 'Canais e arquivos para equipes, num servidor seu.']]]],
  ['Trello', [
    ['WeKan', 'https://github.com/wekan/wekan', ['Boards with cards, very close to Trello.', 'Quadros com cartões, bem parecido com o Trello.']],
    ['Plane', 'https://plane.so/', ['Projects, tasks and team cycles.', 'Projetos, tarefas e ciclos de equipe.']],
    ['Super Productivity', 'https://super-productivity.com/', ['Personal tasks with a timer.', 'Tarefas pessoais com marcador de tempo.']]]],
  ['Zoom', [
    ['Jitsi', 'https://jitsi.org/', ['Video calls in the browser.', 'Chamadas de vídeo no navegador.']],
    ['Wire', 'https://wire.com/en/download/', ['Encrypted messages and calls.', 'Mensagens e chamadas com criptografia.']]]],
  ['Adobe Lightroom', [
    ['darktable', 'https://www.darktable.org/', ['Organizes and develops RAW photos.', 'Organiza e revela fotos em RAW.']],
    ['RawTherapee', 'https://www.rawtherapee.com/', ['Fine control when developing RAW photos.', 'Ajuste fino na revelação de fotos em RAW.']],
    ['RapidRAW', 'https://www.getrapidraw.com/', ['A RAW photo editor with a simpler screen.', 'Editor de fotos em RAW com uma tela mais simples.']]]],
  ['Loom', [
    ['OBS Studio', 'https://obsproject.com/', ['Records your screen and also streams live.', 'Grava a tela e também transmite ao vivo.']],
    ['ShareX', 'https://getsharex.com/', ['Screenshots and screen recording on Windows.', 'Captura e gravação de tela no Windows.']],
    ['Screenity', 'https://screenity.io', ['Records the screen from inside Chrome.', 'Grava a tela de dentro do Chrome.']]]],
  ['Miro', [
    ['Excalidraw', 'https://excalidraw.com/', ['A whiteboard with a hand-drawn look.', 'Quadro branco com cara de desenho à mão.']],
    ['draw.io', 'https://www.drawio.com', ['Diagrams and flowcharts.', 'Diagramas e fluxogramas.']]]],
  ['Todoist', [
    ['Vikunja', 'https://vikunja.io/', ['Lists, boards and reminders.', 'Listas, quadros e lembretes.']],
    ['Super Productivity', 'https://super-productivity.com/', ['Tasks with a timer and breaks.', 'Tarefas com marcador de tempo e pausas.']],
    ['Donetick', 'https://donetick.com', ['Recurring chores, shared with the people at home.', 'Tarefas de casa que se repetem, divididas entre as pessoas.']]]],
  ['Obsidian', [
    ['Joplin', 'https://joplinapp.org/', ['Notes that sync between phone and computer.', 'Notas sincronizadas entre celular e computador.']],
    ['Siyuan', 'https://b3log.org/siyuan/en', ['Notes that link to each other and work offline.', 'Notas que se ligam umas às outras e funcionam sem internet.']],
    ['Memos', 'https://usememos.com/', ['Quick notes on a server of your own.', 'Notas rápidas, num servidor seu.']]]],
  ['Zapier', [
    ['ActivePieces', 'https://activepieces.com', ['Connects apps and automates tasks.', 'Conecta apps e automatiza tarefas.']],
    ['Automa', 'https://www.automa.site/', ['Automates clicks and forms in the browser.', 'Automatiza cliques e formulários no navegador.']],
    ['Windmill', 'https://windmill.dev', ['Automation for people who write scripts.', 'Automação para quem escreve scripts.']]]],
  ['Google Analytics', [
    ['Umami', 'https://umami.is/', ['Simple visit numbers for your site.', 'Visitas do seu site, em números simples.']],
    ['Plausible', 'https://plausible.io', ['All your visits on one screen, without cookies.', 'Todas as visitas numa tela só, sem cookies.']],
    ['Matomo', 'https://matomo.org', ['Detailed reports, closer to Google’s.', 'Relatórios detalhados, mais parecidos com os do Google.']]]],
  ['Postman', [
    ['hoppscotch', 'https://hoppscotch.io/', ['Tests APIs in the browser.', 'Testa APIs no navegador.']],
    ['Yaak', 'https://yaak.app/', ['Tests APIs in a desktop app.', 'Testa APIs num app de computador.']],
    ['Mockoon', 'https://mockoon.com', ['Creates fake APIs for testing.', 'Cria APIs de mentira para testar.']]]],
  ['Claude Code', [
    ['Aider', 'https://aider.chat/', ['Writes code with you in the terminal.', 'Programa com você no terminal.']],
    ['Cline', 'https://github.com/cline/cline', ['A coding agent inside VS Code.', 'Agente de programação dentro do VS Code.']],
    ['Codex CLI', 'https://learn.chatgpt.com/docs/codex/cli', ['OpenAI’s agent for the terminal.', 'O agente da OpenAI para o terminal.']]]],
];

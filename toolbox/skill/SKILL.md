---
name: toolbox
description: Use sempre que o usuário precisar achar, escolher ou avaliar uma ferramenta, site, app, extensão, repo ou lib, ex. "qual ferramenta uso pra X", "tem um site/app grátis que faça Y", "que repo eu uso pra X", "qual lib pra isso", "tem algo pronto pra Y", "quero construir X, o que eu aproveito?", "alternativa ao Photoshop", "alternativas a org/repo", "tem uma skill do Claude pra X?", ou antes de sugerir qualquer ferramenta externa de memória. Também pra ideias de projeto ou produto ("o que dá pra construir com X", "/toolbox ideias", "/toolbox produtos"). Busca em ravena's toolbox (~15k ferramentas e ~6k repos curados) e no GitHub ao vivo.
---

# ravena's toolbox

Busca nas ferramentas e repos de [ravena's toolbox](https://helena.schwantes.com.br/toolbox/) e no GitHub ao vivo.

**Regra: nunca recomendar repo, lib ou ferramenta de memória. Toda recomendação sai de uma rodada do `toolbox.py`** (na pasta desta skill), nunca de busca improvisada.

## Pedido → comando

```bash
# ferramenta pronta pra usar (site, app, extensão)
python toolbox.py --tools "remover fundo|background remov"
# alternativa a um app pago: o nome dele entra na busca
python toolbox.py --tools "photoshop"
# projeto: libs e repos pra construir algo
python toolbox.py --local "whisper|transcri" --gh "speech to text" --lang python
# alternativas a um repo
python toolbox.py --similar owner/repo --gh "2 ou 3 palavras do que ele faz"
# skill ou plugin do Claude
python toolbox.py --local "seo|audit" --cat "Claude Skills"
# avaliar um repo citado (arquivado ou abandonado? emende com --similar)
gh repo view owner/repo --json nameWithOwner,pushedAt,isArchived,stargazerCount,licenseInfo
```

- **Ideias** do que construir: modo ideias, abaixo.
- **Relatório grande de produtos** (`/toolbox produtos`): se existir `produtos.md` ao lado deste arquivo, leia e siga; senão, modo ideias.

Se a resposta puder ser ferramenta ou lib, junte `--tools` com `--local`/`--gh` na mesma chamada. Nos comandos, use o caminho completo do `toolbox.py`. Precisa de Python 3; o [gh CLI](https://cli.github.com) logado só é preciso pro GitHub ao vivo. Algo falhou? `python toolbox.py --check` diz o que funciona.

## Como buscar bem

- **Termos** (`--tools`, `--local`): 2 a 6, separados por `|`, **em português e em inglês** (`"nota fiscal|invoice"`). Cada termo casa no início da palavra e ignora acentos, então corte o final pra pegar variações (`transcri` acha transcrição e transcribe). Regex também vale.
- `--gh`: até 3 queries, em inglês, no máximo 3 palavras cada, sem aspas.
- `--sem-cadastro`: só ferramentas que declaram não exigir conta. Muitas não informam: se vier pouco, rode sem o filtro e avise.
- `--gratis`: tira as marcadas como pagas ou com plano pago. Sem marcação não é garantia de que é grátis.
- `--tcat` (categoria da ferramenta, basta parte do nome): AI, Developer, Games, Game dev, Business, Internet & Search, Privacy & Security, Files & PDF, Text & Writing, Image & Design, Video, Audio, Social Media, System, Linux & macOS, Mobile, Learning, Useful Sites. Geradores de imagem, vídeo e voz por IA ficam em `AI`.
- `--lang`: o compilado de repos só tem Python e JavaScript; pra outra linguagem, só o GitHub responde.
- `--top N` (padrão 12) e `--downloads N` (padrão 12, `0` desliga e fica mais rápido).
- **Máximo de 2 rodadas por peça.** Não achou? Diga isso e sugira reformular ou construir do zero.

## Ler o resultado

- `avisos`: leia primeiro. Se algo falhou ou o dado não é ao vivo, conte ao usuário.
- `hits`: quantos termos bateram. 1 em termo genérico costuma ser ruído; confira `desc`.
- Ferramentas: `mine` = 💜 a Ravena usa · `pick` = ✔ escolha da curadoria · `starred` = ⭐ favorita do FMHY. Nessa ordem de preferência, se servirem ao pedido. `cadastro` e `preco` valem o que está na base; `tags` traz limites (`10 Daily`, `Unlimited`), plataforma e licença. `alt` = apps que ela substitui.
- Repos: `fonte` = ✅ ambos · 🗂️ compilado · 🧪 candidato · 🔍 github. `flags` avisa abandono, copyleft e falta de licença. `pacote` = downloads no último mês; entre duas libs parecidas, a mais baixada costuma ser a mais segura. `null` só quer dizer que não se instala por PyPI/npm.

## Resposta: sempre tabela + recomendação

**Ferramenta** (3 a 6 linhas):

| Ferramenta | Para quê | Cadastro e preço | Limites | Selo |
|---|---|---|---|---|
| [Nome](url) | 1 frase ligada ao pedido | sem cadastro · código aberto | 10 por dia · Windows | ✔ ⭐ |

**Projeto** (1 a 3 por peça):

| Peça | Repo | Papel | Por que serve | Licença | Último push | Downloads/mês | Fonte |
|---|---|---|---|---|---|---|---|
| transcrição | [org/repo](url) | Dependência | 1 frase ligada ao projeto | MIT | há 2 dias | 22M (PyPI `pacote`) | ✅ |

**Alternativas a um repo**: Repo | Diferença pro original | Licença | Último push | Estrelas | Fonte.

Tire a coluna que ficaria vazia em todas as linhas. "Não informado" se escreve assim, sem palpite.

Depois da tabela, sempre:
1. **Use esta**: qual e por quê, em 1 ou 2 frases.
2. **Primeiro passo**: o link pra abrir, ou a instalação e umas 5 linhas de uso (pegue do README: `gh api repos/<org/repo>/readme -H "Accept: application/vnd.github.raw"`). Skill do Claude: como instalar.
3. **Atenção**, só se houver: cadastro, limite, copyleft, abandono, uso comercial incerto.

## Modo projeto

1. Quebre o projeto em 2 a 5 peças técnicas (estúdio de vídeo: transcrição, cortes, legenda). Uma lib só = 1 peça.
2. Uma busca por peça, em paralelo. Na peça decisiva, rode também `--similar` no melhor resultado.
3. Dê um papel a cada repo: **Dependência** (instala e usa), **Referência** (estuda) ou **Concorrente** (produto pronto). Prefira dependências.
4. Repo da curadoria, relevante e sem flag, vem primeiro. Repo só do GitHub entra quando cobre o que falta ou é claramente melhor; diga isso. Copyleft nunca entra como dependência sem aviso.

## Modo ideias

1. Com tema: 3 a 5 ângulos de produto. Sem tema: 3 a 5 temas de uso geral com cara de portfólio.
2. Uma busca por tema, em paralelo.
3. Entregue 3 a 5 ideias, cada uma com pitch de 1 linha, o que demonstra num portfólio e a tabela Peça | Repo | Papel | Fonte (2 a 5 repos, pelo menos metade do compilado).
4. Recomende uma e ofereça rodar o modo projeto nela.

## Regras

- Responda no idioma do usuário, direto. As descrições em português vêm em `desc_pt`.
- Se nada servir, diga claramente em vez de forçar candidato fraco.
- Não repita o que o usuário já rejeitou pro mesmo uso.
- Quem quer hospedar por conta própria: prefira a seção "Self-hosted" e avise se a tag disser `Depends on a third-party service`.
- OSINT sobre pessoas: mostre as ferramentas e lembre que dados pessoais são protegidos (LGPD/GDPR) mesmo quando públicos; não monte dossiê de pessoa privada.
- Repo bom achado só no GitHub: ofereça guardar em `candidatos.json`, ao lado do script (pela skill github-discovery, se existir; senão, mesmo formato do compilado com `"status": "candidato"`).
- Erro no `toolbox.py`: corrija o script e rode `--selftest`; não contorne com busca improvisada.

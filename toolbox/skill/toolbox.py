"""Busca da skill toolbox: ferramentas e repos de ravena's toolbox + GitHub ao vivo.

Uso: toolbox.py --tools "remover fundo|background remov" [--tcat Image] [--sem-cadastro] [--gratis] [--top 12]
     toolbox.py --local "kw1|kw2|kw3" --gh "kw1 kw2" [--gh "kw3"] [--lang python] [--cat "Claude Skills"]
     toolbox.py --similar owner/repo      (alternativas a um repo, pelos embeddings do compilado)
     toolbox.py --check                   (baixa os dados e testa o GitHub CLI: diz o que funciona)
     toolbox.py --selftest                (testes do código, sem rede)
Saída (stdout, JSON): {"avisos": [...], "repos": [...], "ferramentas": [...]}
Arquivados e repos que não existem mais saem da lista. Nomes renomeados viram o nome canônico.
Sem o GitHub CLI, os repos do compilado continuam na resposta, com os dados da última atualização do site.
"""
import argparse
import concurrent.futures as cf
import datetime as dt
import json
import os
import re
import shlex
import subprocess
import sys
import tempfile
import threading
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request

SITE = "https://helena.schwantes.com.br/toolbox/"  # os mesmos dados que o site usa
COMPILADO_URL = SITE + "data/repos.json"
SIMILAR_URL = SITE + "data/similar.json"
TOOLS_URL = SITE + "data/tools.json"
PT_URLS = [SITE + "desc_pt_tools.json", SITE + "desc_pt.json"]  # {descrição em inglês: em português}
TAGS_PT_URL = SITE + "tags_pt.json"
CACHE_MAX_AGE = 7 * 86400  # ponytail: rebaixa o compilado 1x por semana; o pipeline roda a cada 15 dias
CANDIDATOS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "candidatos.json")  # opcional, pessoal
RATING = {"High": 0, "Medium": 1, "Low": 2}
SEM_LICENCA = {"NOASSERTION", "OTHER"}  # GraphQL diz NOASSERTION; a busca do gh diz other
COPYLEFT = re.compile(r"gpl|-sa\b", re.I)  # GPL, AGPL, LGPL e Creative Commons share-alike (CC-BY-SA)
GH_FIELDS = "fullName,description,stargazersCount,pushedAt,license,url,isArchived,language"
UA = {"User-Agent": "toolbox-skill (+https://helena.schwantes.com.br/toolbox/)"}
GH_REPO = re.compile(r"github\.com[/:]([\w.-]+)/([\w.-]+?)(?:\.git)?(?=[/#?\s\"']|$)", re.I)


def gh(*args):
    try:
        p = subprocess.run(["gh", *args], capture_output=True, encoding="utf-8", errors="replace")
    except FileNotFoundError:
        return 127, "", "gh CLI não instalado (https://cli.github.com), rode `gh auth login` depois"
    return p.returncode, p.stdout, p.stderr.strip()


def cache_de(url):
    return os.path.join(tempfile.gettempdir(), "toolbox-" + url.rsplit("/", 1)[-1])


def baixar(url, path):
    # o servidor do site recusa (403) o User-Agent padrão do Python, então nada de urlretrieve
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        data = r.read()
    json.loads(data.decode("utf-8-sig"))  # página de erro não vira cache
    tmp = f"{path}.{os.getpid()}"  # buscas em paralelo não leem arquivo pela metade
    with open(tmp, "wb") as f:
        f.write(data)
    os.replace(tmp, path)


def fetch_cached(url, avisos):
    """JSON do site, com cache semanal. None = não baixou e não há cache."""
    path = cache_de(url)
    try:
        if not os.path.exists(path) or time.time() - os.path.getmtime(path) > CACHE_MAX_AGE:
            baixar(url, path)
    except (OSError, ValueError) as e:
        tem = os.path.exists(path)
        avisos.append(f"não baixou {url.rsplit('/', 1)[-1]} ({e}); " + ("usando o cache antigo" if tem else "SEM ESSES DADOS nesta busca"))
        if not tem:
            return None
    with open(path, encoding="utf-8-sig") as f:
        return json.load(f)


def load_pt(avisos):
    """Traduções do site (descrições e tags), pra busca funcionar em português. Faltou? Segue só em inglês."""
    pt = {}
    for u in [*PT_URLS, TAGS_PT_URL]:
        pt.update(fetch_cached(u, avisos) or {})
    return pt


def load_compilado(avisos):
    d = fetch_cached(COMPILADO_URL, avisos) or []
    if os.path.exists(CANDIDATOS):
        d += json.load(open(CANDIDATOS, encoding="utf-8"))
    return d


def similar_to(name, data, avisos):
    """Vizinhos pré-calculados pelo pipeline do site (embeddings MiniLM, só repos não arquivados)."""
    s = fetch_cached(SIMILAR_URL, avisos)
    if not s:
        return []
    idx = {n.lower(): i for i, n in enumerate(s["names"])}
    i = idx.get(name.lower())
    if i is None:
        avisos.append(f"{name} não está no compilado; sem alternativas pré-calculadas, use --local/--gh")
        return []
    by_name = {r["name"].lower(): r for r in data}
    return [{**by_name[s["names"][j].lower()], "hits": None} for j in s["sim"][i] if s["names"][j].lower() in by_name]


def split_top(pattern):
    """Quebra no | só fora de parênteses/colchetes: "a|(b|c)" -> ["a", "(b|c)"]."""
    parts, depth, cur, esc = [], 0, "", False
    for ch in pattern:
        if esc:
            cur, esc = cur + ch, False
            continue
        if ch == "\\":
            esc = True
        elif ch in "([":
            depth += 1
        elif ch in ")]":
            depth -= 1
        elif ch == "|" and depth == 0:
            parts.append(cur)
            cur = ""
            continue
        cur += ch
    return parts + [cur]


def sem_acento(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c))


REGEX = re.compile(r"[\\^$*?()\[\]{}]|\.\+")
VAZIAS = set("a o as os e de do da dos das em no na para pra por com um uma the of to for and in".split())


def inicio(txt):
    return re.compile(r"(?<![a-z0-9])" + re.escape(txt), re.I)


def compila(pattern):
    """Cada termo vira (frase, palavras). Termo simples casa no início da palavra ("crm" não acha OCRmyPDF);
    com mais de uma palavra, aceita também as palavras soltas. Termo com sinais de regex vale como regex."""
    out = []
    for k in split_top(pattern):
        k = sem_acento(k.strip())
        if not k:
            continue
        if REGEX.search(k):
            out.append((re.compile(k, re.I), None))
        else:
            ws = [w for w in k.split() if w.lower() not in VAZIAS]
            out.append((inicio(k), [inicio(w) for w in ws] if len(ws) > 1 else None))
    return out


def bate(kws, nome, *textos):
    """(termos que bateram, quantos bateram como frase inteira, quantos bateram no nome)."""
    nome = sem_acento(nome)
    nome += " " + re.sub(r"(?<=[a-z0-9])(?=[A-Z])", " ", nome)  # BentoPDF -> Bento PDF
    texto = nome + " " + sem_acento(" ".join(t for t in textos if t))
    hits = frases = no_nome = 0
    for frase, palavras in kws:
        inteira = bool(frase.search(texto))
        if inteira or (palavras and all(p.search(texto) for p in palavras)):
            hits += 1
            frases += inteira
            no_nome += bool(frase.search(nome))
    return hits, frases, no_nome


def search_local(data, pattern, top, lang=None, cat=None, pt=None):
    """Rankeia por termos que batem, frase inteira, termo no nome, rating da curadoria e estrelas.
    Arquivados (marcados pelo pipeline) nem entram, pra não gastar a query de sinal fresco."""
    kws, pt = compila(pattern), pt or {}
    scored = []
    for r in data:
        if r.get("archived"):
            continue
        if lang and (r.get("lang") or "").lower() != lang.lower():
            continue
        if cat and (r.get("category") or "").lower() != cat.lower():
            continue
        hits, frases, no_nome = bate(kws, r["name"], r.get("desc"), pt.get(r.get("desc")))
        if hits:
            scored.append((-hits, -frases, -no_nome, RATING.get(r.get("rating"), 3), -(r.get("stars") or 0), {**r, "hits": hits}))
    scored.sort(key=lambda t: t[:5])
    return [r for *_, r in scored[:top]]


# mesmas regras do site (docs/assets/library.js: PAID, NO_ACC, ACC): só o que está escrito na base
PAGO = re.compile(r"^(free & )?paid$|^freemium$|\bfree plan\b|^~?\$[\d.]+( |$)(?!account)", re.I)
SEM_CONTA = re.compile(r"\b(no|without)( an?| any)? (sign-?\s?up|signup|accounts?\b|registration|log-?in)", re.I)
COM_CONTA = re.compile(r"^((google|meta|microsoft) )?(sign-?up|log-?in)( with phone #| or phone # required)?$|^requires? (sign-?up|email|phone)(?! for)"
                       r"|^(signup|account|username|microsoft login) required$|^invite required|^x for signup$|^limited registration$|^requires library card$", re.I)


def custo(t):
    """(cadastro, preço). Sem informação na base = "não informado", nunca palpite."""
    tags = [g.strip() for g in t.get("tags") or []]
    txt = [*tags, t.get("desc") or ""]
    cadastro = ("não precisa" if any(SEM_CONTA.search(g) for g in txt) else
                "precisa" if any(COM_CONTA.search(g) for g in tags) else "não informado")
    preco = ("pago ou com plano pago" if any(PAGO.search(g) for g in txt) else
             "código aberto" if t.get("oss") or t.get("via") == "awesome-selfhosted" else "não informado")
    return cadastro, preco


def search_tools(tools, pattern, top, cat=None, pt=None, sem_cadastro=False, gratis=False):
    """Ferramentas do site (sites, apps, extensões; não só repos).
    Rankeia por termos que batem, "eu uso" (mine), ✔ pick (curadoria própria), ⭐ do FMHY, frase inteira e termo no nome."""
    kws, pt = compila(pattern), pt or {}
    scored = []
    for i, t in enumerate(tools):
        if cat and cat.lower() not in (t.get("cat") or "").lower():
            continue
        cadastro, preco = custo(t)
        if (sem_cadastro and cadastro != "não precisa") or (gratis and preco.startswith("pago")):
            continue
        campos = [t.get("desc"), *(t.get("tags") or []), t.get("section"), t.get("sub")]
        hits, frases, no_nome = bate(kws, t["name"], *campos, *(pt.get(c) for c in campos if c), *(t.get("alt") or []), *(t.get("kw") or []))
        if hits:
            scored.append((-hits, not t.get("mine"), not t.get("pick"), not t.get("starred"), -frases, -no_nome, i, {
                "name": t["name"], "url": t["url"], "desc": t.get("desc"), "desc_pt": pt.get(t.get("desc")), "tags": t.get("tags") or [],
                "cadastro": cadastro, "preco": preco,
                "onde": " › ".join(x for x in (t.get("cat"), t.get("section"), t.get("sub")) if x),
                "alt": t.get("alt") or [], "oss": t.get("via") or bool(t.get("oss")), "mine": bool(t.get("mine")), "pick": bool(t.get("pick")), "starred": bool(t.get("starred")), "hits": hits,
                "links": [l["url"] for l in t.get("links") or [] if re.match(r"(?i)github|mirror", l["label"])],
            }))
    scored.sort(key=lambda s: s[:7])
    out, seen = [], set()
    for *_, t in scored:  # a mesma ferramenta aparece em mais de uma seção do FMHY
        k = re.sub(r"^https?://(www\.)?|/+$", "", t["url"].lower())
        if k not in seen:
            seen.add(k)
            out.append(t)
    return out[:top]


def search_gh(queries, lang, since, avisos):
    out = []
    for q in queries:
        for sort in (["--sort", "stars"], []):  # stars + best match, pra não viciar em repo velho e gigante
            args = ["search", "repos", *shlex.split(q), "--archived=false", f"--updated=>{since}",
                    "--limit", "10", "--json", GH_FIELDS, *sort]
            if lang:
                args += ["--language", lang]
            code, stdout, err = gh(*args)
            if code:
                avisos.append(f"gh search '{q}': {err}")
                continue
            out += json.loads(stdout)
    return out


def fresh_signal(names, avisos):
    """Uma query GraphQL pra todos: nome canônico, estrelas, push, arquivado, licença.
    None = não deu pra consultar (sem gh, sem login, sem rede). Repo com valor None = não existe mais."""
    if not names:
        return {}
    parts = []
    for i, n in enumerate(names):
        owner, _, repo = n.partition("/")
        parts.append(f'r{i}: repository(owner: {json.dumps(owner)}, name: {json.dumps(repo)}) '
                     '{ nameWithOwner stargazerCount pushedAt isArchived url licenseInfo { spdxId } }')
    code, stdout, err = gh("api", "graphql", "-f", "query={ " + " ".join(parts) + " }")
    try:
        data = json.loads(stdout).get("data")
    except (json.JSONDecodeError, AttributeError):
        data = None
    if not data:
        avisos.append(f"sem consulta ao vivo no GitHub ({err or 'sem resposta'}); estrelas, licença e último push são da última atualização do site")
        return None
    return {names[i]: data.get(f"r{i}") for i in range(len(names))}


def do_compilado(r):
    """Mesmo formato do sinal fresco, com o que o site já sabe."""
    return {"nameWithOwner": r["name"], "url": r.get("url") or f"https://github.com/{r['name']}", "isArchived": bool(r.get("archived")),
            "stargazerCount": r.get("stars") or 0, "pushedAt": r.get("pushed"), "licenseInfo": {"spdxId": r.get("license")}}


def http_json(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=8) as r:
        return json.load(r)


_pypistats_lock, _pypistats_last = threading.Lock(), [0.0]


def pypistats(pkg, get):
    """pypistats.org devolve 429 com chamadas em paralelo: uma por vez, 1s de intervalo, 1 nova tentativa."""
    url = f"https://pypistats.org/api/packages/{urllib.parse.quote(pkg.lower())}/recent"
    with _pypistats_lock:
        for tentativa in range(2):
            time.sleep(max(0.0, _pypistats_last[0] + 1.0 - time.monotonic()))
            _pypistats_last[0] = time.monotonic()
            try:
                return get(url)["data"]["last_month"]
            except urllib.error.HTTPError as e:
                if e.code != 429 or tentativa:
                    raise
                time.sleep(3)


def gh_repos_in(*vals):
    """owner/repo (minúsculo) de toda URL do GitHub achada nos valores (strings, listas, dicts)."""
    out = set()
    for v in vals:
        for s in (v.values() if isinstance(v, dict) else v if isinstance(v, list) else [v]):
            if isinstance(s, str):
                out |= {f"{m[1]}/{m[2]}".lower() for m in GH_REPO.finditer(s)}
    return out


def package_candidates(name, lang):
    """Nomes prováveis de pacote. Só chute: quem decide é o registro apontar de volta pro repo."""
    owner, _, repo = name.partition("/")
    base = re.sub(r"(?i)[.-]?(js|py)$", "", repo) or repo  # next.js -> next, foo-py -> foo
    pypi = list(dict.fromkeys([repo, f"{owner}-{repo}", base]))
    npm = list(dict.fromkeys(x.lower() for x in [repo, base, f"@{owner}/{repo}"]))
    lang = (lang or "").lower()
    return [("pypi", n) for n in pypi if lang not in ("javascript", "typescript")] + \
           [("npm", n) for n in npm if lang != "python"]


def find_package(name, lang, get=http_json):
    """Pacote no PyPI/npm cujo registro aponta pra este repo, com downloads do último mês.
    Vários batem (ex. forks republicados)? fica o mais baixado. Nenhum: None."""
    alvo = name.lower()
    best = None
    for eco, pkg in package_candidates(name, lang):
        try:
            if eco == "pypi":
                info = get(f"https://pypi.org/pypi/{urllib.parse.quote(pkg)}/json")["info"]
                if alvo not in gh_repos_in(info.get("project_urls") or {}, info.get("home_page"), info.get("download_url")):
                    continue
                n = pypistats(pkg, get)
            else:
                meta = get(f"https://registry.npmjs.org/{urllib.parse.quote(pkg, safe='@/')}/latest")
                if alvo not in gh_repos_in(meta.get("repository"), meta.get("homepage"), meta.get("bugs")):
                    continue
                n = get(f"https://api.npmjs.org/downloads/point/last-month/{urllib.parse.quote(pkg, safe='@/')}")["downloads"]
        except Exception:  # 404 (nome não existe), timeout, rate limit: só não conta
            continue
        if best is None or n > best["downloads_mes"]:
            best = {"eco": eco, "nome": pkg, "downloads_mes": n}
    return best


def add_downloads(repos, n, avisos):
    """Downloads/mês dos n primeiros repos, em paralelo. Sinal de "usado como dependência de verdade"."""
    alvo = repos[:n]
    with cf.ThreadPoolExecutor(8) as ex:
        for r, pkg in zip(alvo, ex.map(lambda r: find_package(r["name"], r.get("lang")), alvo)):
            r["pacote"] = pkg
    if alvo and not any(r["pacote"] for r in alvo):
        avisos.append("nenhum pacote PyPI/npm encontrado pros repos (ou sem rede pros registros)")


def flags_for(r, since):
    f = []
    if r["pushed"] and r["pushed"][:10] < since:
        f.append("pode estar abandonado")
    lic = r["license"]
    if not lic or lic.upper() in SEM_LICENCA:
        f.append("sem licença clara")
    elif COPYLEFT.search(lic):
        f.append(f"copyleft ({lic})")
    return f


def merge(local, remote):
    """local: entradas do compilado (já com sinal fresco em 'live'). remote: resultados do gh search."""
    out = {}
    for r in local:
        live = r.get("live")
        if live is None or live["isArchived"]:
            continue  # sumiu do GitHub ou arquivado
        key = live["nameWithOwner"].lower()
        out[key] = {
            "name": live["nameWithOwner"], "url": live["url"],
            "fonte": "candidato" if r.get("status") == "candidato" else "compilado",
            "rating": r.get("rating"), "category": r.get("category"), "desc": r.get("desc"),
            "stars": live["stargazerCount"], "pushed": live["pushedAt"],
            "license": (live.get("licenseInfo") or {}).get("spdxId"), "hits": r.get("hits"), "lang": r.get("lang"),
        }
    for r in remote:
        if r.get("isArchived"):
            continue
        key = r["fullName"].lower()
        if key in out:
            if out[key]["fonte"] == "compilado":
                out[key]["fonte"] = "ambos"
            continue
        out[key] = {
            "name": r["fullName"], "url": r["url"], "fonte": "github", "rating": None, "category": None,
            "desc": r.get("description"), "stars": r["stargazersCount"], "pushed": r["pushedAt"],
            "license": ((r.get("license") or {}).get("key") or "").upper() or None, "hits": None,
            "lang": r.get("language"),
        }
    return list(out.values())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--local", default="", help='regex por palavra-chave, separadas por |, ex. "whisper|transcri|subtitle"')
    ap.add_argument("--gh", action="append", default=[], help="query do GitHub, palavras sem aspas, máx 3")
    ap.add_argument("--lang", help="filtra compilado e GitHub (python, javascript)")
    ap.add_argument("--cat", help='filtra o compilado por categoria, ex. "Claude Skills"')
    ap.add_argument("--similar", metavar="OWNER/REPO", help="alternativas a um repo do compilado")
    ap.add_argument("--tools", default="", help='termos nas ferramentas do site, em português ou inglês, ex. "tts|texto em voz"')
    ap.add_argument("--tcat", help='filtra ferramentas por categoria do site, ex. "AI", "Video", "Privacy"')
    ap.add_argument("--sem-cadastro", action="store_true", help="só ferramentas que dizem não exigir conta")
    ap.add_argument("--gratis", action="store_true", help="tira as ferramentas marcadas como pagas ou com plano pago")
    ap.add_argument("--top", type=int, default=12)
    ap.add_argument("--downloads", type=int, default=12, metavar="N",
                    help="busca pacote PyPI/npm e downloads/mês dos N primeiros repos (0 desliga)")
    ap.add_argument("--selftest", action="store_true")
    ap.add_argument("--check", action="store_true", help="baixa os dados e testa o GitHub CLI")
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    if a.selftest:
        return selftest()
    if a.check:
        return check()
    if not (a.local or a.gh or a.similar or a.tools):
        ap.error("passe --tools, --local, --gh e/ou --similar (ou --check)")

    avisos = []
    ferramentas = []
    pt = load_pt(avisos) if (a.tools or a.local) else {}
    if a.tools:
        td = fetch_cached(TOOLS_URL, avisos)
        if td:
            tools = td["tools"]
            ferramentas = search_tools(tools, a.tools, a.top, a.tcat, pt, a.sem_cadastro, a.gratis)
            cats = sorted({t["cat"] for t in tools})
            if a.tcat and not any(a.tcat.lower() in c.lower() for c in cats):
                avisos.append(f"--tcat {a.tcat!r} não existe; use uma destas: {', '.join(cats)}")
            elif not ferramentas:
                avisos.append("nenhuma ferramenta do site bateu com --tools" + (" e os filtros" if a.sem_cadastro or a.gratis or a.tcat else ""))
            if a.sem_cadastro:
                avisos.append("--sem-cadastro mostra só quem declara não exigir conta; ferramentas sem essa informação ficaram de fora")
    if not (a.local or a.gh or a.similar):
        print(json.dumps({"avisos": avisos, "ferramentas": ferramentas}, ensure_ascii=False, indent=1))
        return

    since = (dt.date.today() - dt.timedelta(days=365)).isoformat()
    data = load_compilado(avisos) if (a.local or a.similar) else []
    cats = sorted({r["category"] for r in data if r.get("category")})
    if a.cat and data and a.cat.lower() not in [c.lower() for c in cats]:
        avisos.append(f"--cat {a.cat!r} não existe; use uma destas: {', '.join(cats)}")
    local = search_local(data, a.local, a.top, a.lang, a.cat, pt) if a.local else []
    if a.similar:
        seen = {r["name"].lower() for r in local}
        local += [r for r in similar_to(a.similar, data, avisos) if r["name"].lower() not in seen]
    signal = fresh_signal([r["name"] for r in local], avisos)
    for r in local:
        r["live"] = do_compilado(r) if signal is None else signal.get(r["name"])
    remote = search_gh(a.gh, a.lang, since, avisos)

    repos = merge(local, remote)
    for r in repos:
        r["flags"] = flags_for(r, since)
    order = {"ambos": 0, "compilado": 1, "candidato": 2, "github": 3}
    repos.sort(key=lambda r: (order[r["fonte"]], -(r["hits"] or 0), bool(r["flags"]), -r["stars"]))
    if data and not any(r["fonte"] != "github" for r in repos):
        avisos.append("nada no compilado, só GitHub ao vivo")
    if a.downloads:
        add_downloads(repos, a.downloads, avisos)

    out = {"avisos": list(dict.fromkeys(avisos)), "repos": repos}
    if a.tools:
        out["ferramentas"] = ferramentas
    print(json.dumps(out, ensure_ascii=False, indent=1))


def check():
    """Teste de instalação: rede de verdade, sem usar o cache."""
    ok = True
    for url, essencial in [(TOOLS_URL, True), (COMPILADO_URL, True), (SIMILAR_URL, False), *((u, False) for u in PT_URLS), (TAGS_PT_URL, False)]:
        nome = url.rsplit("/", 1)[-1]
        try:
            baixar(url, cache_de(url))
            print(f"ok     {nome}")
        except (OSError, ValueError) as e:
            ok = ok and not essencial
            print(f"FALHOU {nome}: {e}")
    code, _, err = gh("api", "rate_limit")
    print("ok     GitHub CLI" if not code else f"aviso  GitHub CLI: {err}. Sem ele não há busca ao vivo no GitHub; o resto funciona.")
    print("pronto pra usar" if ok else "a busca não vai funcionar sem os dados acima")
    sys.exit(0 if ok else 1)


def selftest():
    data = [
        {"name": "a/whisper-subs", "desc": "whisper subtitle tool", "rating": "Low"},
        {"name": "b/subs", "desc": "subtitle editor", "rating": "High"},
        {"name": "c/other", "desc": "nothing here", "rating": "High"},
    ]
    got = [r["name"] for r in search_local(data, "whisper|subtitle", 5)]
    assert got == ["a/whisper-subs", "b/subs"], got  # 2 palavras batem > rating alto
    data2 = [
        {"name": "p/sub", "desc": "subtitle", "rating": "High", "lang": "Python", "category": "Audio & Voice", "stars": 5},
        {"name": "q/sub", "desc": "subtitle", "rating": "High", "lang": "Python", "category": "Audio & Voice", "stars": 50},
        {"name": "j/sub", "desc": "subtitle", "rating": "High", "lang": "Javascript", "category": "Audio & Voice"},
        {"name": "z/sub", "desc": "subtitle", "rating": "High", "lang": "Python", "archived": True},
    ]
    assert [r["name"] for r in search_local(data2, "subtitle", 5, lang="python")] == ["q/sub", "p/sub"]  # lang filtra, estrelas desempatam, arquivado sai
    assert [r["name"] for r in search_local(data2, "subtitle", 5, cat="audio & voice")] == ["q/sub", "p/sub", "j/sub"]
    assert split_top(r"a|\bgit\b.*(game|learn)|[x|y]|c\|d") == ["a", r"\bgit\b.*(game|learn)", "[x|y]", r"c\|d"]

    tools = [
        {"name": "A", "url": "https://a.io/", "desc": "text to speech", "cat": "Audio", "section": "S"},
        {"name": "B", "url": "https://b.io", "desc": "text to speech", "tags": ["voice"], "cat": "Audio", "section": "S", "starred": True},
        {"name": "C", "url": "https://c.io", "desc": "tts", "cat": "AI", "section": "S", "pick": True},
        {"name": "B2", "url": "https://www.b.io/", "desc": "text to speech voice", "cat": "AI", "section": "T"},  # mesma URL de B
    ]
    got = [t["name"] for t in search_tools(tools, r"text to speech|voice|\btts\b", 5)]
    assert got == ["B", "C", "A"], got  # 2 palavras > 1; URL repetida sai; pick desempata entre iguais
    assert [t["name"] for t in search_tools(tools, "speech|tts", 5, cat="ai")] == ["C", "B2"]

    live = lambda n, arch=False: {"nameWithOwner": n, "url": "u", "stargazerCount": 10,
                                  "pushedAt": "2026-09-01T00:00:00Z", "isArchived": arch, "licenseInfo": {"spdxId": "MIT"}}
    local = [
        {"name": "old/FunClip", "rating": "High", "live": live("modelscope/FunClip")},  # renomeado
        {"name": "x/dead", "rating": "High", "live": None},  # sumiu
        {"name": "x/arch", "rating": "High", "live": live("x/arch", arch=True)},
    ]
    remote = [
        {"fullName": "modelscope/funclip", "url": "u", "stargazersCount": 10, "pushedAt": "2026-09-01", "isArchived": False, "license": {"key": "mit"}},
        {"fullName": "n/new", "url": "u", "stargazersCount": 5, "pushedAt": "2024-01-01", "isArchived": False, "license": {"key": "agpl-3.0"}},
    ]
    m = {r["name"]: r for r in merge(local, remote)}
    assert set(m) == {"modelscope/FunClip", "n/new"}, m
    assert m["modelscope/FunClip"]["fonte"] == "ambos"
    assert flags_for(m["n/new"], "2025-10-01") == ["pode estar abandonado", "copyleft (AGPL-3.0)"]
    assert flags_for(m["modelscope/FunClip"], "2025-10-01") == []
    assert flags_for({"pushed": "2026-09-01", "license": "CC-BY-SA-4.0"}, "2025-10-01") == ["copyleft (CC-BY-SA-4.0)"]

    assert gh_repos_in({"Source": "https://github.com/OpenAI/Whisper.git"}, ["git+https://github.com/a/b/issues"], None) == {"openai/whisper", "a/b"}
    assert ("npm", "next") in package_candidates("vercel/next.js", "JavaScript")
    assert all(e == "pypi" for e, _ in package_candidates("openai/whisper", "Python"))
    fake = {  # registro de mentira: "whisper" no PyPI é outro projeto; um fork republicou o pacote oficial
        "https://pypi.org/pypi/whisper/json": {"info": {"project_urls": {"Homepage": "https://github.com/graphite-project/whisper"}}},
        "https://pypi.org/pypi/openai-whisper/json": {"info": {"project_urls": {"Source": "https://github.com/openai/whisper"}}},
        "https://pypistats.org/api/packages/openai-whisper/recent": {"data": {"last_month": 6000}},
        "https://registry.npmjs.org/next/latest": {"repository": {"url": "git+https://github.com/vercel/next.js.git"}},
        "https://api.npmjs.org/downloads/point/last-month/next": {"downloads": 9000},
        "https://registry.npmjs.org/@vercel/next.js/latest": {"repository": "https://github.com/vercel/next.js"},
        "https://api.npmjs.org/downloads/point/last-month/@vercel/next.js": {"downloads": 3},
    }

    def get(url):
        if url not in fake:
            raise OSError("404")
        return fake[url]
    assert find_package("openai/whisper", "Python", get) == {"eco": "pypi", "nome": "openai-whisper", "downloads_mes": 6000}
    assert find_package("vercel/next.js", "JavaScript", get) == {"eco": "npm", "nome": "next", "downloads_mes": 9000}  # mais baixado vence
    assert find_package("x/nada", None, get) is None

    # termo simples casa no início da palavra, sem acento; regex continua valendo
    crm = [{"name": "OCRmyPDF", "url": "https://o.io", "desc": "PDF", "starred": True}, {"name": "Twenty", "url": "https://t.io", "desc": "CRM"}]
    assert [t["name"] for t in search_tools(crm, "crm", 5)] == ["Twenty"]
    assert [t["name"] for t in search_tools(crm, "(c)rm", 5)] == ["OCRmyPDF", "Twenty"]
    assert bate(compila("pdf"), "BentoPDF") == (1, 1, 1)
    assert bate(compila("remover fundo"), "x", "Remover o fundo") == (1, 0, 0)  # palavras soltas contam, frase inteira vale mais
    assert [t["name"] for t in search_tools(crm, "gestao de clientes", 5, pt={"CRM": "Gestão de clientes"})] == ["Twenty"]
    # cadastro e preço
    assert custo({"tags": ["No Sign-Up"]}) == ("não precisa", "não informado")
    assert custo({"tags": ["Google Sign-Up", "Freemium"], "oss": True}) == ("precisa", "pago ou com plano pago")
    assert custo({"tags": ["Unlimited"]}) == ("não informado", "não informado")
    pagos = [{"name": "P", "url": "https://p.io", "desc": "ocr", "tags": ["Paid"]}, {"name": "L", "url": "https://l.io", "desc": "ocr", "tags": ["No Sign-Up"]}]
    assert [t["name"] for t in search_tools(pagos, "ocr", 5, gratis=True)] == ["L"]
    assert [t["name"] for t in search_tools(pagos, "ocr", 5, sem_cadastro=True)] == ["L"]
    # licença "other" da busca do gh
    assert flags_for({"pushed": "2026-09-01", "license": "OTHER"}, "2025-10-01") == ["sem licença clara"]
    # sem gh: o compilado continua na resposta
    global gh
    real, gh = gh, lambda *a: (127, "", "sem gh")
    try:
        av = []
        assert fresh_signal(["a/b"], av) is None and av
    finally:
        gh = real
    m = merge([{"name": "a/b", "stars": 7, "license": "MIT", "pushed": "2026-09-01", "live": do_compilado({"name": "a/b", "stars": 7, "license": "MIT", "pushed": "2026-09-01"})}], [])
    assert m[0]["stars"] == 7 and m[0]["license"] == "MIT"
    print("selftest ok")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Procura no codigo de um projeto o que as regras proibem. So le, nao muda nada.
Uso: python varrer.py <pasta do projeto> [--resumo]
Sai com 1 se achar ERRO. AVISO pede uma olhada. Para liberar uma linha: comentario  regra-ok: <motivo>  na mesma linha."""
import re, subprocess, sys
from pathlib import Path
pasta = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve(); resumo = "--resumo" in sys.argv
TELA = {".html", ".htm", ".js", ".jsx", ".ts", ".tsx", ".vue", ".php", ".py", ".ejs", ".jinja"}
CODIGO = TELA | {".css", ".sql", ".sh", ".yml", ".yaml", ".json", ".ps1", ".gs", ".env", ".txt", ".md"}
FORA = re.compile(r"(^|/)(node_modules|vendor|dist|build|\.git|testes?|tests?|docs?|vendored)/|\.min\.|package-lock|flx-(data|campos|janela)\.js$|(^|/)janela\.js$|(^|/)(teste?_|testar_)|\.test\.|_test\.")
arqs = subprocess.run(["git", "-C", str(pasta), "ls-files"], capture_output=True, text=True, check=True).stdout.splitlines()
textos = {}
for a in arqs:
    p = pasta / a
    if p.suffix.lower() in CODIGO and p.is_file() and p.stat().st_size < 3_000_000: textos[a] = p.read_text(encoding="utf-8", errors="ignore")
tudo = "\n".join(t for a, t in textos.items() if Path(a).suffix.lower() in TELA)
tem = {k: bool(re.search(r, tudo)) for k, r in (("data", r"flx-data|FlxData|data_propria|flxd-txt"), ("lista", r"flx-janela|FlxJanela|VFJanela|lista_propria"))}
REGRAS = [
  ("ERRO", "D1 caixa do navegador (alert/confirm/prompt)", TELA - {".py"}, r"(?<![\w.$])(?:window\.)?(?:confirm|alert|prompt)\s*\((?!\s*\))", None),
  ("ERRO", "C1 data/hora do navegador, sem o flx-data.js", TELA, r"type\s*[=:]\s*\\?[\"'](?:date|time|datetime-local|month)\\?[\"']", "data"),
  ("ERRO", "D2 lista do navegador, sem o flx-janela.js", TELA, r"<select\b|<datalist\b", "lista"),
  ("AVISO", "C2 type=number (aceita e, +, - e muda com a roda do mouse)", TELA, r"type\s*[=:]\s*\\?[\"']number\\?[\"']", None),
  ("AVISO", "S1 HTML montado com dado: confira o escape", {".js", ".jsx", ".ts", ".tsx", ".html"}, r"dangerouslySetInnerHTML|document\.write\(|\beval\s*\(|new Function\(", None),
  ("AVISO", "S2 SQL montado com texto", {".py", ".js", ".ts", ".php"}, r"(?:execute|query)\w*\(\s*(?:f[\"']|[\"'][^\"'\n]*[\"']\s*(?:%|\+)\s*\w|`[^`]*\$\{)", None),
  ("ERRO", "S3 verificacao de certificado desligada", CODIGO - {".md"}, r"verify\s*=\s*False|rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED", None),
  ("ERRO", "S4 segredo no codigo", CODIGO, r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bsk-(?:ant|proj)-[\w-]{20,}|\bghp_\w{30,}|\bgithub_pat_\w{30,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[\w-]{35}\b|\bxox[bp]-[\w-]{20,}", None),
  ("AVISO", "S5 comando de sistema montado pelo shell", {".py", ".js", ".ts"}, r"shell\s*=\s*True|os\.system\(|child_process.*exec\(", None),
  ("AVISO", "S6 porta aberta para a internet no compose", {".yml", ".yaml"}, r"^\s*-\s*[\"']?(?:0\.0\.0\.0:)?\d{2,5}:\d{2,5}", None),
]
erros = 0
for nivel, nome, exts, padrao, troca in REGRAS:
    if troca and tem[troca]: continue
    rx = re.compile(padrao, re.M); achou = []
    for a, t in textos.items():
        if Path(a).suffix.lower() not in exts or (FORA.search(a) and "segredo" not in nome): continue
        for m in rx.finditer(t):
            i = t.rfind("\n", 0, m.start()) + 1; f = t.find("\n", m.end()); linha = t[i:f if f > 0 else None].strip()
            if "regra-ok:" in linha or re.match(r"(//|\*|#|--)", linha): continue
            achou.append("%s:%d%s" % (a, t.count("\n", 0, m.start()) + 1, "" if "segredo" in nome else "  " + linha[:110]))
    if achou:
        if nivel == "ERRO": erros += len(achou)
        print("%s %s: %d" % (nivel, nome, len(achou)))
        if not resumo: print("\n".join("    " + x for x in achou[:15]) + ("\n    ... e mais %d" % (len(achou) - 15) if len(achou) > 15 else ""))
gi = (pasta / ".gitignore").read_text(errors="ignore") if (pasta / ".gitignore").exists() else ""
soltos = [a for a in arqs if re.search(r"(^|/)\.env($|\.(?!(?:.*\.)?(?:example|exemplo|modelo|sample)))|(?<!publica)(?<!public)\.(pem|pfx|p12|key)$|\.(dump|bak)$", a)]
for ok, nivel, msg in ((".env" in gi, "ERRO", "S7 .gitignore nao cobre o .env"), (not soltos, "ERRO", "S7 arquivo que nao pode ir ao git: " + ", ".join(soltos[:5])),
                       ("flx-regras-obrigatorias" in textos.get("CLAUDE.md", ""), "AVISO", "G1 CLAUDE.md nao aponta para as regras (modelos/secao-claude-md.md)")):
    if not ok: print(nivel, msg); erros += nivel == "ERRO"
print("RESULTADO: %s (%s)" % ("sem erro" if not erros else "%d erro(s)" % erros, pasta.name)); sys.exit(bool(erros))

#!/usr/bin/env python3
"""Abre cada tela no celular, no tablet em pe, no tablet deitado e no computador; tira print e acusa o que foge da regra.
Uso: python telas.py <pasta dos prints> <url> [<url> ...] [--sessao estado.json]     (estado.json = storage_state do Playwright, para tela com login)
Rode contra teste ou demonstracao. Depois OLHE os prints: passar aqui nao quer dizer que ficou bonito."""
import re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
args = sys.argv[1:]; sessao = None
if "--sessao" in args: i = args.index("--sessao"); sessao = args[i + 1]; del args[i:i + 2]
if len(args) < 2: sys.exit(__doc__)
saida = Path(args[0]); saida.mkdir(parents=True, exist_ok=True)
TAMANHOS = [("celular-pequeno", 360, 740, 1), ("celular", 412, 915, 1), ("tablet-em-pe", 768, 1024, 1), ("tablet-deitado", 1024, 768, 1), ("computador", 1440, 900, 0)]
MEDIR = """toque => { const L = document.documentElement.clientWidth, r = [], nome = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/)[0] : '');
  const ve = e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 1 && b.height > 1 && c.visibility !== 'hidden' && c.opacity !== '0'; };
  const presa = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) return true; return false; };
  window.scrollTo(200, 0); if (window.scrollX > 0) r.push('ERRO a pagina desliza de lado (' + window.scrollX + ' px)'); window.scrollTo(0, 0);
  const fora = [...document.body.querySelectorAll('*')].filter(e => { if (!ve(e) || getComputedStyle(e).position === 'fixed') return false; const b = e.getBoundingClientRect(); return b.right > L + 2 && b.left < L && !presa(e); });
  if (fora.length) r.push('ERRO passa da largura da tela (cortado ou empurrando): ' + fora.slice(0, 5).map(nome).join(', '));
  const campos = [...document.querySelectorAll('input,select,textarea')].filter(ve);
  const nat = campos.filter(e => /^(date|time|datetime-local|month)$/.test(e.type) && !e.hasAttribute('data-nativo')); if (nat.length) r.push('ERRO data/hora do navegador a vista: ' + nat.slice(0, 5).map(nome).join(', '));
  if (toque) { const z = campos.filter(e => !/checkbox|radio|range|file|color|button|submit/.test(e.type) && parseFloat(getComputedStyle(e).fontSize) < 16); if (z.length) r.push('ERRO letra menor que 16px no campo (o iPhone da zoom): ' + z.slice(0, 5).map(nome).join(', '));
    const p = [...document.querySelectorAll('button,[role=button],nav a')].filter(e => ve(e) && (e.getBoundingClientRect().height < 32 || e.getBoundingClientRect().width < 28)); if (p.length) r.push('AVISO botao pequeno para o dedo: ' + p.slice(0, 5).map(nome).join(', ')); }
  return r; }"""
ruim = 0
with sync_playwright() as pw:
    nav = pw.chromium.launch()
    for nome, w, h, toque in TAMANHOS:
        c = nav.new_context(viewport={"width": w, "height": h}, is_mobile=bool(toque), has_touch=bool(toque), storage_state=sessao, locale="pt-BR", timezone_id="America/Recife")
        for url in args[1:]:
            p = c.new_page(); p.set_default_timeout(15000); erros = []; p.on("pageerror", lambda e: erros.append("ERRO de JavaScript: " + str(e)[:160])); p.on("dialog", lambda d: (erros.append("ERRO caixa do navegador: " + d.message[:80]), d.dismiss()))
            try: p.goto(url, wait_until="load"); p.wait_for_timeout(1200); achados = p.evaluate(MEDIR, bool(toque)) + erros
            except Exception as e: achados = ["ERRO nao abriu: " + str(e).splitlines()[0]]
            p.screenshot(path=str(saida / ("%s-%s.png" % (re.sub(r"\W+", "-", url.split("//")[-1])[:70].strip("-"), nome)))); ruim += sum(a.startswith("ERRO") for a in achados)
            print("%-16s %s  %s" % (nome, url, "ok" if not achados else "")); [print("    " + a) for a in achados]; p.close()
        c.close()
    nav.close()
print("RESULTADO: %s. Agora olhe os prints em %s" % ("sem erro" if not ruim else "%d erro(s)" % ruim, saida)); sys.exit(bool(ruim))

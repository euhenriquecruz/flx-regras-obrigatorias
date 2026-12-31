"""As pecas no iPhone: motor do Safari (WebKit), tela e toque de iPhone. Uso: python componentes/testes/testar_iphone.py [--chromium]
O WebKit do Playwright nao desenha a lista nem o calendario do aparelho; o que os abre e o foco (ou o clique) chegar ao campo
original, e e isso que se mede aqui."""
import pathlib, sys
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parents[1]
JS = "".join("<script>%s</script>" % (RAIZ / f).read_text(encoding="utf-8") for f in ("flx-janela.js", "flx-campos.js", "flx-data.js"))
OP = "".join("<option>%s</option>" % c for c in "Um,Dois,Tres".split(",")); MUITAS = "".join("<option>Cidade %d</option>" % i for i in range(20))
PAGINA = """<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>input,select{font-size:16px;padding:10px}</style>
<script>window.foco=[];document.addEventListener('focusin',function(e){var t=e.target;if(t.tagName==='SELECT'&&document.activeElement===t)setTimeout(function(){if(document.activeElement===t)foco.push('select '+t.id)},0);
if(t.type==='date')foco.push('data '+t.id)},false);</script>""" + JS + """<p><label><span id=ls>Origem</span> <select id=s>%s</select></label><p><select id=m aria-label=Cidade>%s</select><p><input id=t><p><button id=b>Abrir</button><div id=n></div>
<script>b.onclick=function(){n.innerHTML='<label>Pago em<input name=dia id=dia type=date value="2026-12-31"></label>';dia.focus()}</script>""" % (OP, MUITAS)
ruim = 0
def checa(n, real, esp):
    global ruim
    if real != esp: ruim += 1
    print("  %-66s %s" % (n, "OK" if real == esp else "FALHOU: veio %r, esperado %r" % (real, esp)))
with sync_playwright() as pw:
    nav = (pw.chromium if "--chromium" in sys.argv else pw.webkit).launch(); k = {x: y for x, y in pw.devices["iPhone 13"].items() if x != "default_browser_type"}
    c = nav.new_context(**k); p = c.new_page(); p.set_default_timeout(4000); erros = []; p.on("pageerror", lambda e: erros.append(str(e))); p.set_content(PAGINA)
    at = lambda: p.evaluate("document.activeElement.id||document.activeElement.tagName"); foco = lambda: p.evaluate("foco")
    p.locator("#s").tap(); checa("tocar no campo abre a nossa lista", p.locator("dialog.fxl").count(), 1)
    p.locator("dialog.fxl button", has_text="Dois").tap(); p.wait_for_timeout(120)
    checa("  escolhe uma vez so", (p.locator("#s").input_value(), p.locator("dialog").count()), ("Dois", 0)); checa("  e o foco nao volta ao campo (abriria a lista do iPhone)", (at(), foco()), ("BODY", []))
    p.evaluate("ls.click()"); checa("tocar no nome do campo abre a nossa", p.locator("dialog.fxl").count(), 1); p.locator("dialog.fxl button", has_text="Tres").tap(); p.wait_for_timeout(120); checa("  sem foco no original", foco(), [])
    p.locator("#t").tap(); p.locator("#m").tap(); checa("lista comprida: a busca nao sobe o teclado sozinha", at(), "H2"); p.locator("dialog.fxl button", has_text="Cidade 7").tap(); p.wait_for_timeout(120); checa("  escolhe, e o teclado do campo de antes nao volta", (p.locator("#m").input_value(), at()), ("Cidade 7", "BODY"))
    p.evaluate("s.focus()"); p.wait_for_timeout(60); checa("foco posto por outro codigo no select: larga", at(), "BODY")
    p.locator("#b").tap(); p.wait_for_timeout(120); checa("campo de data criado e focado na hora: nunca o do iPhone", (foco(), p.locator("#dia + .flxd .flxd-txt").input_value()), ([], "31/12/2026"))
    p.locator("#dia + .flxd > .flxd-bt").tap(); checa("  o icone abre o nosso calendario", p.locator(".flxd-cx").count(), 1)
    for _ in range(4): p.locator(".flxd-cx button[aria-label='Próximo mês']").tap()
    checa("  toques seguidos: sem zoom", (p.evaluate("visualViewport.scale"), p.locator(".flxd-cx button").first.evaluate("e=>getComputedStyle(e).touchAction")), (1, "manipulation"))
    p.locator('[data-dia="2027-04-15"]').tap(); checa("  e escolhe", p.locator("#dia").input_value(), "2027-04-15"); checa("sem erro de JavaScript", erros, []); nav.close()
print("RESULTADO:", "PASSOU" if not ruim else "FALHOU (%d)" % ruim); sys.exit(bool(ruim))

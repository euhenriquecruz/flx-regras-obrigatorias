"""Testa o flx-data.js num navegador de verdade (Chromium do Playwright). Uso: python componentes/testes/testar_data.py"""
import pathlib, sys
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parents[1]
PAGINA = """<!doctype html><html><head><meta name=viewport content="width=device-width,initial-scale=1">
<style>body{font:16px sans-serif;margin:16px;background:#0d1120;color:#e8ecf7} input[type=date]{padding:10px 12px;border:1px solid #445;border-radius:12px;background:#161c30;color:#fff;font-size:16px}</style>
<script>%s</script></head><body>
<label for="a">Vencimento</label> <input type="date" id="a" name="venc" value="2026-12-31">
<label id="lb">De <input type="date" id="b" min="2026-01-10" max="2026-12-20"></label>
<input type="datetime-local" id="c"> <input type="time" id="h"> <input type="month" id="m">
<input type="date" id="esc" hidden> <input type="date" id="nat" data-nativo>
<span class="data-cal" id="cx" style="padding:8px">icone<input type="date" id="so"></span>
<span id="dt"><input type="text" id="dtx"><input type="date" id="tela" data-calendario-da-tela value="2026-12-10"><button type="button" onclick="document.getElementById('tela').showPicker()">abrir</button></span>
<div id="novo"></div>
<script>window.ev=[];["a","b","c","h","m","so"].forEach(function(i){["input","change"].forEach(function(t){document.getElementById(i).addEventListener(t,function(e){ev.push(i+":"+t+":"+e.target.value)})})})</script>
</body></html>""" % (RAIZ / "flx-data.js").read_text(encoding="utf-8")
ruim = 0
def checa(nome, real, esp):
    global ruim
    if real != esp: ruim += 1
    print("  %-66s %s" % (nome, "OK" if real == esp else "FALHOU: veio %r, esperado %r" % (real, esp)))
def txt(p, i): return p.locator("#%s + .flxd > .flxd-txt" % i)
def val(p, i): return p.evaluate("i=>document.getElementById(i).value", i)
with sync_playwright() as pw:
    nav = pw.chromium.launch(); p = nav.new_page(viewport={"width": 1100, "height": 760}); erros = []; p.set_default_timeout(3000)
    p.on("pageerror", lambda e: erros.append(str(e))); p.set_content(PAGINA); a = txt(p, "a")
    checa("mostra a data em dd/mm/aaaa", a.input_value(), "31/12/2026")
    checa("o campo do navegador nao aparece", p.locator("#a").is_visible(), False)
    checa("data-nativo fica de fora", p.locator("#nat").is_visible(), True)
    t1, t2 = a.bounding_box(), p.locator("#nat").bounding_box()
    checa("mesma largura e altura do campo original (ate 6 px)", (abs(t1["width"] - t2["width"]) <= 6, abs(t1["height"] - t2["height"]) <= 6), (True, True))
    checa("dentro de um label em linha nao estica", txt(p, "b").bounding_box()["width"] < 220, True)
    checa("o campo escondido continua escondido", txt(p, "esc").is_visible(), False)
    p.evaluate("document.getElementById('esc').hidden=false"); p.wait_for_timeout(50)
    checa("  e aparece quando a tela mostra", txt(p, "esc").is_visible(), True)
    a.click(); p.keyboard.type("05032027")
    checa("clicar e digitar troca tudo, com as barras", a.input_value(), "05/03/2027")
    checa("  o valor da tela continua aaaa-mm-dd", val(p, "a"), "2027-03-05")
    checa("  um change so com a data completa", [e for e in p.evaluate("ev") if e.startswith("a:change")], ["a:change:2027-03-05"])
    for _ in range(4): p.keyboard.press("Backspace")
    checa("apagar passa pela barra sem parar", a.input_value(), "05/03")
    p.keyboard.press("Backspace"); p.keyboard.press("Backspace"); p.keyboard.press("Backspace"); p.keyboard.press("Backspace")
    checa("  ate limpar tudo", (a.input_value(), val(p, "a")), ("", ""))
    p.keyboard.type("31122026"); p.mouse.click(5, 700); a.click(); p.keyboard.press("Backspace")
    checa("clicar e apagar limpa o campo inteiro", a.input_value(), "")
    p.keyboard.type("ab3x1/12-2026")
    checa("letra nao entra", a.input_value(), "31/12/2026")
    a.evaluate("e=>e.setSelectionRange(3,3)"); p.keyboard.press("Backspace")
    checa("Backspace logo depois da barra apaga o numero", a.input_value(), "31/22/026"[:9])
    a.fill(""); a.type("5/3/2026"); checa("5/3/2026 vira 05/03/2026", a.input_value(), "05/03/2026")
    a.evaluate("e=>e.setSelectionRange(0,0)"); p.keyboard.type("17"); checa("numero no meio troca o que esta ali", a.input_value(), "17/03/2026")
    a.fill("31022026"); checa("31/02 nao existe: vazio e aviso", (val(p, "a"), p.locator(".flxd-erro").count()), ("", 1))
    a.fill("311226"); p.keyboard.press("Tab"); checa("ano com 2 numeros completa ao sair", val(p, "a"), "2026-12-31")
    a.evaluate("""e=>{var t=new DataTransfer();t.setData('text','2026-11-25');e.dispatchEvent(new ClipboardEvent('paste',{clipboardData:t,bubbles:true,cancelable:true}))}""")
    checa("colar 2026-11-25", a.input_value(), "25/11/2026")
    p.evaluate("document.getElementById('a').value='2026-07-04'"); checa("valor posto pelo codigo aparece", a.input_value(), "04/07/2026")
    p.locator("#lb").click(position={"x": 4, "y": 8}); checa("clicar no rotulo leva ao campo", txt(p, "b").evaluate("e=>document.activeElement===e"), True)
    txt(p, "b").fill("25122026"); checa("max respeitado", val(p, "b"), "")
    txt(p, "b").fill("15122026"); p.locator("#b + .flxd > .flxd-bt").click()
    checa("abre o nosso calendario no mes certo", p.locator(".flxd-cx .flxd-mes").inner_text(), "dezembro de 2026")
    checa("  dia fora do max desligado", p.locator('[data-dia="2026-12-21"]').is_disabled(), True)
    checa("  dia escolhido com a cor de destaque, mesmo com o foco", p.locator(".flxd-sel").evaluate("e=>getComputedStyle(e).backgroundColor"), "rgb(37, 99, 235)")
    p.keyboard.press("ArrowLeft"); p.keyboard.press("Enter"); checa("  setas e Enter escolhem", (val(p, "b"), p.locator(".flxd-cx").count()), ("2026-12-14", 0))
    p.locator("#b + .flxd > .flxd-bt").click(); p.keyboard.press("Escape"); checa("  Esc fecha", p.locator(".flxd-cx").count(), 0)
    p.locator("#b + .flxd > .flxd-bt").click(); p.locator(".flxd-mes").click(); p.get_by_role("button", name="março de 2026").click(); p.locator('[data-dia="2026-03-09"]').click()
    checa("  escolher mes e ano pelo titulo", val(p, "b"), "2026-03-09")
    txt(p, "c").click(); p.keyboard.type("311220261430"); checa("data com hora", (txt(p, "c").input_value(), val(p, "c")), ("31/12/2026 14:30", "2026-12-31T14:30"))
    txt(p, "h").click(); p.keyboard.type("0730"); checa("hora", (txt(p, "h").input_value(), val(p, "h")), ("07:30", "07:30"))
    txt(p, "h").fill("2560"); checa("hora que nao existe", val(p, "h"), "")
    p.locator("#h + .flxd > .flxd-bt").click(); p.get_by_role("button", name="Hora 09").click(); p.get_by_role("button", name="Minuto 15").click(); checa("  escolher a hora na lista", val(p, "h"), "09:15")
    txt(p, "m").click(); p.keyboard.type("022027"); checa("mes", val(p, "m"), "2027-02")
    p.locator("#cx").click(position={"x": 4, "y": 8}); p.locator('.flxd-cx .flxd-pe button', has_text="Hoje").click(); checa("so o calendario (.data-cal)", len(val(p, "so")), 10)
    p.locator("#dt button").click(); checa("a tela com texto e botao dela: abre o nosso", (p.locator(".flxd-cx .flxd-sel").inner_text(), p.locator("#tela + .flxd").count()), ("10", 0))
    p.locator('[data-dia="2026-12-22"]').click(); checa("  e o valor volta para o campo da tela", val(p, "tela"), "2026-12-22")
    p.evaluate("""()=>{document.getElementById('novo').innerHTML='<input type="date" id="n" value="2026-01-02">'}"""); p.wait_for_timeout(50)
    checa("campo criado depois tambem entra", txt(p, "n").input_value(), "02/01/2026")
    for nome, w, h in (("celular", 360, 740), ("tablet em pe", 768, 1024), ("tablet deitado", 1024, 768)):
        c = nav.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True); q = c.new_page(); q.set_default_timeout(3000); q.set_content(PAGINA)
        q.locator("#a + .flxd > .flxd-bt").tap(); r = q.locator(".flxd-cx").bounding_box()
        checa(nome + ": calendario inteiro na tela e sem rolar de lado", (r["x"] >= 0 and r["x"] + r["width"] <= w and r["y"] >= 0 and r["y"] + r["height"] <= h + 1, q.evaluate("document.documentElement.scrollWidth<=innerWidth")), (True, True))
        if len(sys.argv) > 1 and sys.argv[1] != "--css": q.screenshot(path="%s/data-%s.png" % (sys.argv[1], w))
        q.locator('[data-dia="2026-12-15"]').tap(); checa("  tocar no dia preenche", val(q, "a"), "2026-12-15"); c.close()
    css = p.evaluate("document.getElementById('flx-data-css').textContent"); arq = RAIZ / "flx-data.css"; cab = "/* flx-data.css: o estilo do flx-data.js, para a pagina com CSP style-src 'self'. Gerado: python componentes/testes/testar_data.py --css */\n"
    if "--css" in sys.argv: arq.write_text(cab + css.replace("}.", "}\n.") + "\n", encoding="utf-8")
    checa("flx-data.css igual ao estilo do flx-data.js", arq.exists() and arq.read_text(encoding="utf-8") == cab + css.replace("}.", "}\n.") + "\n", True)
    k = nav.new_page(); k.route("**/*", lambda r: r.fulfill(body=(arq if r.request.url.endswith(".css") else RAIZ / "flx-data.js").read_text(encoding="utf-8"), content_type="text/css" if r.request.url.endswith(".css") else "text/javascript") if "flx-data" in r.request.url
        else r.fulfill(body='<link rel="stylesheet" href="/flx-data.css"><input type="date" id="z" value="2026-12-10"><script src="/flx-data.js"></script>', content_type="text/html", headers={"Content-Security-Policy": "default-src 'self'; style-src 'self'; script-src 'self'"}))
    viol = []; k.on("console", lambda m: viol.append(m.text) if m.type == "error" else None); k.goto("http://teste.local/"); k.locator("#z + .flxd > .flxd-bt").click()
    checa("com CSP style-src 'self' e o flx-data.css", (k.locator(".flxd-cx").evaluate("e=>getComputedStyle(e).position"), [v for v in viol if "Security" in v]), ("fixed", []))
    checa("sem erro de JavaScript", erros, []); nav.close()
print("RESULTADO:", "PASSOU" if not ruim else "FALHOU (%d)" % ruim); sys.exit(bool(ruim))

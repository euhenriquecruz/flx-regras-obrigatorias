"""Testa flx-campos.js e flx-janela.js no Chromium. Uso: python componentes/testes/testar_campos_e_janela.py"""
import pathlib, sys
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parents[1]
JS = "".join("<script>%s</script>" % (RAIZ / f).read_text(encoding="utf-8") for f in ("flx-campos.js", "flx-janela.js"))
CAMPOS = "".join('<p><input id="%s" data-campo="%s" %s></p>' % x for x in (("d", "dinheiro", 'value="1234.5"'), ("p", "pct", ""), ("k", "decimal", 'data-casas="3"'),
  ("i", "inteiro", 'type="number" data-tam="4"'), ("cpf", "cpf", ""), ("cnpj", "cnpj", ""), ("doc", "documento", ""), ("cep", "cep", ""), ("tel", "telefone", ""), ("em", "email", "")))
PAGINA = '<!doctype html><meta name=viewport content="width=device-width,initial-scale=1">' + JS + '<form id=f>' + CAMPOS + '<button>Salvar</button></form><select id=s aria-label=Cidade>' + \
  "".join("<option>%s</option>" % c for c in "Recife,Olinda,Caruaru,Gravatá,Natal,São Paulo,Rio,Bonito,Moreno,Escada".split(",")) + '</select><script>f.onsubmit=function(e){e.preventDefault();window.foi=1}</script>'
ruim = 0
def checa(n, real, esp):
    global ruim
    if real != esp: ruim += 1
    print("  %-60s %s" % (n, "OK" if real == esp else "FALHOU: veio %r, esperado %r" % (real, esp)))
with sync_playwright() as pw:
    nav = pw.chromium.launch(); p = nav.new_page(viewport={"width": 900, "height": 900}); p.set_default_timeout(3000); erros = []
    p.on("pageerror", lambda e: erros.append(str(e))); p.on("dialog", lambda x: (erros.append("dialogo do navegador"), x.dismiss())); p.set_content(PAGINA)
    def digita(i, t): p.locator("#" + i).fill(""); p.locator("#" + i).press_sequentially(t); return p.locator("#" + i).input_value()
    num = lambda i: p.evaluate("i=>FlxCampos.numero(document.getElementById(i))", i)
    checa("valor do servidor 1234.5", p.locator("#d").input_value(), "R$ 1.234,50")
    checa("dinheiro entra pela direita", (digita("d", "3850"), num("d")), ("R$ 38,50", 38.5))
    p.locator("#d").press("Backspace"); checa("  apagar tira o ultimo numero", p.locator("#d").input_value(), "R$ 3,85")
    checa("  zero e aceito", (digita("d", "0"), num("d")), ("R$ 0,00", 0)); checa("  letra nao entra", digita("d", "a1b2c3"), "R$ 1,23")
    p.evaluate("FlxCampos.por(d,1000000.05)"); checa("  valor posto pelo codigo", p.locator("#d").input_value(), "R$ 1.000.000,05")
    checa("porcentagem", (digita("p", "1250"), num("p")), ("12,50%", 12.5)); digita("p", "10001"); p.keyboard.press("Tab"); checa("  acima de 100 avisa", p.locator("#p + .flxc-erro").inner_text(), "No máximo 100,00%.")
    digita("p", "500"); checa("  o aviso some ao corrigir", p.locator("#p + .flxc-erro").count(), 0)
    checa("decimal com 3 casas", (digita("k", "1250"), num("k")), ("1,250", 1.25)); checa("inteiro com limite", digita("i", "12e+345"), "1234")
    checa("CPF", digita("cpf", "52998224725"), "529.982.247-25")
    for _ in range(3): p.locator("#cpf").press("Backspace")
    checa("  apagar passa pelo traco", p.locator("#cpf").input_value(), "529.982.24")
    digita("cpf", "52998224724"); p.keyboard.press("Tab"); checa("  digito errado avisa", p.locator("#cpf + .flxc-erro").count(), 1)
    p.get_by_role("button", name="Salvar").click(); checa("  e segura o envio", p.evaluate("window.foi||0"), 0); digita("cpf", "52998224725")
    v = lambda x: p.evaluate("x=>FlxCampos.cnpjValido(x)", x)
    checa("CNPJ so numeros", (digita("cnpj", "11222333000181"), v("11222333000181"), v("11222333000182")), ("11.222.333/0001-81", True, False))
    checa("CNPJ com letras (exemplo oficial da Receita)", (digita("cnpj", "12abc34501de35"), v("12ABC34501DE35"), v("12ABC34501DE36")), ("12.ABC.345/01DE-35", True, False))
    checa("CPF ou CNPJ: vira CPF", digita("doc", "52998224725"), "529.982.247-25"); checa("CPF ou CNPJ: vira CNPJ", digita("doc", "11222333000181"), "11.222.333/0001-81")
    checa("CEP", digita("cep", "50030230"), "50030-230"); checa("celular", digita("tel", "81987654321"), "(81)98765-4321"); checa("fixo", digita("tel", "8133334444"), "(81)3333-4444")
    digita("em", "Fulano@"); p.keyboard.press("Tab"); checa("e-mail errado avisa", p.locator("#em + .flxc-erro").count(), 1); digita("em", "Fulano@Site.com")
    p.get_by_role("button", name="Salvar").click(); checa("tudo certo: envia", p.evaluate("window.foi||0"), 1)
    p.locator("#s").click(); checa("a lista do site abre com busca", p.locator("dialog.fxl input").count(), 1); p.keyboard.type("sao pau"); p.keyboard.press("Enter"); checa("  busca sem acento e escolhe", p.locator("#s").input_value(), "São Paulo")
    p.evaluate("()=>{FlxJanela.confirmar('Cancelar o pedido?',{perigo:true,ok:'Cancelar o pedido',cancelar:'Voltar'}).then(function(v){window.r=v})}"); p.get_by_role("button", name="Voltar").click(); checa("confirmar: Voltar", p.evaluate("window.r"), False)
    p.evaluate("()=>{FlxJanela.pedir('Motivo?',{obrigatorio:true}).then(function(v){window.r=v})}"); p.get_by_role("button", name="OK").click(); checa("pedir: vazio nao passa", p.locator("dialog").count(), 1)
    p.keyboard.type("erro"); p.keyboard.press("Enter"); checa("  e devolve o texto", p.evaluate("window.r"), "erro"); p.evaluate("()=>{alert('oi')}"); p.get_by_role("button", name="OK").click()
    checa("sem erro e sem caixa do navegador", erros, []); nav.close()
print("RESULTADO:", "PASSOU" if not ruim else "FALHOU (%d)" % ruim); sys.exit(bool(ruim))

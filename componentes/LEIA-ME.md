# Peças prontas

| Arquivo | Versão | O que faz |
|---|---|---|
| `flx-data.js` | 2 | data, hora, data com hora e mês: texto único com máscara e calendário do site. Com `data-calendario-da-tela`, só troca o calendário de uma tela que já tem o texto e o botão dela |
| `flx-data.css` | 2 | só para página com CSP `style-src 'self'`: o mesmo estilo, em arquivo. Gerado pelo teste (`--css`) |
| `flx-campos.js` | 1 | dinheiro, porcentagem, decimal, inteiro, CPF, CNPJ, CEP, telefone, e-mail |
| `flx-janela.js` | 2 | aviso, confirmação e pergunta do site; troca a lista do `<select>` e do `<datalist>` |

JavaScript puro, sem dependência, sem nada guardado no aparelho. Funciona em página comum e dentro de React ou Vue, se o campo for um `<input>` normal.

```html
<head>
  <script src="/static/flx-janela.js?v=2"></script>
  <script src="/static/flx-campos.js?v=1"></script>
  <script src="/static/flx-data.js?v=2"></script>
</head>
```
- **Copie sem mudar.** Conserto se faz aqui e se copia de novo; o `?v=` muda junto, senão o aparelho continua com a versão velha.
- **Cor:** as peças usam as variáveis da página (`--accent`, `--surface`, `--text`...). No calendário, `--flx-destaque` vence a `--accent`.
- **Deixar um campo de fora:** `data-nativo`.
- **Tela que já tem o texto da data e só quer o calendário:** `data-so-calendario` no `<input type="date">`.
- **CSP:** os scripts servem em `script-src 'self'`; o estilo delas precisa de `style-src 'unsafe-inline'`.
- **Tema trocado sem recarregar:** chame `FlxData.recolorir()`.

## Testes
```
python componentes/testes/testar_data.py
python componentes/testes/testar_campos_e_janela.py
python componentes/testes/testar_iphone.py
```
Pedem Python com Playwright e Chromium. Testado no Chromium, no computador e imitando celular e tablet. O `testar_iphone.py` usa o motor do Safari (WebKit), que não desenha a lista nem o calendário do aparelho: ele mede o que os abre, o foco no campo original.

**Versão 2 (31/12/2026), quem usa a 1 deve trocar:** no iPhone a versão 1 abria a lista do aparelho depois da nossa, e o calendário dele quando a tela punha o foco no campo de data.

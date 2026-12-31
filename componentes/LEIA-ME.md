# Peças prontas

| Arquivo | Versão | O que faz |
|---|---|---|
| `flx-data.js` | 1 | data, hora, data com hora e mês: texto único com máscara e calendário do site. Com `data-calendario-da-tela`, só troca o calendário de uma tela que já tem o texto e o botão dela |
| `flx-data.css` | 1 | só para página com CSP `style-src 'self'`: o mesmo estilo, em arquivo. Gerado pelo teste (`--css`) |
| `flx-campos.js` | 1 | dinheiro, porcentagem, decimal, inteiro, CPF, CNPJ, CEP, telefone, e-mail |
| `flx-janela.js` | 1 | aviso, confirmação e pergunta do site; troca a lista do `<select>` e do `<datalist>` |

JavaScript puro, sem dependência, sem nada guardado no aparelho. Funciona em página comum e dentro de React ou Vue, se o campo for um `<input>` normal.

```html
<head>
  <script src="/static/flx-janela.js?v=1"></script>
  <script src="/static/flx-campos.js?v=1"></script>
  <script src="/static/flx-data.js?v=1"></script>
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
```
Pedem Python com Playwright e Chromium. Testado no Chromium, no computador e imitando celular e tablet. **Safari de iPhone de verdade: ainda não testado.**

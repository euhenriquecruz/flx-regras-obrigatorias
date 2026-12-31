# Design

## D1. Nada do navegador
| Proibido | Use |
|---|---|
| `alert()` | `await FlxJanela.aviso("Salvo.")` |
| `confirm()` | `await FlxJanela.confirmar("Cancelar o pedido?", { perigo: true, ok: "Cancelar o pedido", cancelar: "Voltar" })` |
| `prompt()` | `await FlxJanela.pedir("Por que cancelar?", { obrigatorio: true })` |
| lista do `<select>` e do `<datalist>` | a peça troca sozinha pela lista do site |
| calendário e relógio | `flx-data.js` |
| balão de campo obrigatório | aviso embaixo do campo |

Além de feia, a caixa do navegador pode ser bloqueada pela pessoa, e aí o botão para de funcionar.

- **Lista:** folha de baixo no celular, caixa no computador; busca acima de 8 opções, sem acento e sem diferenciar maiúscula; setas, Enter e Esc.
- **Confirmação:** o botão diz a ação ("Cancelar o pedido"), não "Sim" ou "OK". Ação que não volta fica em vermelho, e o foco começa no Voltar.
- **Exceções aceitas:** a janela de impressão, a escolha de arquivo e o pedido de permissão de câmera, local ou aviso. O navegador não deixa trocar.

## D2. Tudo clicável
- Todo número ou linha abre o que o forma, até o lançamento.
- O detalhe abre em gaveta por cima da tela, com "← Voltar", e já vem completo: sem um segundo botão "ver tudo".
- Nada que pareça botão pode não fazer nada.

## D3. Simples
- Um botão principal por tela. O resto é secundário.
- Frase curta, na língua de quem usa: "Falta pagar", não "Status: pendente de liquidação".
- Não mostrar ao usuário nome de tabela, código interno nem erro técnico.
- Tela vazia diz o que fazer: "Nenhum pedido hoje. Ver os de ontem."

## D4. Um padrão por projeto
- Um arquivo de estilo com as cores em variáveis (`--bg`, `--surface`, `--surface-2`, `--text`, `--muted`, `--border`, `--accent`, `--red`). As peças de `componentes/` já usam essas.
- **Uma cor de destaque,** a da marca do cliente. Verde, amarelo e vermelho só para situação.
- Menu lateral em grupos com ícone; submenu em abas dentro da tela; no celular, menu em barra ou gaveta.
- Letra que se lê: texto a partir de 14 px, números alinhados (`tabular-nums`).
- Ícone de um conjunto só, em SVG. Emoji não é ícone.

## D5. Claro e escuro
- Os dois temas funcionam em toda tela, inclusive em janela, lista, calendário e gráfico.
- Contraste mínimo de 4,5 para 1 no texto. Cinza claro em fundo branco é o erro mais comum.
- A escolha fica guardada e vale para todas as telas.

## D6. Janelas e gavetas
- Fechar sempre à vista. Se a janela rola, Fechar e Salvar ficam presos no topo e também embaixo.
- A página de trás não rola. Esc e o Voltar do aparelho fecham.
- Fechar com mudança não salva pergunta antes.

## D7. Atualizar sem atrapalhar
- Filtro, salvar e atualização automática mudam só o pedaço da tela. Nunca recarregar tudo, nem perder a rolagem ou o que está sendo digitado.
- Toda ação responde na hora: botão em andamento, depois "Salvo" ou o erro com o que fazer.
- Demorou mais de 1 segundo, mostre que está carregando.

## D8. Números, datas e textos
- Dinheiro `R$ 39.032,15`; porcentagem `17,50%`; quantidade e peso com casas; contagem, código e data sem casas. Nada de "39 mil" fora do eixo de gráfico.
- Número grande encolhe para caber no cartão; nunca é cortado.
- Data sempre `dd/mm/aaaa` e hora `hh:mm`.

## D9. Endereço e Voltar
- Aba, filtro e detalhe aberto entram no endereço. Copiar o link leva outra pessoa ao mesmo lugar, se ela tiver permissão.
- O Voltar fecha o detalhe antes de sair da tela.

## Acessível
- Dá para usar só com o teclado, e o foco aparece.
- Botão só com ícone tem `aria-label`. Cor nunca é o único sinal.
- Respeitar "reduzir movimento" do aparelho.

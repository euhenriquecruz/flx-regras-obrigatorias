# Celular e tablet

A tela é desenhada **também** para o celular desde o começo. "Depois a gente ajusta" sai caro.

## M1. A página não desliza de lado
```css
html { overflow-x: hidden; overscroll-behavior-x: none; }
body { overflow-x: clip; max-width: 100vw; overflow-wrap: break-word; }
@supports not (overflow: clip) { body { overflow-x: hidden; } }
img, svg, video, canvas, iframe, select, input, textarea { max-width: 100%; }
/* so estes deslizam de lado, dentro da propria caixa */
.abas, .chips, .tabela-rolagem { overflow-x: auto; overscroll-behavior-x: contain; -webkit-overflow-scrolling: touch; }
```
A trava é a rede de segurança, não o conserto: com ela, o que passa da largura fica **cortado**. Ache quem empurra e corrija. Os culpados de sempre:
- largura fixa em px, tabela sem caixa, texto comprido sem quebra (chave de nota, e-mail);
- item de flex ou grid sem `min-width: 0`;
- `100vw` dentro de caixa com margem.

Submenu com muitas abas desliza sozinho, com a aba atual à vista. Tabela larga vira cartões no celular quando a pessoa precisa ler a linha inteira.

## M2. Os 5 tamanhos
| Tamanho | Largura | O que olhar |
|---|---|---|
| Celular pequeno | 360 | cabe tudo? botões um embaixo do outro? |
| Celular | 412 | o uso mais comum |
| Tablet em pé (retrato) | 768 | não é celular esticado nem computador espremido |
| Tablet deitado (paisagem) | 1024 | menu e conteúdo dividem bem? a altura é curta: o Salvar aparece? |
| Computador | 1440 | sem linha comprida demais nem vazio enorme |

`python conferir/telas.py <pasta> <url>` abre os cinco, tira os prints e acusa página deslizando, elemento fora da tela, letra pequena no campo, campo do navegador e erro de JavaScript.

## M3. O agente que olha
Em toda tela nova ou redesenhada, um agente que **não** escreveu a tela abre os prints dos 5 tamanhos e responde:
1. Alguma coisa está cortada, sobreposta, desalinhada ou espremida?
2. O botão principal aparece sem procurar?
3. Dá para ler tudo, nos temas claro e escuro?
4. Está no mesmo padrão das outras telas do projeto?
5. O que ficou feio?

Teste também com dado real no tamanho: nome comprido, valor de milhões, lista vazia e lista com 200 linhas. E com a janela, a lista e o calendário **abertos**. O que ele apontar se corrige antes de entregar.

## M4. Campo sem zoom
Campo com letra menor que 16 px faz o iPhone dar zoom ao tocar, e a tela fica fora do lugar. Nunca bloquear o zoom da pessoa (`user-scalable=no`) para resolver isso.

**Foco no iPhone:** dar foco por código a um `<select>` ou a uma data abre a lista ou o calendário **do aparelho**, e a um campo de texto sobe o teclado. Com o dedo (`pointer: coarse`), janela que abre ou fecha não dá foco a campo nenhum. Botões e campos com `touch-action: manipulation`, senão dois toques seguidos dão zoom. Conferir no motor do Safari (WebKit), não só no Chromium.

**Formulário com mais de um assunto:** cada assunto em um quadro com título (ex.: mensalidade em um, implantação em outro), e o nome do campo diz de qual é. No celular a janela sobe de baixo, com Cancelar e Salvar sempre à vista.

## M5. Dedo, teclado e recorte da tela
- Alvo de 44 px, com espaço entre um e outro. Nada que dependa de passar o mouse.
- `inputmode` certo em cada campo. Com o teclado aberto, o campo e o Salvar continuam à vista.
- Barra fixa embaixo respeita `env(safe-area-inset-bottom)`.
- Altura de tela cheia com `100dvh`, não `100vh`.

# As regras, em uma leitura

O código (C1, D3, S5...) serve para citar a regra em commit e revisão. O detalhe está no arquivo de cada assunto.

## Campos ([detalhe](campos/CAMPOS.md))
- **C1. Data é um texto só.** A pessoa digita os números e a máscara põe as barras: `dd/mm/aaaa`, ano com 4 dígitos. Apagar passa direto por dia, mês e ano; tocar no campo e apagar limpa tudo. O calendário é do site. Nunca o campo de data do navegador. O mesmo para hora (`hh:mm`), data com hora e mês.
- **C2. Campo de número só aceita número.** Letra nem entra, e o celular abre o teclado numérico. Nunca `type="number"`. **Exceção: CNPJ e "CPF ou CNPJ" (C4).**
- **C3. Dinheiro e porcentagem como no app do banco:** entram pela direita, com vírgula e ponto automáticos (`R$ 1.234,56`, `12,50%`).
- **C4. CPF, CNPJ, CEP e telefone têm máscara e conferência** (dígito do CPF e do CNPJ, DDD que existe), com o aviso assim que o número fica completo.
  - Só CPF: só números, teclado **numérico**.
  - Só CNPJ, ou "CPF ou CNPJ": teclado **normal**, porque o CNPJ novo tem letra (desde 31/07/2026). Letra só nas **12 primeiras** posições; as **2 últimas** são sempre números. O CNPJ com letra também tem dígito verificador, e é conferido.
- **C5. CEP e CNPJ preenchem o resto** (endereço, razão social), e a pessoa pode corrigir.
- **C6. O erro aparece embaixo do campo,** dizendo o que fazer, sem apagar o que foi digitado.
- **C7. O servidor confere tudo de novo.** A máscara é ajuda, não é proteção.

## Design ([detalhe](design/DESIGN.md))
- **D1. Nada do navegador:** nem `alert`, `confirm` ou `prompt`, nem lista (`<select>`, `<datalist>`), nem calendário. Tudo é do site, no visual do site.
- **D2. Tudo clicável:** todo número abre o que o forma, em gaveta por cima, com Voltar.
- **D3. Simples:** um botão principal por tela, poucas palavras, sem jargão nem inglês.
- **D4. Um padrão por projeto:** cores, letras, cartões e botões num arquivo só. Tela nova não inventa estilo.
- **D5. Tema claro e escuro** legíveis, com contraste conferido nos dois.
- **D6. Janela com Fechar e Salvar sempre à vista,** em cima e embaixo quando ela rola. A página de trás não rola.
- **D7. Não perder o que foi digitado:** a tela atualiza sem recarregar, e fechar com mudança pergunta antes.
- **D8. Números iguais em todo lugar:** `R$ 39.032,15`, `17,50%`, `1.250,50`. Contagem e código ficam inteiros.
- **D9. Cada tela, aba e detalhe tem endereço próprio,** e o Voltar do aparelho funciona.

## Celular e tablet ([detalhe](design/CELULAR-E-TABLET.md))
- **M1. A página nunca desliza de lado.** Só rola para cima e para baixo. O que pode deslizar de lado é o submenu (abas) ou uma tabela, dentro da própria caixa.
- **M2. Toda tela é vista em 5 tamanhos antes de ficar pronta:** celular pequeno (360), celular (412), tablet em pé (768), tablet deitado (1024) e computador (1440).
- **M3. Um agente olha os prints** e diz o que está feio, apertado ou cortado. Passar no script não basta.
- **M4. Campo com letra de 16 px ou mais,** senão o iPhone dá zoom sozinho.
- **M5. Botão que cabe no dedo:** 44 px de altura.

## Segurança ([detalhe](seguranca/DESENVOLVIMENTO-SEGURO.md))
- **S1. Toda rota nasce fechada.** Sem login não abre; aberta só na lista de exceções, com motivo.
- **S2. O servidor confere quem pode, em cada pedido:** a função da pessoa, a loja dela e se aquele registro é dela.
- **S3. O servidor não confia no que a tela manda:** preço, desconto, total, permissão e dono são recalculados lá.
- **S4. SQL sempre com parâmetro,** e todo texto escapado ao ir para o HTML.
- **S5. Segredo só no `.env`,** fora do git, do log, do backup solto e da conversa.
- **S6. Nada de senha padrão, código fixo ou porta de teste aberta.** Interruptor de segurança que falta conta como fechado.
- **S7. Limite de tentativas** em login, código e consulta aberta, pelo IP que o proxy confirma.
- **S8. Webhook com assinatura conferida.** Sem segredo configurado, recusa.
- **S9. Arquivo recebido é suspeito:** tamanho, tipo real, nome trocado; XML sem entidade externa.
- **S10. Só o necessário na resposta:** nada de hash, PIN, custo ou CPF inteiro para quem não precisa.
- **S11. Porta de banco e serviço interno nunca na internet.**
- **S12. Dependências conferidas** antes de publicar e uma vez por mês.
- **S13. Varredura antes de o cliente usar,** e de novo a cada mudança em login, permissão ou dinheiro.

## Gerais ([detalhe](gerais/GERAIS.md))
- **G1. O `CLAUDE.md` do projeto aponta para este repositório** e diz só o que o projeto tem de diferente.
- **G2. Reaproveitar antes de construir:** ver o que já existe nos outros projetos.
- **G3. Nome de pessoa nunca fica no código:** a função é configurada na tela.
- **G4. Toda ação importante registra quem fez e quando.**
- **G5. Hora do Recife** em tela, relatório e virada do dia, mesmo com o servidor em outro fuso.
- **G6. Um cliente nunca aparece no sistema de outro:** nome, cor, dado ou exemplo.
- **G7. Site de demonstração não é indexado** pelos buscadores.
- **G8. Pronto = testado.** O que não foi testado é dito com todas as letras.

# Campos

Peças prontas: `componentes/flx-data.js` (data, hora, calendário) e `componentes/flx-campos.js` (o resto). As duas entram sozinhas nos campos criados depois que a tela abriu.

| Campo | Como escrever | O que a pessoa vê |
|---|---|---|
| Data | `<input type="date">` + `flx-data.js` | `31/12/2026` |
| Hora | `<input type="time">` + `flx-data.js` | `14:30` |
| Data com hora | `<input type="datetime-local">` + `flx-data.js` | `31/12/2026 14:30` |
| Mês | `<input type="month">` + `flx-data.js` | `12/2026` |
| Dinheiro | `<input data-campo="dinheiro">` | `R$ 1.234,56` |
| Porcentagem | `<input data-campo="pct">` | `12,50%` |
| Peso, quantidade quebrada | `<input data-campo="decimal" data-casas="3">` | `1,250` |
| Número inteiro, código de barras, nº de nota | `<input data-campo="inteiro">` | `1234` |
| CPF | `<input data-campo="cpf">` | `000.000.000-00` |
| CNPJ | `<input data-campo="cnpj">` | `00.000.000/0000-00` |
| CPF ou CNPJ | `<input data-campo="documento">` | a máscara muda sozinha |
| CEP | `<input data-campo="cep">` | `00000-000` |
| Telefone | `<input data-campo="telefone">` | `(81)98765-4321` ou `(81)3333-4444` |
| E-mail | `<input data-campo="email">` | minúsculas, sem espaço |

## C1. Data e hora
**O que incomodava:** no campo do navegador, dia, mês e ano são três pedaços. A pessoa digita um, pula para o outro, e apagar limpa só um pedaço.

**Como tem de ser:**
- digitar `31122026` direto, e as barras entram sozinhas; `5/3/2026` vira `05/03/2026`;
- tocar no campo seleciona tudo: digitar troca tudo, apagar limpa tudo;
- com o cursor no fim, o Backspace apaga número por número e passa pelas barras sem travar;
- colar `2026-12-31` ou `31/12/2026` funciona;
- data que não existe (31/02) avisa embaixo do campo e não é enviada;
- o ícone abre o calendário **do site**: folha de baixo no celular, caixa junto do campo no computador; o título leva a mês e ano; tem Hoje e Limpar;
- em filtro de período, ofereça também botões prontos: Hoje, Ontem, 7 dias, Este mês, Mês passado. "Até" nunca antes de "De".

**No código:** a tela lê e grava `.value` em `aaaa-mm-dd`, como sempre. O navegador só empresta o valor; nada dele aparece.

## C2. Números
- `type="number"` é proibido: aceita `e`, `+` e `-`, muda com a roda do mouse e quebra a máscara. Use texto com `inputmode`.
- Código de barras, CEP, CPF e nº de nota são **texto** no banco: o zero da frente não pode sumir.

## C3. Dinheiro e porcentagem
- Entram pela direita: `3` é R$ 0,03, `38` é R$ 0,38, `3850` é R$ 38,50. Apagar tira o último número.
- **Zero é um valor.** `0` mostra `R$ 0,00` e é aceito; vazio é outra coisa. Fechar um caixa com zero tem de funcionar.
- No servidor e no banco, dinheiro é decimal exato (`numeric`, `Decimal`) ou centavos inteiros. Nunca `float`.

## C4. Documentos e telefone
- CPF e CNPJ conferem o dígito na hora e no servidor.
- **CNPJ com letras:** desde 31/07/2026 a Receita emite CNPJ novo com letras e números nas 12 primeiras posições; os 2 últimos continuam números, e os antigos não mudam. O campo, o banco (texto de 14) e as integrações precisam aceitar. Travar só em números impede cadastrar empresa nova. Fonte: [Receita Federal](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf).
- **Teclado do celular:** campo só de CPF abre o de números. CNPJ e "CPF ou CNPJ" ficam com o teclado normal, porque o CNPJ novo pode ter letra.
- **Cartão:** o código de segurança tem 3 números; só o American Express (cartão que começa com 34 ou 37) tem 4. O campo aceita o quarto apenas nesse caso.
- Telefone: DDD que existe, 10 ou 11 números. `+55` e o `0` da frente saem sozinhos ao colar.

## C5. Preenchimento automático
- CEP completo busca rua, bairro e cidade, e o cursor vai para o número. CNPJ completo busca razão social e endereço.
- A busca passa pelo **nosso servidor**, com limite de consultas. Se o serviço de fora falhar, a pessoa digita à mão e segue.
- Nunca passar por cima do que a pessoa já escreveu.

## C6. Erro e envio
- O aviso fica embaixo do campo, em uma frase com o que fazer: "CPF tem 11 números; aqui tem 10."
- Campo com erro segura o envio e recebe o cursor. Nada do que foi digitado se perde.
- O botão trava enquanto envia, para o clique duplo não gravar duas vezes. O servidor também se protege, com uma chave única por envio.
- Obrigatório é marcado no rótulo. O exemplo dentro do campo não substitui o rótulo.
- Rótulo em cima do campo. No celular, um campo por linha; no tablet e no computador, lado a lado.

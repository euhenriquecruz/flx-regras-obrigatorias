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
| CPF | `<input data-campo="cpf">` | `000.000.000-00`, teclado numérico |
| CNPJ | `<input data-campo="cnpj">` | `00.000.000/0000-00` ou `12.ABC.345/01DE-35`, teclado normal |
| CPF ou CNPJ | `<input data-campo="documento">` | a máscara muda sozinha, teclado normal |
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
**Qual teclado abre e o que entra:**

| O campo pede | Teclado no celular | Aceita |
|---|---|---|
| Só CPF | numérico (`inputmode="numeric"`) | só números |
| Só CNPJ | normal (`inputmode="text"`, `autocapitalize="characters"`) | letra e número nas posições 1 a 12; só número nas posições 13 e 14 |
| CPF ou CNPJ | normal, igual ao do CNPJ | igual ao do CNPJ; 11 números viram máscara de CPF |

**Onde a letra pode aparecer no CNPJ** (14 caracteres, mesma máscara de antes, `XX.XXX.XXX/XXXX-00`):

| Posições | O que são | Aceita |
|---|---|---|
| 1 a 8 | a raiz, que identifica a empresa | `0` a `9` e `A` a `Z` |
| 9 a 12 | a ordem (matriz ou filial) | `0` a `9` e `A` a `Z` |
| 13 e 14 | os dígitos verificadores | só `0` a `9` |

- Não é como a placa do Mercosul, em que a letra tem lugar certo: aqui **qualquer uma das 12 primeiras** pode ser letra ou número, sorteada pela Receita. Não recuse por causa da posição dentro das 12.
- As 26 letras valem, sempre **maiúsculas**. Digitada minúscula, vira maiúscula sozinha.
- Letra nas posições 13 e 14 não entra. Ponto, barra e traço são só da máscara.
- Os CNPJs antigos não mudam, e a Receita continua emitindo só com números também. Empresa antiga, só de números, pode abrir filial com letra na ordem. Os dois formatos valem ao mesmo tempo, em todo campo.
- `0001` não prova mais que é a matriz: outra ordem pode virar a matriz depois. Não use isso como regra no código.

**Conferir se é válido (na tela e no servidor):**
- O aviso aparece **assim que o número fica completo**, sem esperar o envio: CPF com 11 números, CNPJ com 14 caracteres. Antes disso, não acuse erro enquanto a pessoa digita.
- Em "CPF ou CNPJ", 11 números podem ser um CPF ou o começo de um CNPJ. Ali o aviso de CPF inválido espera a pessoa sair do campo; com 14 caracteres, avisa na hora.
- **CPF:** os dois dígitos pelo módulo 11. Recuse também os 11 números iguais.
- **CNPJ, com ou sem letra: uma conta só.**
  1. Cada caractere vale o código ASCII menos 48: `0` a `9` valem 0 a 9, `A` vale 17, `B` 18, até `Z`, 42.
  2. Multiplique os 12 primeiros pelos pesos `5 4 3 2 9 8 7 6 5 4 3 2` e some.
  3. Pegue o resto da divisão por 11. Resto 0 ou 1: o dígito é 0. Senão, é 11 menos o resto.
  4. Para o segundo dígito, junte o primeiro no fim e repita com os pesos `6 5 4 3 2 9 8 7 6 5 4 3 2`.
- **Exemplo oficial, para pôr no teste:** `12.ABC.345/01DE-35` é válido (somas 459 e 424, restos 8 e 6, dígitos 3 e 5). `12.ABC.345/01DE-36` é inválido. Teste também um CNPJ só de números: `11.222.333/0001-81`.
- Dígito certo quer dizer que o número é bem formado, e não que a empresa existe. Isso só a consulta (C5) diz.

**No resto do sistema:**
- Banco e API guardam texto de 14 (CNPJ) ou 11 (CPF), sem máscara, com a letra maiúscula. Nunca coluna de número.
- Procure no código o que **apaga letra** do CNPJ (`\D`, `[^0-9]`, `isdigit`, `parseInt`): é o erro mais comum, e transforma um CNPJ bom em um incompleto. Vale para busca, importação de planilha, nota fiscal, boleto e integração.
- Comparar ou buscar: tire só ponto, barra, traço e espaço, e passe para maiúscula.

Fontes: [perguntas e respostas da Receita Federal](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf) (perguntas 1, 2, 14, 17, 21, 23 e 25), pela Instrução Normativa RFB 2.119/2022, alterada pela 2.229/2024; [cálculo do dígito, Serpro](https://serpro.gov.br/menu/noticias/videos/calculodvcnpjalfanaumerico.pdf). Recusar os 11 números iguais do CPF é costume do mercado, não está nessas fontes.

**Outros:**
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

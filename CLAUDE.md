# flx-regras-obrigatorias: leia antes de criar ou mudar tela, campo, rota ou servidor em QUALQUER projeto

Fonte da verdade das regras da FLX (desde 31/12/2026). Vale mesmo quando o pedido não cita as regras: ninguém deveria ter de pedir de novo o que está aqui.

## Como usar
1. **Sempre:** leia o `REGRAS.md`.
2. **Conforme a tarefa,** leia o detalhe:

| Vai mexer em | Leia |
|---|---|
| campo, formulário, filtro | `campos/CAMPOS.md` |
| tela, lista, janela, visual | `design/DESIGN.md` |
| qualquer coisa que apareça no celular ou tablet | `design/CELULAR-E-TABLET.md` |
| rota, login, permissão, upload, webhook, servidor, dependência | `seguranca/DESENVOLVIMENTO-SEGURO.md` |
| auditoria ou pentest | `seguranca/VARREDURA.md` |
| projeto novo, texto, processo | `gerais/GERAIS.md` |

3. **Use as peças de `componentes/`** em vez de escrever outra máscara, calendário, lista ou janela. Se o projeto já tem peça própria que cumpre a regra, continue com ela.
4. **Antes de dizer que está pronto:** `conferir/varrer.py` no projeto, `conferir/telas.py` nas telas mudadas e olhar os prints.

## O que vale mais
Pedido do Henrique na conversa > regra do `CLAUDE.md` do projeto > este repositório. Se o projeto contrariar uma regra daqui sem dizer o motivo, siga a daqui e avise.
Código antigo fora da regra: conserte o que estiver na tela em que você já está mexendo. O resto vira pendência, não uma reforma sem pedido.

## Como mudar este repositório
- Pedido do Henrique que serve para mais de um projeto ("sempre", "nunca", "em todas as telas") vira regra aqui no mesmo dia: uma linha no `REGRAS.md` e o detalhe no arquivo do assunto.
- Mudou uma peça de `componentes/`: suba a versão no topo dela, rode os testes de `componentes/testes/` e anote no `componentes/LEIA-ME.md`. A correção é sempre feita aqui e copiada para os projetos.
- Testes de software têm repositório próprio (`flx-testes-obrigatorios`), e o registro dos clientes também (`flx-clientes`, onde fica a situação de cada projeto nestas regras).
- **Repositório público:** nada de segredo, dado ou nome de cliente, IP, domínio interno ou falha de projeto. Confira o `git diff` antes de cada commit.

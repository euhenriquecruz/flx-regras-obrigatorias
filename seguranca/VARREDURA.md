# Varredura de vulnerabilidades

## Quando
| Momento | O que rodar |
|---|---|
| Toda mudança | `conferir/varrer.py` e as 5 perguntas do `DESENVOLVIMENTO-SEGURO.md` |
| Mudou login, permissão, dinheiro, upload ou webhook | revisão de segurança do diff (`/security-review`) |
| Projeto novo, antes de o cliente usar | skill `security-audit` completa **e** Strix |
| A cada 3 meses, nos sistemas em produção | dependências e `security-audit` |
| Achou uma falha | procurar as irmãs dela no projeto e nos outros (`variant-analysis`) |

## Ferramentas
| Ferramenta | Para quê | Origem |
|---|---|---|
| `security-audit` | lê o código inteiro e acha falha com prova | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) (MIT) |
| `audit-context-building` | entender o sistema antes de caçar | [trailofbits/skills](https://github.com/trailofbits/skills) (CC BY-SA 4.0) |
| `variant-analysis` | achar as irmãs de uma falha | idem |
| `fp-check` | separar falha real de alarme falso | idem |
| `supply-chain-risk-auditor` | dependências | idem |
| `sharp-edges` | configuração e função fáceis de usar errado | idem |
| Strix | ataca o sistema rodando, como um invasor | [usestrix/strix](https://github.com/usestrix/strix) (Apache 2.0) |

As skills **lêem** o código; o Strix **ataca** o sistema de pé. Um acha o que o outro não vê, então os dois se completam.

**Instalar uma skill:** leia o conteúdo antes (skill é instrução que o Claude vai seguir), copie a pasta dela para `~/.claude/skills/<nome>` e anote o commit. Não guardamos cópia aqui, para não envelhecer.

## Strix
```
strix -n -t <pasta do codigo> -m standard --scope-mode full --max-budget <dolares>
```
- Só no servidor de testes, com dado inventado. **Nunca** contra produção nem contra sistema de terceiro.
- A pasta não pode ter `.env`: o código vai para o modelo.
- Gasta crédito de API: de 15 a 20 dólares por projeto no modo padrão. Combine antes de rodar.
- Saída 2 quer dizer que achou falha; saída 1 é erro de execução.
- **Leia a cobertura (`coverage.json`).** Se o orçamento acabou no meio, "nenhuma falha grave" vale só para o que foi testado. Rode de novo com `--instruction "login, sessão e acesso entre lojas"` para o que faltou.

## O que fazer com o resultado
1. Confirmar cada achado (`fp-check`): quem ataca, por onde e o que ganha.
2. Um teste que reproduz a falha; depois o conserto. O teste fica para sempre.
3. Procurar a mesma falha nos outros projetos.
4. Se serve para todos, vira regra no `DESENVOLVIMENTO-SEGURO.md`, sem citar o projeto.

| Gravidade | Prazo |
|---|---|
| Crítica (entra sem senha, lê ou altera tudo) | na hora |
| Alta | antes do próximo deploy, no máximo 7 dias |
| Média | 30 dias |
| Baixa | na próxima vez que mexer ali |

O relatório fica em repositório **privado**, com arquivo e linha e nunca com o valor do segredo.

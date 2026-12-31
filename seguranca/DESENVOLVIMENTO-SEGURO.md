# Desenvolvimento seguro

Cada regra traz o erro comum e o jeito certo. São os buracos que mais aparecem em sistema de gestão, caixa e portal de cliente.

## S1. Toda rota nasce fechada
- **Erro comum:** cada rota lembra (ou esquece) de pedir login.
- **Certo:** um porteiro único na frente de tudo. Rota sem login só numa lista curta (`LIVRES`), com o motivo ao lado. Um teste percorre **todas** as rotas sem login e falha se alguma fora da lista responder.
- Rota interna (`/interno/...`) tem chave própria **e** não é publicada no proxy.

## S2. Quem pode o quê, conferido no servidor
- **Erro comum:** esconder o botão e achar que protegeu. Ou conferir se a loja **existe**, e não se a pessoa **pode** usá-la.
- **Certo:** uma função só, usada por todas as rotas (`exige_funcao`, `exige_loja`), em leitura **e** gravação.
- Todo registro aberto por número na URL confere se é daquela empresa, loja e pessoa. Trocar o número na barra de endereço é o primeiro teste de quem ataca.
- Ferramenta de IA segue a permissão de quem perguntou, nunca uma permissão geral.
- Quem recebe um cargo de administrador só recebe de outro administrador, dentro do sistema.
- **Teste obrigatório:** pessoa da loja A tenta ler e gravar na loja B e recebe 403 ou 404.

## S3. O servidor não confia na tela
- Preço, desconto, total, limite, estoque, dono e cargo são buscados ou recalculados no servidor.
- **Venda sem internet:** o que chega depois é conferido contra a tabela de preços. Diferença vai para aprovação, não direto para o caixa.
- Aceite só os campos esperados. Nunca grave o objeto inteiro que veio da tela.
- Dinheiro, estoque e nota gravam dentro de transação, com trava e chave única, para o clique duplo ou a repetição não duplicar.

## S4. Banco e tela sem injeção
- SQL com parâmetro sempre. Nome de coluna para ordenar sai de lista fixa. Proibido montar SQL com f-string ou soma de texto.
- Use `textContent`. Se precisar de `innerHTML`, todo dado passa pela função de escape, inclusive dentro de atributo.
- Nunca `eval`, `new Function` nem comando de sistema com texto do usuário (`shell=True`).
- Busca de endereço de fora a pedido da pessoa: só domínios de uma lista, e nunca endereço interno.
- Planilha exportada: texto que começa com `=`, `+`, `-` ou `@` sai com apóstrofo na frente.

## S5. Segredos
- Só no `.env` do servidor, com permissão 600. `.env.exemplo` leva só os nomes.
- Fora do git, do log, da URL, da tela, do comentário, do documento de passagem e da conversa. **Backup e exportação de conversa também contam:** confira antes de commitar.
- Vazou? Troque a chave primeiro. Apagar do repositório não resolve: o histórico guarda.
- Cada serviço com a própria chave, com o mínimo de poder.

## S6. Login e padrões seguros
- Senha guardada com argon2, scrypt ou bcrypt. Comparação de chave em tempo constante.
- **Proibido:** senha padrão igual para todos, código de acesso fixo no programa e primeiro acesso só com CPF. O primeiro acesso usa código individual, que vence e só serve uma vez.
- Cookie de sessão `HttpOnly`, `Secure` e `SameSite`. Sessão vence e cai ao trocar a senha ou desligar a pessoa.
- Ação que grava se protege contra pedido vindo de outro site (CSRF).
- Interruptor de segurança (`LOGIN_OBRIGATORIO`, modo de teste) que falta ou vem errado conta como **fechado**. Na partida, o sistema registra no log quais estão abertos.
- A mensagem de erro do login não diz se foi o usuário ou a senha.

## S7. Limite de tentativas
- Em login, PIN, código por mensagem, consulta de CEP e CNPJ e link público. Por pessoa **e** por IP.
- O IP vem do proxy conhecido. `X-Forwarded-For` mandado pelo cliente é texto livre: quem confia nele não tem limite nenhum.

## S8. Webhook e link público
- Webhook confere a assinatura e recusa repetição. Sem segredo configurado, **recusa**.
- Aviso de pagamento não basta: confirme na API do banco antes de dar baixa.
- Link de cliente leva código aleatório de 128 bits ou mais, mostra só aquele registro e pode ser trocado. Número em sequência no link não protege.

## S9. Arquivos
- Limite de tamanho, tipo conferido pelo conteúdo, nome trocado por um nosso, guardado fora da pasta pública e entregue com `nosniff`.
- Imagem é regravada antes de guardar. SVG de fora não é aceito.
- XML sem DTD nem entidade externa (`defusedxml` no Python).
- Compactado: limite do tamanho aberto, e nenhum caminho com `..`.

## S10. Só o necessário na resposta
- Nunca `SELECT *` direto para a tela. Hash, PIN, custo e margem não vão para quem não precisa, nem "escondidos" no JSON.
- CPF e telefone aparecem mascarados para quem só confere.
- Erro para a pessoa é simples; o detalhe técnico fica no log. Log não guarda senha, chave nem documento inteiro.
- LGPD: pedir só o dado que usa e ter como apagar.

## S11. Servidor
- Banco, Redis e painel escutam só em `127.0.0.1` ou na rede interna do Docker. **O Docker passa por cima do firewall:** `5432:5432` no compose já abre para a internet.
- Porta aberta de propósito tem dono e motivo escritos.
- HTTPS em tudo. Cabeçalhos: CSP, `X-Content-Type-Options`, `Referrer-Policy`, HSTS e bloqueio de moldura de outro site.
- Container sem root, sem `--privileged` e sem o `docker.sock`. SSH só com chave.
- Backup diário, com cópia em outra máquina e **restauração testada**.
- Teste nunca roda em servidor de produção, nem com dado real sem autorização.

## S12. Dependências
- Versão travada em arquivo de lock. Pacote novo só com necessidade, conferindo o nome exato e quem mantém.
- Antes de publicar e uma vez por mês: `pip-audit` ou `npm audit --omit=dev`. Falha alta que o sistema alcança é corrigida antes do deploy.
- A imagem do Docker também envelhece: refazer com a base atual.

## Perguntas antes de publicar
1. Abri as rotas novas sem login? E com o usuário de menor permissão?
2. Troquei o número na URL pelo de outra loja ou cliente?
3. Mandei preço, desconto e dono errados direto para a rota?
4. Tem segredo no diff? Porta nova aberta?
5. O que acontece se clicarem duas vezes? E se o serviço de fora cair?

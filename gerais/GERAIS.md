# Gerais

## Projeto novo
1. `CLAUDE.md` com a seção de `modelos/secao-claude-md.md`, antes do primeiro código.
2. `.gitignore` com `.env`, chaves, backups e dados reais, antes do primeiro commit.
3. Ver no catálogo de módulos o que já existe, e reaproveitar.
4. Copiar `componentes/` para a pasta de arquivos estáticos e carregar no `<head>` de **toda** tela, pelo modelo de página comum, para tela nova já nascer certa.
5. Pôr `conferir/varrer.py` na bateria de testes do projeto.
6. Arquivo único de estilo e porteiro único de login desde o primeiro dia.

## G3. Pessoas e configuração
- Quem recebe um aviso ou aprova algo é escolhido em Configurações. Férias e demissão não podem depender de programador.
- O que muda de cliente para cliente (nome, cor, limite, horário) é configuração.

## G4. Registro de ações
- Criar, mudar, cancelar, aprovar, dar baixa e mudar permissão guardam quem, quando, o antes e o depois.
- O detalhe do registro mostra esse histórico. Cancelar pede motivo.
- Excluir é marcar como excluído, com como desfazer. Exclusão de verdade só com pedido claro.

## G5. Datas e horários
- O banco guarda com fuso; a tela mostra Recife (UTC-3). Servidor costuma estar em UTC: depois das 21h, o "hoje" dele já é amanhã.
- "Hoje" vem de uma função só. Teste a virada do dia e do mês.

## G6. Sigilo entre clientes
- Clientes podem ser concorrentes. Nada de nome, logo, dado, print ou comentário de um no sistema, no código ou na conversa do outro.
- Demonstração usa dado inventado.

## G7. Páginas públicas
- Demonstração e prévia levam `noindex`. Site que o cliente quer no Google, não.
- Texto de site em português simples, com fatos conferidos. Sem número, depoimento ou selo inventado.

## G8. Trabalhar e entregar
- Mudança grande: mostrar o plano antes.
- Defeito visto vira teste primeiro, conserto depois.
- Nunca dizer "pronto" sem ter testado. Diga o que foi testado, o que não foi e o que falta.
- Antes de remover algo, listar o que aquilo fazia.
- Serviço de fora cai: prazo de espera, nova tentativa e aviso claro. O sistema continua no que não depende dele.
- Explicar em português simples: o que mudou para quem usa vem antes do detalhe técnico.
- Atualizar a documentação do projeto e o registro do cliente na mesma entrega.

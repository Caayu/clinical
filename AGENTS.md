# Conductor

## Visibilidade e licença

Caio decidiu em 01/01/2027 manter **Caayu/conductor público sob licença MIT**. Essa decisão substitui instruções anteriores de criar ou restaurar um repositório privado. Vale para todas as sessões, clientes, branches e worktrees do Conductor.

- Preserve a visibilidade pública e o arquivo LICENSE. Não altere a visibilidade nem a licença sem nova instrução explícita de Caio para este repositório. Se encontrar divergência, informe e não tente corrigi-la automaticamente.
- Trate commits, PRs, logs de CI e releases como públicos. Antes de publicar, revise o diff e o conteúdo dos pacotes. Use fixtures anônimas em exemplos e capturas. Exclua bancos, checkpoints pessoais, tokens, caminhos locais identificáveis e dados dos projetos monitorados.
- A visibilidade pública do código não muda o isolamento local do painel nem autoriza publicar dados dos usuários ou de outros projetos.

Consulte PROGRESSO.md e docs/ARCHITECTURE.md. Use Blood 0.0.29 em src, com os efeitos declarados e as assinaturas de blood show. Verifique a necessidade de FFI antes de ampliar native. A interface usa React/TypeScript e Tailwind em ui.

Não altere projetos monitorados. Não importe conversas, credenciais, configurações pessoais ou arquivos gerados. Preserve o modo de leitura do Git, o escopo MCP, o vínculo de loopback e as transações da fila. Teste cenários de falha em diretórios temporários.

Antes de recompilar, encerre apenas a instância de desenvolvimento do Conductor. Rode scripts/build.ps1 e scripts/test.ps1 -Http com a porta livre. Valide ui/verify.mjs com o painel ligado. Atualize os documentos afetados e faça commits pequenos. Mantenha main estável.

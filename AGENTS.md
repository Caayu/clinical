# Conductor

Consulte PROGRESSO.md e docs/ARCHITECTURE.md. Use Blood 0.0.29 em src, com os efeitos declarados e as assinaturas de blood show. Verifique a necessidade de FFI antes de ampliar native. A interface usa React/TypeScript e Tailwind em ui.

Não altere projetos monitorados. Não importe conversas, credenciais, configurações pessoais ou arquivos gerados. Preserve o modo de leitura do Git, o escopo MCP, o vínculo de loopback e as transações da fila. Teste cenários de falha em diretórios temporários.

Antes de recompilar, encerre apenas a instância de desenvolvimento do Conductor. Rode scripts/build.ps1 e scripts/test.ps1 -Http com a porta livre. Valide ui/verify.mjs com o painel ligado. Atualize os documentos afetados e faça commits pequenos. Mantenha main estável.

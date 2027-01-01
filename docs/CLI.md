# CLI 0.1

Execute na pasta do produto. Em PowerShell use o prefixo .\ ou o caminho absoluto do executável. A saída é UTF-8. Consulte também [MCP](MCP.md).

| Comando | Comportamento |
|---|---|
| serve / stop / status | Servidor, solicitação de encerramento e resumo do índice |
| roots / root "D:\Projetos" | Lista ou acrescenta raiz local absoluta. Sem barra final |
| scan / refresh "D:\Projetos\App" | Reindexação integral das raízes ou de um projeto conhecido |
| projects / documents / operations | Inventário com Git, releitura de cabeçalhos ou operações |
| agents / sample | Últimos processos identificados ou duas leituras do Windows |
| artifacts "termo" "Galeria" | Até 100 caminhos, busca e categoria opcionais |
| profile "Claude Max 2" "D:\Claude2" | Associa nome ao diretório de configuração para diagnóstico |
| diagnose / mcp | Atualiza diagnóstico passivo ou atende STDIO |
| config quiet 1 | Suspende coletas e novas indexações automáticas. Use 0 para retomar |
| config interval 5 / config samples 720 | Intervalo de 2 a 60 segundos e retenção de 30 a 17280 amostras |
| config external block | Aguarda Godot ou Blender compatível com a regra e observado nos últimos 60 s. O padrão warn apenas avisa |
| config exclude temp,caches | Nomes de pasta em minúsculas, separados por vírgulas. Reexecute scan |
| backup / export / import "D:\dados\relatos.json" | Cópia da base ou intercâmbio de relatos |
| cleanup --confirm | Mantém até 50 eventos por operação, remove amostras com mais de 24 h e reservas encerradas há mais de 7 dias |

## Operações

```powershell
.\conductor.exe checkpoint APP-001 "D:\Projetos\App" running "Integração pronta" "Executar testes" "Build OK" "Revisar saída" "Claude Max 1"
.\conductor.exe report .\examples\operation.json Codex
.\conductor.exe resume APP-001 compact
```

O primeiro comando cria ou atualiza a operação. Após ID e projeto, passe estado, marco, próxima ação e opcionalmente testes, pendências e agente, nessa ordem. O formato JSON evita argumentos vazios no Windows PowerShell. Adapte [o exemplo](../examples/operation.json) antes de enviar. Campos opcionais incluem priority de 0 a 9, session, model, effort, tests, pending, blockers, docs, delivery e usage informado pelo agente. Cada evento guarda seu próprio conjunto de campos e o último Git indexado. Use refresh antes para atualizar o snapshot. Não inclua dados de autenticação.

Estados aceitos — starting, running, waiting_user, waiting_resource, waiting_permission, executing_tool, testing, idle, rate_limited, interrupted, completed, failed, unknown, review e blocked. Formatos de resume — compact, normal, detailed, markdown e json. A CLI limita o histórico de retomada a 12 eventos.

## Reservas

```powershell
.\conductor.exe reserve benchmark 300 5 exclusive
.\conductor.exe queue
.\conductor.exe heartbeat 42
.\conductor.exe release 42
.\conductor.exe run --exclusive benchmark -- programa.exe argumento
```

Substitua 42 pelo ID retornado. Estados queued e active têm significados diferentes. Comece somente em active. Renove periodicamente ao aguardar e ao executar. Use cancel para desistir. TTL manual de 2 a 86400 segundos, prioridade de 0 a 9, modo shared ou exclusive. A CLI interativa compartilha a identidade cli. O painel só libera reservas panel. O wrapper run usa PID e heartbeat próprio e repassa o código do programa. Aceita executáveis diretos. Não use uma reserva manual em paralelo para o mesmo trabalho.

benchmark é exclusivo contra todos. cpu e compile compartilham um grupo, assim como gpu, blender, render e video. Outros nomes são independentes, incluindo godot e port-8080. Nomes são sensíveis a maiúsculas. Use sempre minúsculas. Uma reserva de porta não faz bind da porta.

## Transferência

export imprime JSON de relatos. Para salvar sem conversão de codificação no Windows PowerShell, use `cmd.exe /d /c ".\conductor.exe export > relatos.json"` na pasta do produto. import exige caminho absoluto, arquivo regular UTF-8 de até 512 KiB, projetos já indexados e IDs sem relatos anteriores. A importação usa o Git indexado no destino e preserva o instante dos eventos. A cópia integral via backup preserva o estado completo.

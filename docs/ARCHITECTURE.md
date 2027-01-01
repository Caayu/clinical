# Arquitetura

Um executável Blood, uma base por usuário e três processos locais durante a execução do painel. Não há dependência de RAIN. Os arquivos de src compartilham o namespace conductor. A fronteira entre módulos segue as funções e seus efeitos.

| Arquivo | Função |
|---|---|
| main.blood | CLI e seleção de modo |
| projects.blood, git.blood | Inventário, classificação, Git e worktrees |
| operations.blood | Eventos, estados válidos, contexto e proveniência |
| scheduler.blood | Fila, compatibilidade, liveness, execução e resultado |
| storage.blood, maintenance.blood | Esquema, parâmetros SQL, exportação e recuperação |
| telemetry.blood, worker.blood | Amostras, classificação de executáveis e atualização incremental |
| server.blood, artifacts.blood | HTTP local, autorização, consulta, prévia e pasta de origem |
| integrations.blood, mcp.blood | Diagnóstico passivo, JSON-RPC e ferramentas STDIO |
| native/platform.c, metrics.h, io.h | Fronteira ABI de SQLite, Win32, PDH, Winsock e notificações |
| ui/src | React, TypeScript, Tailwind e CSS. Navegação e detalhes sob demanda |

## Fluxos

serve carrega o bundle local e inicia monitor e watch via std.sys.spawn_io. Os filhos validam a identidade do pai por PID e instante de criação. CLI e MCP podem rodar sozinhos. O serviço FFI usa uma conexão SQLite e um buffer de retorno por processo. A cópia do resultado deve preceder a próxima chamada. Não compartilhe Win entre threads.

O índice parte da raiz e seus filhos imediatos. Cada projeto usa uma pilha iterativa. Objetos .git, dependências comuns e caches ficam fora dos totais. Git status porcelain v2 agrega estado e nomes. Worktrees vinculadas remetem ao caminho do repositório principal. O principal concentra as referências e a lista de worktrees. Os hashes dos últimos commits são locais. Não há fetch. Os tamanhos representam a soma lógica dos arquivos relevantes em cada diretório.

[ReadDirectoryChangesW](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-readdirectorychangesw) sinaliza diretórios. O observador agrupa eventos e relê apenas projetos afetados, com intervalo mínimo de 6, 35 ou 90 segundos conforme o número de arquivos. A persistência troca o snapshot e atualiza artefatos alterados em transação. A cada cinco minutos procura novas pastas. O navegador consulta métricas no intervalo configurado e listas a cada 30 segundos enquanto visível.

## Dados e concorrência

Esquemas 1 a 3 via PRAGMA user_version. SQLite WAL, synchronous NORMAL, busy_timeout de 10 segundos, valores parametrizados. O histórico de recursos tem limite configurável. A manutenção no observador retém até 250 eventos por operação e até 1500 reservas recentes, preservando reservas abertas. O checkpoint guarda metadados do índice e campos informados, sem cópia do código.

A fila usa [BEGIN IMMEDIATE](https://sqlite.org/lang_transaction.html) antes da mutação e da promoção. A decisão verifica incompatibilidade com reservas ativas e com pedidos anteriores de prioridade maior ou igual. IDs crescentes desempatam dentro da mesma prioridade. A execução nasce após o commit da concessão. O wrapper verifica saída a cada 100 ms, renova a cada cinco segundos e libera ao terminar. O monitor ou uma consulta de fila reconcilia expiração e PID. Se o wrapper morrer e o filho direto continuar, o agendador respeita o TTL remanescente.

## Telemetria

[GetSystemTimes](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-getsystemtimes) fornece deltas de tempo. CPU é armazenada em décimos de ponto percentual da capacidade total. Processos usam snapshot Toolhelp, tempos do processo, [working set](https://learn.microsoft.com/en-us/windows/win32/api/psapi/nf-psapi-getprocessmemoryinfo) e [contadores de E/S](https://learn.microsoft.com/en-us/windows/win32/api/ioapiset/nf-ioapiset-getprocessiocounters). A E/S acumulada inclui outras fontes além de disco. [PDH](https://learn.microsoft.com/en-us/windows/win32/api/pdh/nf-pdh-pdhaddenglishcounterw) consulta GPU Engine e GPU Adapter Memory. A UI indica o maior contador de motor observado e a soma de memória por adaptador. O valor pode divergir do Gerenciador de Tarefas. Valores sem amostra válida ficam indisponíveis.

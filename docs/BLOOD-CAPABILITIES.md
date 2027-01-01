# Blood no Windows · M0

Alvo validado com blood 0.0.29 (#1d5852f2, store #0a10e4f8) em %LOCALAPPDATA%\Programs\Blood\bin\blood.exe e Clang do Visual Studio, x64. O PATH do usuário ficou intacto. A instalação direta não aparece em `blood toolchain list`. A API de releases do GitHub também listou v0.0.30. Mantivemos o compilador do jogo local.

## Provas

O commit M0 contém a prova original em src/main.blood e native/platform.c. `blood build -o conductor.exe` e `conductor.exe "São João"` produziram argumento UTF-8 serializado, 29 bytes capturados de git --version, SQLite 3.53.4 e retorno 0 para SELECT json_object em memória. `blood test` passou em 1/1. O Windows SDK instalado inclui winsqlite/winsqlite3.h.

## Inventário da versão

- `blood pkg search`, add, lock e fetch usam package.blood. Arquivos em src se agrupam por namespace. A std vem em store. Inspeção por `blood map --sig`, `blood show` e `blood guide`.
- Empréstimos, move explícito, valores lineares, arenas e defer. Sem GC. Efeitos needs/provide e falhas tipadas. std.sys.Host fornece processos, relógio, FS, rede e stdio. JSON via derive, Cursor ou Value.
- std.tasks oferece escopos, fork, cancelamento e PoolTasks. spawn_io e IoChild permitem acompanhar filhos. No Windows, Process.run não inicia .cmd ou .bat diretamente. O pacote watch documenta ReadDirectoryChangesExW. Fs.lstat expõe FileId e tempos.
- Catálogo oficial inclui http com SSE e WebSocket, mcp.stdio experimental, sql.sqlite e bsqlite. O bsqlite desta versão mantém lock exclusivo de escritor até fechar e restringe WAL compartilhado em Windows. Usamos a biblioteca SQLite do Windows para concorrência entre CLI, worker e servidor.
- extern service com símbolos permitidos, Link.c_sources e libs para Win32. build gera EXE. WASI e wasm32-unknown-unknown estão documentados com uma thread, inadequados para este host nativo. test, bench, profile, PGO e sanitizers constam na ajuda. Inventário não equivale a testes de todos esses alvos.

Fontes verificadas em [Blood](https://blood-lang.org/), [Windows](https://github.com/anomalyco/blood/blob/v0.0.29/docs/windows-bootstrap.md), [exemplo C](https://github.com/anomalyco/blood/tree/v0.0.29/examples/c-host), [watch](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/watch) e [locks](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/bsqlite), além dos guias locais da 0.0.29.

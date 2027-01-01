# CONDUCTOR-001

**Estado** · Fundação 0.1.0 utilizável no Windows. M9 concluído com escopo e pendências de [LIMITATIONS](docs/LIMITATIONS.md). Desenvolvimento em foundation-001. Último commit de implementação e pacote antes deste registro — 926ebd0. Para o SHA atualizado use `git log -1 --oneline`.

**Executar** · INICIAR-CONDUCTOR.bat abre http://127.0.0.1:47631. Base em %LOCALAPPDATA%\Conductor. Artefato em build\Conductor-win-x64.zip. Use `.\conductor.exe resume CONDUCTOR-001 compact` para recuperar o marco local.

**Validação** · Compilação Blood 0.0.29, 5/5 testes internos, integração HTTP e STDIO, restauração, migração, UI em três resoluções, concorrência de três clientes e crash. Observados 153 diretórios e 33 candidatos ou operações no banco local. Consulte [testes](docs/TESTING.md) e [medições](docs/PERFORMANCE.md).

**Próxima ação** · Em branch nova, ampliar tests/integration.mjs para remover uma pasta de fixture durante a observação e validar reconciliação, preservando os checkpoints. Em seguida tratar overflow das notificações. A FFI usa buffer único por processo. Não paralelizar chamadas Win antes de separar esse estado. Perfis não identificam sessões automaticamente. Telemetria dos provedores e diagnóstico ativo MCP continuam opcionais e pendentes.

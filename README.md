# Conductor

Centro de operações local para Windows x64. Reúne projetos, worktrees, processos de agentes, checkpoints, métricas, artefatos e a fila cooperativa de benchmarks. Núcleo e servidor em Blood 0.0.29, painel em português e SQLite do Windows.

## Primeira sessão

1. Dê dois cliques em **INICIAR-CONDUCTOR.bat**. No pacote portátil, extraia a pasta inteira antes. No checkout limpo, o inicializador tenta compilar. Consulte [instalação](docs/INSTALLATION.md).
2. Abra [o painel](http://127.0.0.1:47631). A raiz inicial é a pasta projects do perfil Windows. O índice aparece aos poucos. Use Ctrl+K para buscar comandos, projetos e operações ou Alt+1 até Alt+9 para navegar.
3. Em **Nova operação**, escolha o projeto, informe um identificador estável, agente e próxima ação. Abra a operação e use **Checkpoint** para atualizar o histórico. **Contexto** copia o JSON para outra sessão.
4. Em **Worktrees**, clique na linha para ver arquivos, referências locais, stashes e diretórios vinculados. Em **Artefatos**, filtre por Galeria ou Imagem e abra a pasta de origem. HTML e scripts permanecem inertes.
5. Para medir um programa, passe-o diretamente ao agendador. A CLI também funciona com o painel fechado.

```powershell
.\conductor.exe status
.\conductor.exe run --exclusive benchmark -- git.exe --version
.\conductor.exe queue
.\conductor.exe resume CONDUCTOR-001 compact
.\conductor.exe stop
```

Os agentes identificados por processo podem ser instâncias auxiliares. A atividade sem relato permanece desconhecida. A exclusividade vale para clientes do mesmo banco que respeitam a reserva. Consulte [limitações](docs/LIMITATIONS.md).

## Guias

- [Como contribuir](CONTRIBUTING.md) · [Abrir uma issue](https://github.com/Caayu/conductor/issues/new/choose)
- [CLI](docs/CLI.md) · [MCP e clientes](docs/MCP.md) · [Skill opcional](skills/conductor-operation/SKILL.md)
- [Arquitetura](docs/ARCHITECTURE.md) · [Blood](docs/BLOOD-CAPABILITIES.md) · [Decisões](docs/DECISIONS.md)
- [Segurança](docs/SECURITY.md) · [Testes](docs/TESTING.md) · [Desempenho](docs/PERFORMANCE.md)
- [Andamento](PROGRESSO.md) · [Mudanças](CHANGELOG.md) · [Roadmap](docs/ROADMAP.md)

# Conductor MCP

O transporte implementa um subconjunto de [STDIO 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio), [negociação](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning) e [ferramentas](https://modelcontextprotocol.io/specification/2026-07-28/server/tools). Cada linha é um JSON-RPC UTF-8. Limite de 1 MiB por mensagem. stdout é reservado ao protocolo. server/discover, ping, tools/list e tools/call estão disponíveis. A versão moderna aceita _meta com io.modelcontextprotocol/protocolVersion e produz resultType complete. initialize responde 2025-11-25 para clientes legados. Sem subscriptions, solicitações do servidor, HTTP MCP ou certificação de conformidade.

## Instalação opcional

Mescle apenas a entrada conductor, preservando os demais servidores. Ajuste o caminho absoluto. Em [Claude Code](https://code.claude.com/docs/en/mcp) use a estrutura de [claude-gemini.json](../examples/claude-gemini.json) em .mcp.json. Em [Gemini CLI](https://geminicli.com/docs/tools/mcp-server/) use mcpServers em .gemini/settings.json. Para [Codex](https://developers.openai.com/codex/mcp/) consulte [codex.toml](../examples/codex.toml). O diretório de trabalho do cliente pode ser outro. Nenhuma configuração pessoal foi instalada.

O padrão `["mcp"]` publica dez consultas. Para habilitar escrita em um cliente de confiança, configure por exemplo `["mcp","--agent","claude-max-1"]`. Use identificadores diferentes por conta. A identidade persistida será mcp-claude-max-1. A operação precisa ter sido criada pela mesma identidade. Operações já inferidas podem ser assumidas localmente pela CLI com o proprietário desejado. A fronteira protege chamadas do cliente em execução, sem autenticar o usuário do Windows.

| Grupo | Ferramentas com prefixo conductor_ |
|---|---|
| Leitura | status, projects, agents, operations, worktrees, resources, queue, conflicts, artifacts, resume_context |
| Fila própria | reserve, heartbeat, release |
| Operações próprias | checkpoint, report_progress, report_result |

Passe os argumentos como strings. limit padrão 10, máximo 100. budget em bytes do JSON textual padrão 6000, máximo 32000. Respostas grandes retornam erro orientando a reduzir a consulta. Extraia o JSON do primeiro bloco content de tipo text. resource é obrigatório para reserve. ttl máximo MCP de 3600. heartbeat e release recebem id como string. Para relatos, use id, project absoluto, state, milestone e next. As demais chaves estão em tools/list. O mesmo ID pode ter várias sessões do proprietário.

```json
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"conductor_queue","arguments":{"limit":"5"}}}
```

## RAIN-MCP e privacidade

Mantenha rain-mcp cadastrado em paralelo. Use suas ferramentas de busca de contexto para localizar documentos do RAIN e as do Conductor para coordenar operação, checkpoint e benchmark. O comando diagnose consulta configurações de usuário e projeto de Codex e Gemini e arquivos .mcp.json de projeto, além de settings.json da configuração Claude selecionada. Aceita CLAUDE_CONFIG_DIR e diretórios adicionais via profile. O leitor TOML reconhece tabelas simples e comando de uma linha. O diagnóstico só observa nomes, executáveis e indicação de URL. Nomes iguais em clientes distintos são sinalizados como repetidos. Nenhuma conexão ou resposta é inferida.

Para telemetria futura, [status line do Claude](https://code.claude.com/docs/en/statusline), [hooks](https://code.claude.com/docs/en/hooks), [Codex App Server](https://developers.openai.com/codex/app-server/) e [OpenTelemetry do Gemini](https://geminicli.com/docs/cli/telemetry/) oferecem pontos de integração. Esta versão aceita dados explicitamente reportados. Não coleta franquias automaticamente. O adaptador de instruções fica em [examples](../examples/CLAUDE-GEMINI.md).

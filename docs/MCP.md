# Clinical MCP

The clinical-mcp server uses newline-delimited UTF-8 JSON-RPC over STDIO, up to 1 MiB per message. Standard output is reserved for protocol responses. It implements ping, server/discover, tools/list, tools/call and legacy initialize. Negotiation covers 2025-11-25 and the 2026-07-28 metadata form. No MCP network transport, subscriptions or conformance certification is implied.

## Setup

Merge only the server entry from [JSON](../examples/claude-gemini.json) for Claude Code or Gemini CLI, or [TOML](../examples/codex.toml) for Codex. Use an absolute executable path. The JSON clients use mcpServers in the selected project settings. Preserve other entries. Do not start untrusted servers. An independent project search server can supply context while Clinical coordinates operations.

| Launch | Capability |
|---|---|
| clinical mcp | Read-only |
| clinical mcp --agent studio-1 | Read plus writes owned by mcp-studio-1 |
| clinical mcp --legacy | Advertise the previous conductor_ names |
| clinical mcp --agent studio-1 --legacy | Legacy names and the same owner scope |

Use a separate identifier per client. The launcher sets identity. It is not user authentication. The clinical_ and conductor_ prefixes both work on calls. Old clients can keep their previous server and executable path until migration. For an upgraded client change the absolute path to clinical.exe.

Read tools use the clinical_ prefix followed by status, projects, agents, operations, worktrees, resources, queue, conflicts, artifacts or resume_context. Write tools add reserve, heartbeat, release, checkpoint, report_progress and report_result. Use numeric strings for limit, budget, priority, PID and TTL. Defaults are 10 results and 6,000 response bytes, with ceilings of 100 and 32,000. Oversized responses return an error. There is no generic command tool.

```json
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"clinical_queue","arguments":{"limit":"5"}}}
```

Report an indexed absolute project, operation id and state. Optional fields include objective, milestone, pending, next, blockers, tests, docs, decisions, delivery, dependencies, approval, evidence, session, model, effort and pid. Include facts only. An absent field has no implied value. Use the [skill](../skills/clinical-operation/SKILL.md).

Inventory is passive. It checks selected Codex and Gemini configurations, project .mcp.json files and the selected Claude settings directory, including CLAUDE_CONFIG_DIR and additional profiles. Simple TOML tables and one-line commands are supported. Duplicate names can occur across clients. Configured and found do not prove connectivity.

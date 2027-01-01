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

## Session tools in 0.3

| Capability | Names with the clinical_ prefix | Result |
|---|---|---|
| Read | list_agents, get_agent, get_session | A session page, one provider registration with sessions, or a zero-or-one session array |
| Register | register_agent, start_session | Bind provider to launch identity or start a session in one call |
| Update | update_activity, link_operation, report_usage | Record state or metadata, associate indexed work, replace optional cumulative usage |
| Liveness | heartbeat | Supply either session or the existing lease id. Never both |
| Exit | complete_session, report_failure, disconnect | Two terminal outcomes and a reconnectable disconnect |

The earlier `clinical_agents` tool still lists observed processes. `clinical_resources`, `clinical_conflicts` and `clinical_resume_context` provide the resource, conflict and handoff reads. No duplicate aliases are needed. Write access exposes 43 tools including 28 reads. For session lists and provider lookups send `offset` and `limit` as decimal strings. Add `detail:"1"` for events and field timestamps. `get_session` uses the detailed view. An oversize response returns a tool error. Verify a write by session or operation ID before retrying with an increased budget.

Each session mutation accepts up to 8 KiB of JSON with unique string fields up to 1,024 characters each. Unknown fields and a conflicting owner are rejected. Tool schemas describe the accepted fields. Use the same event ID when retrying an update. See [agent integration](AGENT-INTEGRATION.md), [lifecycle rules](AGENT-REGISTRY.md) and [voluntary totals](TELEMETRY.md).

## Usage v1 in 0.4

Read-only tools share the `clinical_usage_` prefix. The suffixes are `summary`, `today`, `history`, `projects`, `operations`, `agents`, `models`, `session`, `breakdown`, `compare`, `sources`, `coverage`, `budget`, `reconcile` and `export`. Supply filter values as strings. `budget` as a tool reads the reminder policy. The argument `budget` limits response bytes. Export returns a bounded metadata page. No tool writes an arbitrary file or discovers a provider directory.

```json
{"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"clinical_usage_summary","arguments":{"operation":"ATLAS-021","period":"month","limit":"1","budget":"2200"}}}
```

`clinical_usage_ingest` requires opt-in and an owned, registered session. The launcher determines the agent and registered provider. Project and operation come from dated links. Supply a stable event or request ID, timestamp, session, semantics and counters as strings. See the [accounting contract](USAGE-ACCOUNTING.md). Do not submit the same activity via another channel without a shared request identity. The existing `clinical_report_usage` contract remains a separate cumulative snapshot.

Use the optional `metric` argument to [select a counter](USAGE.md#select-a-token-type). Results retain the original normalized total alongside `metricTokens`.

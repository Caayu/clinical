# Clinical CLI

Run from the product folder in PowerShell. Output uses UTF-8. Use `.\clinical.exe --help` for the command list. The shell examples use an indexed sample directory.

| Command after clinical | Behavior |
|---|---|
| status, serve, stop | Inspect the database, launch the local dashboard, request shutdown on the selected port |
| migrate | Import a verified legacy snapshot without replacing an existing destination |
| roots, root "D:\Studio" | List or add a local absolute root |
| scan, refresh "D:\Studio\Atlas" | Scan all roots or refresh one indexed project |
| projects, documents, operations | Inspect inventory, reread document headings or list work |
| reconcile | Check folder availability without deleting history |
| reconcile "D:\Studio\Atlas" archive | Hide an absent reference. Use restore to bring it back |
| agents, sample | List identified processes or take two OS readings |
| artifacts "result" "Report" | Filter by path substring and optional kind, up to 100 items |
| profile Studio "D:\Profiles\Studio" | Add a Claude configuration directory for passive diagnostics |
| diagnose, mcp | Refresh passive endpoint inventory or serve read-only STDIO |
| config quiet 1 | Pause automatic sampling and indexing. Set 0 to resume |
| config interval 5, config samples 720 | Set sampling interval (2–60 seconds) or history length (30–17,280) |
| config external block | Wait on recently observed Godot or Blender interference. Default warn |
| config exclude temp,caches | Set lowercase directory exclusions. Rescan to update inventory |
| backup, export, import "D:\Data\reports.json" | Make a full backup, export operation reports or validate a report file |
| cleanup --confirm | Keep 50 events per operation. Drop samples older than 24 hours and closed leases older than seven days |

## Operations

```powershell
.\clinical.exe checkpoint APP-021 "D:\Studio\Atlas" running "Build ready" "Inspect images" "Tests passed" "Review" Codex
.\clinical.exe report .\examples\operation.json Codex
.\clinical.exe resume APP-021 compact
```

Resume accepts compact, normal, detailed, json or markdown. Reports use absolute indexed paths. Each checkpoint is a snapshot. Export is a report transfer format, not a full backup. Import accepts a local JSON file up to 512 KiB with a compatible format and new operation IDs.

## Cooperative scheduling

```powershell
.\clinical.exe run --exclusive benchmark -- cmd.exe /d /c ver
.\clinical.exe reserve gpu 300 5 exclusive
.\clinical.exe queue
.\clinical.exe heartbeat 42
.\clinical.exe release 42
```

Replace 42 with your returned ID. Wait for active and renew before half the TTL, including while queued. Use cancel to withdraw. Manual TTL is 2–86,400 seconds, priority 0–9 and mode shared or exclusive. The CLI uses one operator identity. The panel releases only its own requests. The run wrapper handles heartbeats and returns the child exit code. Never duplicate its reservation. Only cooperating clients on one database share exclusivity.

## Agent and catalog commands

| Command after clinical | Use |
|---|---|
| sessions [session-id] | Return up to 100 sessions and recent signals |
| session start_session .\examples\session.json | Bind a provider and start a session in the local CLI scope |
| session update_activity update.json | Apply an allowed [session action](MCP.md) with a JSON file |
| hook codex studio-1 | Accept one [optional hook](AGENT-INTEGRATION.md) on standard input |
| conflicts | Return up to 100 evidence-based risks and current conflicts |
| config timeout 120 | Infer a lost connection after 120 seconds |
| config usage 0 | Disable voluntary usage capture |
| config processGpu 1 | Enable per-process Windows GPU readings |
| capabilities | Report Windows SQLite compile options and registered modules relevant to FTS |
| index-search | Finish pending path batches and build sort indexes |

Use `session heartbeat`, `session disconnect`, `session report_failure` or `session complete_session` with a file such as `{"session":"studio-check-7"}`. Session commands reject invalid input with exit code 2. The existing `heartbeat 42` remains a lease renewal. The CLI scope supports a single provider binding. Use separate MCP identities to register different providers in one home.

## Usage commands

See [Usage](USAGE.md) for queries, [historical import](USAGE-HISTORY.md) for preview and watch mode, [pricing](USAGE-PRICING.md) for local policies and [privacy](USAGE-PRIVACY.md) for retention and deletion. Start with `clinical usage config` and `clinical usage today`.

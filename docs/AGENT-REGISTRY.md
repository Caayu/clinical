# Agent registry

A launcher identifies a cooperating client. A session identifies one run of that client. An operation can span many sessions. An observed process can exist without any session. Check **Agents → Registry** for declarations and **Observed** for executable groups.

## Identity and evidence

- `clinical mcp --agent studio-1` owns `mcp-studio-1`. The CLI uses `cli`. A stable launch name binds to a provider and client. Use separate names for independent profiles. Reusing an identity shares its write scope.
- IDs are unique within the database. Use a new session ID per process lifetime. ASCII letters, digits, hyphens, periods and underscores are accepted up to 100 bytes. Allow room for the four-byte MCP prefix.
- The client declares its project, process ID, model, effort, milestone, output, task and next step. Clinical records field timestamps in `declaredAt`. An indexed branch comes from the latest project scan at `branchAt`. Model, provider and task claims have no independent attestation.
- The server reads creation ticks when a PID is provided at start. A current match requires both pieces of [process evidence](PROCESS-ATTRIBUTION.md). Never substitute a PID from an earlier run. The same process can host multiple declared sessions.
- Times are local host Unix seconds. Registration, start, heartbeat, activity and optional usage have separate clocks. Creation ticks are decimal Windows FILETIME strings to avoid JavaScript precision loss.

## Lifecycle

A first `start_session` can register the provider. Default state is active. Accepted open states are starting, active, running, waiting, blocked, reviewing, idle and unknown. Use `update_activity` for changes. A heartbeat refreshes presence without claiming new work. Usage reports have the same liveness behavior. No CPU threshold controls session state.

A timeout infers disconnected while preserving the last declaration. The default is 120 seconds. Set `clinical config timeout 300` to extend it. The range is 5 to 86,400 seconds. A subsequent heartbeat restores the prior open state and records the elapsed timeout. Explicit disconnect requires another start. Completion and failure are terminal. Repeating the same terminal action is safe. A crash, suspend or computer restart never automatically completes or fails an operation.

## Persistence and limits

An immediate SQLite transaction checks the owner, session, workspace and operation before recording a change. A workspace must exist in the index. Use the same normalized absolute worktree path as the operation. Another client cannot take over the ID. Use an event ID for retryable transitions. Deduplication uses the session and event pair within retained history. Repeated starts without an event reuse the existing row. Untagged heartbeats do not create an event every interval.

The watcher retains the latest 250 signals per session during maintenance. Detail reads include up to 32 newest events. Session summaries remain until explicit database retirement. The UI pages 64 entries by latest heartbeat and filters the current page. Live updates can reorder pages. For exact lookups use `clinical sessions session-id` or `clinical_get_session`.

See [integration](AGENT-INTEGRATION.md), [MCP](MCP.md) and [conflicts](CONFLICTS.md).

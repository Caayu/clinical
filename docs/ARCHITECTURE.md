# Architecture

One native Blood executable exposes CLI, HTTP and STDIO interfaces over the same functions and a per-user SQLite database. The dashboard starts a monitor and an index watcher. Both check the parent process ID and creation time. A per-database file handle prevents duplicate Clinical servers, even on separate ports. SQLite mediates the intentionally concurrent, short transactions of cooperating CLI and MCP clients. The review launcher uses its own database and collectors.

| Files | Responsibility |
|---|---|
| history, adapters, accounting, ledger, analytics, controls, usage | [Usage capture, projection, attribution and diagnostics](USAGE-ARCHITECTURE.md) |
| main, storage, maintenance | Dispatch, schema migrations, settings, scoped reports, backup and retention |
| projects, git, operations | Iterative discovery, read-only Git, observations, reports and handoffs |
| explorer | Bounded artifact windows, folder availability and pool occupancy |
| scheduler | Atomic admission, priority, liveness, heartbeat, cancellation, execution and result |
| telemetry, worker | Process classification, samples and incremental updates |
| server, artifacts | Loopback HTTP, origin checks, scoped preview and explicit folder access |
| integrations, mcp | Passive inventory and scoped STDIO tools |
| native/platform.c, io.h, metrics.h | WinSQLite, snapshot import, Win32, Winsock, directory notifications and PDH |
| ui/src | React, TypeScript, Tailwind, view controller, theme tokens, SVG traces and thumbnail windows |

## Data flow

The C service owns one connection and a transient output buffer per process. Copy each result before calling it again. Never share that service between concurrent tasks. Blood owns SQL and domain decisions. The versioned schema uses user_version 1 through 3, WAL, synchronous NORMAL and a ten-second busy timeout. Additive tables hold availability and optional sizes without changing the original artifact columns. A trigger discards obsolete sizes. Legacy rows retain unknown sizes until refreshed. The CLI can prebuild the kind and project sort indexes. Catalog queries select bounded row ID windows before joining metadata.

Roots and immediate children are candidates. Nested manifests inform classification. Shared Git objects, reparse points and generated directories stay outside inventory totals. Git status uses porcelain v2. The primary worktree holds references. No fetch occurs. ReadDirectoryChangesW coalesces notifications and reindexes affected projects with minimum delays of 6, 35 or 90 seconds. Periodic availability checks distinguish absent and archived references without deleting history. The watcher retains up to 250 events per operation and 1,500 recent leases, preserving open requests.

The monitor uses GetSystemTimes, Toolhelp, working sets, cumulative process I/O, GetTickCount64 uptime and PDH. CPU units are tenths of total percentage. GPU reports the busiest engine and adapter memory totals. Disk rate is a separate system counter. Process I/O also includes non-disk operations. Missing measurements stay unavailable. A visible page polls live data at the configured interval, inventories approximately every 30 seconds and longer histories on demand.

## Scheduling

Admission and promotion use BEGIN IMMEDIATE. Higher priority wins and increasing IDs break ties. Exclusive benchmarks serialize cooperative jobs. A wrapper starts its child after admission, checks exit every 100 ms and renews every five seconds. The monitor and queue queries reconcile stale requests. An orphaned direct child retains protection through the remaining TTL. Quiet mode suspends collection and indexing. Other applications can interfere.

## Compatibility

See [installation](INSTALLATION.md) for review and rollback. Legacy report fields, state keys, file markers, HTTP authorization headers and MCP tool aliases remain valid. English identifiers are used for new classifications. Personal records are preserved. An old report may itself be in another language.

## Agent and search paths

Blood implements the registry and allowed fields in registry.blood, opt-in STDIO lifecycle mapping in hooks.blood, evidence queries in conflicts.blood and exact path predicates in search.blood. A registry view derives heartbeat expiry at query time. Process identity is a PID plus a decimal creation timestamp. UI components separate observed processes, registry entries and operations. The browser requests a bounded activity page alongside live readings.

The synchronous service retains ownership of mutations. A pair of native readers can receive copied SQL and byte buffers for expensive catalog reads. Each opens a private read-only SQLite connection, checks the progress deadline and returns one bounded result. No Blood pointers or writer connection cross threads. The loop owns response framing and socket closure. Ordinary first pages stay on the indexed primary path. Bulk index batches belong to the watcher or explicit CLI. See [search](SEARCH.md), [attribution](PROCESS-ATTRIBUTION.md) and [session lifecycle](AGENT-REGISTRY.md).

# Usage v1 architecture

The release keeps the existing application database. An additive migration installs the usage tables in one transaction. Existing session summaries remain valid. They cannot be converted into historical request records without evidence.

1. **Capture**. Blood `history.blood` reads bounded records and manages durable cursors. `adapters.blood` converts known envelopes to the same contract as CLI and scoped MCP input. No local proxy or second language runtime is required.
2. **Evidence**. `accounting.blood` validates fields, derives a scoped identity, resolves dated session links and records approved metadata in `usage_raw`. It never writes a conversation envelope. Dimensions are interned in `usage_dims`. A single immediate write transaction serializes ingestion, classification, projection and cursor advancement.
3. **Projection**. `ledger.blood` indexes cumulative streams by sequence. Inserting a late report invalidates the affected stream suffix. A replacement fact marks old and new UTC hour buckets dirty. `usage_fold` rebuilds affected dimension-hours and local days. `usage_edits` records corrections without rewriting original attribution. `usage_notes` counts rejected or repeated reports.
4. **Reads**. `analytics.blood` filters dimensions before joining. Whole local days use `usage_days`, hour windows use `usage_hour` and finer boundaries use facts. Event paging, anomalies and request percentiles require facts. Existing read workers keep dashboard POST queries isolated from collector writes. `native/clock.h` bridges Windows wall-clock conversions for SQLite. No provider logic lives in C.
5. **Control**. `controls.blood` handles assignments, families, prices, policies and CSV quoting. `usage.blood` implements CLI controls. The browser renders structured output, saved filters and local alerts. In demo mode the data is generated in memory and network calls are disabled.

## Historical links

Explicit event metadata takes precedence. Otherwise the latest session link at or before the event supplies its operation and project. An exact known worktree path can identify a project. No latest-session join rewrites old events. Parent IDs are lineage dimensions, never extra rows. Unknown projects remain unassigned. A project can participate in many sessions and operations over time, with one accounting owner per event.

To correct an event, inspect its ID in Events. Run `clinical usage assign edit.json` with `{"id":"42","project":"Atlas","family":"Studio","operation":"ATLAS-021","note":"Verified build manifest"}`. Supply the full assignment, since omitted optional links clear their values. Inspect `usage edits`. To group a project across history, use `usage group family.json` with `{"project":"Atlas","family":"Studio"}`. This reprojects existing matches and can take a write lock. Keep a backup. Moving a folder alone never changes existing evidence.

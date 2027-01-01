# Usage privacy

Capture is off by default in a new home. Preview is an explicit, local read. Provider files may mix conversation content with metadata. The scanner handles bounded objects in memory and reads selected JSON fields only. It never sends an envelope to a model, stores message bodies, logs a malformed line or writes to the original. Preview can use substantial memory and prints private paths. Do not redirect it to a shared folder.

Persistent fields include timestamps, IDs, profile aliases, project paths, branch names, model, counters, prices, audit notes, file cursors and source diagnostics. Treat those as sensitive. No browser cookies, OAuth files, API keys, intercepted traffic, prompts, replies, reasoning text, tool arguments or attachments are required. Use trusted exports. A sender can put sensitive text in an approved label. Never pass arbitrary transcripts through the generic adapter. Profile configuration should point only at a compatible directory.

- The loopback UI allows approved reads, reassignment and policy updates. Importing paths and deleting the ledger are local CLI operations. MCP read mode exposes bounded metadata. Only grant it to clients allowed to see your project structure. An integrated client might transmit its own context.
- Saved views and gallery votes use browser storage. Downloaded CSV and JSON remain private. CSV escapes quotes and guards spreadsheet formula prefixes. JSON preserves original strings.
- Use `clinical config usage 0` and stop the watchers before maintenance. `clinical backup` produces a consistent local snapshot of the entire database. Protect it like the original. Test restore in an empty, isolated home with no competing writer.
- `clinical usage retain 365 --confirm` deletes old evidence and edits, preserving whole cumulative streams with recent activity. File cursors persist. `clinical usage purge --confirm` removes usage evidence, cursors, links, policy and session snapshots. Neither command deletes provider files, previous backups, rate catalog entries, browser state or downloaded exports. They do not guarantee secure disk erasure. Reimport after purge can restore the source history.

There is no external analytics service or cloud synchronization. Use a private Windows account and a protected disk. SQLite storage is not encrypted by the application.

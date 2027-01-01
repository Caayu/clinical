# Usage validation

Use a Windows x64 checkout, Blood 0.0.29, Node 24, local Chrome, Playwright and unused ports. All mutation and fault tests use disposable synthetic data. Do not run the test commands with the working directory of a running installation.

```powershell
.\scripts\build.ps1
$env:CLINICAL_PORT = '47654'
.\scripts\test.ps1 -Http
node tests/usage.mjs
node tests/usage-contracts.mjs
node tests/usage-follow.mjs
node scripts/demo.mjs
node scripts/usage-review.mjs --video
node tests/usage-browser.mjs
node scripts/english.mjs
node scripts/count.mjs
```

The video option needs the Playwright recording dependency. For a complete distribution generate the existing review assets first, then run `scripts/package.ps1`. Extract the candidate and pass the extracted Clinical folder to `tests/portable.mjs`, `tests/gallery.mjs` and `tests/usage-browser.mjs`. The [performance suite](USAGE-PERFORMANCE.md) is separate.

| Evidence | What was checked locally |
|---|---|
| `tests/usage.mjs` | 5,200 for both exclusive and inclusive examples. Replays and out-of-order 1,000 / 1,500 / 2,400 / 2,400 reconcile to 2,400. Unknown baseline, new epoch, same-stream regression, high-water recovery, filtered predecessor, conflicting copies and a 15-digit counter |
| `tests/usage-follow.mjs` | Missing-index upgrade, out-of-order batches across cursor commits, metric selection, reported zeros, missing counters and opt-in follow behavior |
| Import and assignments | Claude, Codex and Gemini fixtures, repeated import, file rotation, truncation, incomplete tail, malformed records, secret markers, profile isolation, genuine retry, subagent, unknown model, missing timestamp, reassignment, six competing ingestions, rebuild and disjoint project totals |
| Local calendar | America/Sao_Paulo fixtures on opposite sides of local midnight. Other timezone rules remain a separate validation task |
| `tests/usage-contracts.mjs` | Export shapes, scoped and read-only STDIO, all 16 usage tools, legacy snapshots, effective price changes, policy, assignment, interruption during 1,800 events, restart, explicit purge, integrity check and simulated write rejection |
| Existing suite | Blood tests, migration, CLI, HTTP, origin and write protections, queue races, abandonment, MCP compatibility, registry, recovery, session views and both themes |
| Browser | Nine views in Day Shift and Night Shift at 1366×768, 1920×1080, 2560×1440, 3440×1440, narrow width and CSS 200% zoom. Additional interaction, loading, empty, failure, filtering, partial coverage, source instructions, budget and reconciliation scenes. Review starts with 131 pending decisions |
| Local client evidence | Read-only metadata previews of supported installed formats. No private history was imported or committed. No authenticated billing comparison. See the [matrix](USAGE-ADAPTERS.md) |

The rejection test uses an SQLite trigger that aborts a write. It does not physically fill a disk. The scale test uses direct synthetic SQL. Browser review is an engineering check. Only the owner can grant artistic approval. Unverified scenarios include arbitrary source versions, full machine power loss, DST transitions across multiple zones, uncontrolled account overlap, long-running usage ingestion, physical storage exhaustion and reconciliation against invoices.

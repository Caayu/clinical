# Engineering decisions

1. Retain the official Blood 0.0.29 baseline. Test newer releases separately before changing the build.
2. Use system SQLite through a small ABI boundary for cooperating Windows writers. See the [upstream ledger](UPSTREAM-CONTRIBUTIONS.md).
3. Separate HTTP, monitoring and indexing to bound the impact of native I/O. Keep the Win service local to each process.
4. Use bounded loopback HTTP polling and STDIO. Pause hidden-page polling and lower activity in quiet mode.
5. Keep process observations distinct from self-reported session state. Require explicit evidence for approvals and billing.
6. Gate MCP writes behind a launch-time identity. Never expose general program execution.
7. Use an isolated, verified snapshot for review. Final cutover is an explicit operator decision.
8. Use American English, Day Shift by default and an offline synthetic workspace for all publication assets.

## 0.3 implementation decisions

- Keep schema version 3 compatible with prior consumers. Detect additive capabilities independently. Retain the original artifact columns and use normal tables to mark dirty paths.
- Require an explicit owner and exact workspace association for session writes. Preserve a reported state when a timeout makes connectivity uncertain. Distinguish process creation time from observation time.
- Use FTS5 trigram candidates with a final literal check. A short term keeps its original meaning. Bound expensive reads with private connections and retain the indexed fast path for ordinary recent pages.
- Keep hardware counters behind the Windows adapter. PDH can observe PID-scoped engine usage without a vendor SDK. Direct process readings cannot establish operation ownership or billing.
- Keep review builds, scheduler authority, synthetic gallery and long-running tests separate. The portable package includes no copied database.

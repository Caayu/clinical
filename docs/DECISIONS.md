# Engineering decisions

1. Retain the official Blood 0.0.29 baseline. Test newer releases separately before changing the build.
2. Use system SQLite through a small ABI boundary for cooperating Windows writers. See the [upstream ledger](UPSTREAM-CONTRIBUTIONS.md).
3. Separate HTTP, monitoring and indexing to bound the impact of native I/O. Keep the Win service local to each process.
4. Use bounded loopback HTTP polling and STDIO. Pause hidden-page polling and lower activity in quiet mode.
5. Keep process observations distinct from self-reported session state. Require explicit evidence for approvals and billing.
6. Gate MCP writes behind a launch-time identity. Never expose general program execution.
7. Use an isolated, verified snapshot for review. Final cutover is an explicit operator decision.
8. Use American English, Day Shift by default and an offline synthetic workspace for all publication assets.

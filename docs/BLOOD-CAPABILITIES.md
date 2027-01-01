# Blood on Windows

The supported toolchain is Blood 0.0.29 (#1d5852f2, store #0a10e4f8) with Visual Studio Clang and a Windows x64 SDK. The original standalone proof in project history passed a Unicode argument through JSON, captured 29 bytes from Git, returned success from an in-memory SQLite JSON query and passed one Blood test. The Windows library reported SQLite 3.53.4.

We also tested [0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) (#29ac5249) from the official Windows x64 archive, SHA-256 cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec. Its explicit executable path in an ignored directory passed check, release build and the isolated CLI, SQLite and STDIO suite. No replacement of the installed compiler or global PATH change was needed.

| Area | Evidence and use |
|---|---|
| Tooling | blood pkg search, add, lock and fetch use package.blood. Namespaces span files. Inspect the standard library with blood map --sig, blood show and blood guide. A directly installed compiler may be absent from toolchain list. |
| Ownership | Borrows, explicit moves, linear values, arenas and defer. Effects use needs and provide. Clinical uses typed failure paths and explicit cleanup. |
| Concurrency | std.tasks offers scoped tasks, cancellation and pools. Clinical uses spawn_io and IoChild for isolation. Windows Process.run requires executable programs. Invoke a shell explicitly for command files. |
| Files and processes | Host supplies files, time, processes, networking and STDIO. Fs.lstat exposes file identity. The [watch package](https://github.com/anomalyco/blood/tree/v0.0.30/pkg/watch) documents Windows notifications. Clinical connects native Windows APIs through explicit extern service signatures. |
| Serialization and transport | Derive, Cursor and Value support JSON. Official HTTP, SSE, WebSocket and MCP packages exist. This build uses a narrow loopback API and scoped JSON-RPC over STDIO. |
| Database | sql.sqlite and bsqlite are available. The [Windows locking restrictions](https://github.com/anomalyco/blood/tree/v0.0.30/pkg/bsqlite) remain relevant for multi-process writers. WinSQLite exposes native transactions and online backup. |
| Native delivery | Allowlisted C symbols, Link.c_sources and system libraries build a Windows EXE. WASI and wasm32-unknown-unknown are documented single-thread targets outside this deployment. Test, bench, profile, PGO and sanitizers appear in tooling. Only explicitly recorded tests were run. |

See [Windows bootstrap](https://github.com/anomalyco/blood/blob/v0.0.30/docs/windows-bootstrap.md), [C host](https://github.com/anomalyco/blood/tree/v0.0.30/examples/c-host) and the [upstream ledger](UPSTREAM-CONTRIBUTIONS.md).

## 0.3 validation on January 1, 2027

The release compiler remains Blood 0.0.29 (#1d5852f2, store #0a10e4f8). We independently ran [0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) (#29ac5249, same store) with explicit toolchain paths. The Windows x64 archive had SHA-256 `cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec`. No global toolchain changes were needed.

Alternating check and release builds ran in the order 29, 30, 30, 29. Check times in milliseconds were 906, 1,904, 757 and 1,570. Build times were 3,961, 3,988, 2,652 and 4,182. Both resulting executables were 717,312 bytes and both passed STDIO negotiation, schemas and lifecycle calls through the independent SDK client. These short runs include cache effects and do not establish a compiler speed advantage.

A standalone bsqlite reader required separate package locks for the two toolchains. The dependency hashes matched, while the release refs differed. The [upstream ledger](UPSTREAM-CONTRIBUTIONS.md) records the clean-close WAL reproduction. The retained C boundary owns native handles, PDH, process timestamps, socket readiness, private SQLite read connections and the transient output buffer. Blood constructs the SQL, selects the execution path, checks identity and owns response policies. No general C or C++ replacement was necessary.

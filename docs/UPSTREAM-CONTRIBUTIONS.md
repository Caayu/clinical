# Blood Community Contributions

Clinical validates official Blood releases against a Windows desktop workload. We follow [Blood's contribution rules](https://github.com/anomalyco/blood/blob/dev/CONTRIBUTING.md). Outside pull requests are currently closed. Reports require a minimal reproduction and version details. Only add comments for distinct evidence. The maintainers exclude patches and implementation prescriptions from reports.

## Ledger

All entries below were reviewed on January 1, 2027. The upstream repository for each entry is [anomalyco/blood](https://github.com/anomalyco/blood). Discovery dates refer to local evaluation. A dash means no confirmed upstream fix, submission or pending review by this project.

| Discovery date | Component and versions | Problem and status | Reproduction and cause | Clinical mitigation and migration | Issue | PR / review / fix release |
|---|---|---|---|---|---|---|
| 2027-01-01 | bsqlite 0.0.29 and 0.0.30 on Windows | Shared WAL across processes · REPRODUCED and REPORTED | A clean read-only close leaves a sidecar that blocks the next reader. See the evidence below. | Keep WinSQLite for cooperating CLI, server and collectors. Test simultaneous read and write after a supported release. | [Evidence on #1423](https://github.com/anomalyco/blood/issues/1423#issuecomment-8288575391) | — |
| 2027-01-01 | Windows bootstrap and C linkage, 0.0.29–30 | Windows distribution reproducibility · INVESTIGATING | Local EXE and ABI tests. Version-specific tooling and SDK requirements. No compiler defect established. | Pin the validated compiler. Re-run isolated compatibility tests before adopting a new release. | — | — |
| 2027-01-01 | Win32, PDH, process counters and Winsock | Native coverage · DISCOVERED | Clinical needs process identity, Windows counters and strict loopback control. FFI use alone is no evidence of a bug. | Retain narrow native services. Evaluate a portable example if maintainers request one. | — | — |
| 2027-01-01 | HTTP and MCP packages | Protocol and deployment tradeoffs · DISCOVERED | [HTTP](https://github.com/anomalyco/blood/tree/v0.0.30/pkg/http) and [MCP](https://github.com/anomalyco/blood/tree/v0.0.30/pkg/mcp) exist. Custom framing and authorization are local choices. | Compare supported negotiation and scoped tools before any replacement. | — | — |

The [0.0.30 bsqlite documentation](https://github.com/anomalyco/blood/tree/v0.0.30/pkg/bsqlite) still describes the Windows lock behavior. [#12993](https://github.com/anomalyco/blood/issues/12993) concerns sidecar test assumptions, a different question. The existing issue is open. No new issue, PR, patch, accepted change, fixed release or package publication resulted from this run.

## CLINICAL-003 evidence

On January 1, 2027 we checked the [current policy](https://github.com/anomalyco/blood/blob/dev/CONTRIBUTING.md), open and closed reports, related pull requests and the [development documentation](https://github.com/anomalyco/blood/blob/305c458042301c882658028a02d3cb7056afbd0c/pkg/bsqlite/README.md). Windows support still documents refusing reads when a shared-memory sidecar is present.

In an isolated directory outside Clinical, two separately locked builds used bsqlite 0.1.0 with identical package hashes for official Blood 0.0.29 and 0.0.30. The manifest also needs the Random capability. Node 24.12.0 supplied stock SQLite 3.50.4 on Windows 11 x64. Each compiler reproduced an idle live database refusal even after a truncate checkpoint. A separate three-run experiment found a new boundary case.

1. Create a fresh WAL database and close the writer. The Blood read succeeds.
2. Read with a stock read-only connection and close it normally. Both Blood builds return Error.Busy in all three runs. A zero-byte WAL and 32 KiB SHM file remain. No process holds a connection.
3. Read the same row with a stock read-write connection, without executing any mutation. Close it. Both sidecars are absent and both Blood builds can read again.

We [posted the reproduction](https://github.com/anomalyco/blood/issues/1423#issuecomment-8288575391) under the existing report. This result narrows the limitation beyond crashes and active writers. The effect agrees with the documented Windows guard. No compiler defect was established. Retain WinSQLite until an official version supports the lifecycle, then repeat this matrix, concurrent readers, transaction admission and recovery before changing storage.

## Independent follow-up

A narrow Windows package could expose process creation ticks, English counter collection, lifetime-checked observations and clear memory ownership through a Blood service. Keep it independent of Clinical sessions and HTTP. First test denied processes, absent counters, multiple GPUs, very long paths and ABI errors on a second machine. No package has been proposed for publication or uploaded. Owner review is required for publication.

## Tracking

Use DISCOVERED, INVESTIGATING, REPRODUCED, REPORTED, FIX_IN_PROGRESS, PR_OPEN, CHANGES_REQUESTED, MERGED, RELEASED, ADOPTED or CLOSED. Record new versions, evidence, exact issue and PR URLs, reviewer decisions and the first verified fixed version before changing Clinical. A reusable Windows telemetry adapter or process lease example requires owner review before independent publication.

## CLINICAL-004 · 2027-01-01

**INVESTIGATING** · Blood 0.0.29 on Windows x64. The official [contribution policy](https://github.com/anomalyco/blood/blob/dev/CONTRIBUTING.md) still directs external contributors to issues. No issue, comment, patch, fork or PR was submitted. No new evidence changes [the WAL investigation](https://github.com/anomalyco/blood/issues/1423#issuecomment-8288575391). Upstream release and adoption are pending evidence.

Blood file descriptors, read_at, stat_fd, file identity, byte buffers and UTF-8 framing supported bounded scans. SQLite integer deltas, transactional cursors and explicit projections handled the tested workloads. No compiler or allocator defect was isolated. Windows SQLite returned null for a local-time conversion in a local probe. The Windows time bridge is a platform adaptation. Counter regression, filtered scope and repeated projections were Clinical accounting issues. Next isolate cross-zone conversion behavior on a second Windows build before attributing a defect. A standalone framed metadata reader is a possible future library, subject to owner review.

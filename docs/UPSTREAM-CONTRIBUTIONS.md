# Blood Community Contributions

Clinical validates official Blood releases against a Windows desktop workload. We follow [Blood's contribution rules](https://github.com/anomalyco/blood/blob/dev/CONTRIBUTING.md). Outside pull requests are currently closed. Reports require a minimal reproduction and version details. Only add comments for distinct evidence. The maintainers exclude patches and implementation prescriptions from reports.

## Ledger

All entries below were reviewed on January 1, 2027. The upstream repository for each entry is [anomalyco/blood](https://github.com/anomalyco/blood). Discovery dates refer to local evaluation. A dash means no confirmed upstream fix, submission or pending review by this project.

| Discovery date | Component and versions | Problem and status | Reproduction and cause | Clinical mitigation and migration | Issue | PR / review / fix release |
|---|---|---|---|---|---|---|
| 2027-01-01 | bsqlite 0.0.29 and 0.0.30 on Windows | Shared WAL across processes · INVESTIGATING | Documented exclusive main writer lock through close. No independent reduced defect reproduction. | Keep WinSQLite for cooperating CLI, server and collectors. Test simultaneous read and write after a supported release. | [Existing #1423](https://github.com/anomalyco/blood/issues/1423) | — |
| 2027-01-01 | Windows bootstrap and C linkage, 0.0.29–30 | Windows distribution reproducibility · INVESTIGATING | Local EXE and ABI tests. Version-specific tooling and SDK requirements. No compiler defect established. | Pin the validated compiler. Re-run isolated compatibility tests before adopting a new release. | — | — |
| 2027-01-01 | Win32, PDH, process counters and Winsock | Native coverage · DISCOVERED | Clinical needs process identity, Windows counters and strict loopback control. FFI use alone is no evidence of a bug. | Retain narrow native services. Evaluate a portable example if maintainers request one. | — | — |
| 2027-01-01 | HTTP and MCP packages | Protocol and deployment tradeoffs · DISCOVERED | [HTTP](https://github.com/anomalyco/blood/tree/v0.0.30/pkg/http) and [MCP](https://github.com/anomalyco/blood/tree/v0.0.30/pkg/mcp) exist. Custom framing and authorization are local choices. | Compare supported negotiation and scoped tools before any replacement. | — | — |

The [0.0.30 bsqlite documentation](https://github.com/anomalyco/blood/tree/v0.0.30/pkg/bsqlite) still describes the Windows lock behavior. [#12993](https://github.com/anomalyco/blood/issues/12993) concerns sidecar test assumptions, a different question. No new upstream issue, review, patch, acceptance or package publication was warranted.

## Tracking

Use DISCOVERED, INVESTIGATING, REPRODUCED, REPORTED, FIX_IN_PROGRESS, PR_OPEN, CHANGES_REQUESTED, MERGED, RELEASED, ADOPTED or CLOSED. Record new versions, evidence, exact issue and PR URLs, reviewer decisions and the first verified fixed version before changing Clinical. A reusable Windows telemetry adapter or process lease example requires owner review before independent publication.

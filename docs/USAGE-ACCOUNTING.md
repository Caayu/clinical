# Accounting contract v1

The unit of accounting is a completed, uniquely identified observation. Never infer usage from CPU, text length or elapsed time. A missing count stays null. A genuine zero must be reported. Times use event UTC seconds for grouping and receipt time for audit. Preserve an original offset in the timestamp or timezone field. Pass ISO 8601 timestamps with an offset or modern Unix seconds.

| Semantics | Physical total | Subsets |
|---|---|---|
| exclusive | input + read + write + output | input excludes both cache categories. All four fields are required |
| inclusive | input + output | cached input is a subset. Reasoning can be part of output |
| native | native | Only for a source whose documented total is authoritative, such as Gemini |
| total | total | Supply a known non-overlapping physical count |
| unknown | unavailable | Keep the original evidence for reconciliation |

The stored fact input includes cache. Read and write counts do not add to inclusive input. Short and long cache fills partition writes. Tool and reasoning fields never automatically add to total. For Gemini, candidate output excludes some other activity. Native totals can therefore exceed input plus candidate output. A differing native total on an independently normalized event is flagged. Preserve original provider counters for investigation. Unknown or inconsistent semantics never justify an invented total.

## Cumulative streams

Supply kind `thread` or `cumulative`, session, increasing integer sequence, optional scope and epoch. A trusted starting point uses `baseline: "zero"`. Otherwise the first observation is evidence only. A stream is scoped by provider, account or profile, session, scope and epoch. Subtract the preceding high-water observation. A decrease without an explicit new epoch enters reconciliation. Do not count a rebound twice. Late arrivals reproject the affected suffix. A new epoch needs a distinct event ID. Explicit zero after a known reset and a missing starting baseline are different cases.

A thread report can cover multiple requests. Its delta belongs to the report time and observed association. No uniform interpolation occurs across midnight or a checkpoint. A filtered Codex import can retain an unknown boundary until a complete history fills it. Archived session snapshots from `clinical_report_usage` remain separate from normalized totals.

## Identity and scope

The key is the lowercase provider, account alias or profile and either a stable request ID or a source-specific event ID. Event IDs must be unique across sessions within that source and profile. A provider request ID deduplicates across transports when the same namespace is used. Give a genuine retry its own request ID. Partial reports, missing timestamps, incompatible scopes, conflicting replays and duplicates contribute diagnostics. The first accepted final report wins. Unmatched aggregate reports and explicit ambiguous phases do not contribute physical totals.

Matching token counts or timestamps alone are insufficient evidence. Never import a parent rollup that includes already counted children as an independent request. Use a single authoritative source when different tools lack a shared identity. See [limitations](USAGE-LIMITATIONS.md).

## Statistics

Counter inputs accept up to 15 unsigned decimal digits each. SQLite uses signed 64-bit sums. Aggregate token totals cross the wire as decimal strings. Keep totals within signed 64-bit range. Monetary arithmetic and chart geometry use floating point. Use JSON and integer arithmetic for exact offline audit.

Cache read share is read divided by inclusive input. Uncached input requires knowing both applicable cache categories. Output-to-input uses inclusive input. Missing denominators stay unavailable. A cache hit cannot identify a repeated prompt. Parent and outcome totals require explicit evidence. Dimension minute counts can overlap. `usage distribution` counts distinct active request minutes and computes mean, maximum and nearest-rank P50, P90, P95 and P99 on known request totals only. A median here means nearest-rank P50. Session spans and reported request latency have different meanings.

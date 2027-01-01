# Path search and request isolation

## What changed

In the earlier catalog the time index supplied the newest items first, but `instr(lower(path), lower(term))` still had to visit almost the entire inventory for an old, rare name. An EXPLAIN QUERY PLAN inspection on the review copy showed a scan via art_time. The candidate query used the FTS5 virtual index, dirty IDs, an indexed range above the watermark and rowid lookups, then a temporary ordering tree. This plan inspection used Node SQLite 3.50.4. The HTTP measurements used WinSQLite 3.53.4.

The searchable text is the full path including the file name. There is no document-content index. The [FTS5 trigram tokenizer](https://sqlite.org/fts5.html#the_trigram_tokenizer) is case-sensitive over SQLite's lowercased path. Double quotes are escaped and the entire query becomes a literal phrase. The final substring predicate checks every candidate. Default SQLite lowercasing folds ASCII. Unicode characters outside that mapping must match exactly. No path normalization, wildcard syntax or stemming changes the contract.

Terms shorter than three Unicode characters, terms over 512 UTF-8 bytes and unsupported Windows builds use exact scanning. A recent-page fast path checks up to 512 newest rows first for common literals. It returns only when it has a full page. A missing term falls through to the complete query. FTS5 and contentless delete support require an appropriate SQLite build at least 3.43. The old four-column artifact table stays intact.

The watcher processes up to 12 short transactions per pass with a delay between batches. A batch handles up to 512 changed IDs and 1,024 new ones. The index and high-water mark commit together. Queries include dirty rows and the unprocessed tail in the same snapshot, even during a rebuild. `clinical index-search` completes pending batches and adds type and project sort indexes. Run it deliberately before benchmarking. If the module is absent, the command reports unavailability.

## Request model

The catalog accepts term, project, op, kind, extension without the dot, since and until in Unix seconds, minBytes, order, offset, cursor and limit as strings. Operation scope is the indexed project. Unknown sizes do not satisfy a minimum. Default order is newest first. Other sort keys are old, size, kind and project. A page holds at most 96 rows. For default order pass the last row's `changed:rowid` cursor with zero offset. Offset paging remains available. A page sequence is not a long-lived snapshot.

Blood builds predicates from constants and parameters. Two bounded Windows readers each own a read-only connection and copy of the query. The [SQLite progress callback](https://www.sqlite.org/c3ref/progress_handler.html) checks disconnect and an eight-second deadline every 20,000 VM steps. Responses are capped at 4 MiB on the reader path. A third expensive read receives a busy error. The unfiltered newest pages with offset at most 96 stay on the primary time index. Other handlers remain synchronous. A blocked local socket, a synchronous preview or a busy writer can still add latency.

## Reproduction and distribution

Run `clinical run --exclusive benchmark -- node.exe tests/search.mjs` from the checkout, using the active scheduler and an unused test port. The fixture is synthetic. Each size includes one extra quoted Unicode path over 400 characters. Build time includes the CLI and two secondary indexes. File size uses SQLite pages, excluding the transient WAL. Working sets are two readings for the server process, including the native readers. Incremental cost covers one rename, one delete and one insert, then the separate indexing CLI invocation.

| Generated paths | DB before → after (MiB) | Build (ms) | Working set before → after (MiB) | Write / catch-up (ms) |
|---:|---:|---:|---:|---:|
| 10,000 | 3.8 → 5.2 | 98.5 | 9.21 → 10.58 | 27.81 / 26.78 |
| 100,000 | 38.8 → 53.0 | 755.2 | 9.21 → 10.50 | 4.23 / 25.40 |
| 460,000 | 182.4 → 246.6 | 5,427.8 | 9.21 → 10.46 | 5.19 / 27.43 |
| 1,000,000 | 397.9 → 535.7 | 17,533.3 | 9.22 → 10.46 | 6.93 / 23.44 |

All times below are milliseconds from request to parsed JSON. First means the first call per term after building the index. Only the first term starts with a fresh HTTP client. No OS file cache flush was attempted. Each warm row contains 31 calls. With this sample count nearest-rank P99 equals the maximum. The short term `9.` is common. An absent one-character query is a separate stress case.

| Paths | Literal class | First | P50 | P95 | P99 | Maximum |
|---:|---|---:|---:|---:|---:|---:|
| 10,000 | Rare | 47.55 | 6.19 | 7.99 | 9.18 | 9.18 |
| 10,000 | Extension | 6.44 | 5.48 | 6.99 | 7.62 | 7.62 |
| 10,000 | Absent | 5.50 | 5.41 | 6.33 | 6.79 | 6.79 |
| 10,000 | Long Unicode | 5.98 | 4.96 | 6.15 | 6.93 | 6.93 |
| 10,000 | Two characters | 4.54 | 5.11 | 6.91 | 7.98 | 7.98 |
| 10,000 | Common | 6.84 | 5.08 | 6.54 | 7.66 | 7.66 |
| 100,000 | Rare | 11.92 | 4.78 | 6.80 | 9.22 | 9.22 |
| 100,000 | Extension | 4.35 | 4.60 | 5.74 | 6.45 | 6.45 |
| 100,000 | Absent | 4.62 | 4.55 | 5.45 | 5.98 | 5.98 |
| 100,000 | Long Unicode | 4.69 | 4.71 | 5.89 | 6.08 | 6.08 |
| 100,000 | Two characters | 5.71 | 4.91 | 6.49 | 6.88 | 6.88 |
| 100,000 | Common | 5.02 | 4.70 | 7.53 | 7.89 | 7.89 |
| 460,000 | Rare | 17.55 | 5.19 | 6.43 | 7.00 | 7.00 |
| 460,000 | Extension | 4.43 | 4.63 | 5.63 | 6.15 | 6.15 |
| 460,000 | Absent | 4.38 | 4.49 | 5.30 | 5.47 | 5.47 |
| 460,000 | Long Unicode | 4.61 | 4.72 | 5.57 | 6.00 | 6.00 |
| 460,000 | Two characters | 14.84 | 4.75 | 5.90 | 6.15 | 6.15 |
| 460,000 | Common | 4.43 | 4.63 | 5.82 | 6.17 | 6.17 |
| 1,000,000 | Rare | 16.24 | 6.02 | 7.80 | 7.92 | 7.92 |
| 1,000,000 | Extension | 4.24 | 4.58 | 5.88 | 6.35 | 6.35 |
| 1,000,000 | Absent | 4.46 | 4.57 | 6.16 | 6.77 | 6.77 |
| 1,000,000 | Long Unicode | 7.43 | 4.72 | 6.45 | 6.52 | 6.52 |
| 1,000,000 | Two characters | 7.46 | 4.69 | 7.11 | 7.48 | 7.48 |
| 1,000,000 | Common | 4.79 | 4.79 | 6.42 | 6.99 | 6.99 |

The same 460,000-row scale script on the original build returned a rare `render-1.png` match in 298.68 ms on first use and 292.20 ms on the one follow-up. The current scale rerun took 4.23 and 5.08 ms respectively. Those single follow-ups cannot estimate a percentile. The independent 31-call result above is the relevant P95. Deep offset 459,950 regressed from 15.03 to 17.84 ms in one warm comparison. Prefer the cursor for sequential paging.

## Contention

Run `clinical run --exclusive benchmark -- node.exe tests/readers.mjs`. Two one-character misses on an unindexed million-row tail held both read slots for a workload lasting 764.18 ms. Twenty calls per endpoint completed while the scans were outstanding. P95 was 2.44 ms for live, 3.27 ms for activity, 2.22 ms for operations and 2.26 ms for an unfiltered catalog page. An actual reserve and release pair took 5.95 ms combined. A third search returned busy. The client canceled a later miss and reused both slots. The suite also rejected a second server on the same home and verified integrity.

These fixtures have regular paths and a single adapter. Broad substring matches with selective secondary filters can still be expensive. The reported index size and lookup latency are workload-specific.

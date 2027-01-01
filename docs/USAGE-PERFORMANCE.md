# Usage measurements on Windows x64

Measured on a Ryzen 7 5800X, 32 GiB, Windows x64 and Blood 0.0.29 release build. All datasets are synthetic. Node measured the loopback POST through JSON decoding. Each row shows one first request followed by 31 samples, in milliseconds, nearest rank. First means a new query shape after starting a companion. The OS page cache was not flushed. P99 is the maximum for this sample count.

| Events | HTTP view | First | Warm P50 | P95 | P99 | Max |
|---:|---|---:|---:|---:|---:|---:|
| 100000 | day | 20.79 | 5.003 | 6.003 | 6.291 | 6.291 |
| 100000 | month | 5.13 | 4.96 | 8.572 | 49.884 | 49.884 |
| 100000 | projects | 4.34 | 4.821 | 6.306 | 6.441 | 6.441 |
| 100000 | operations | 5.95 | 5.121 | 7.345 | 7.404 | 7.404 |
| 100000 | filter | 4.23 | 4.59 | 5.568 | 6.181 | 6.181 |
| 100000 | events | 5.34 | 5.861 | 7.588 | 7.792 | 7.792 |
| 1000000 | day | 7.75 | 3.176 | 4.311 | 4.455 | 4.455 |
| 1000000 | month | 3.11 | 3.112 | 3.966 | 4.436 | 4.436 |
| 1000000 | projects | 5.66 | 4.686 | 6.26 | 6.966 | 6.966 |
| 1000000 | operations | 5.51 | 4.633 | 6.033 | 6.075 | 6.075 |
| 1000000 | filter | 3.23 | 3.331 | 4.686 | 4.689 | 4.689 |
| 1000000 | events | 4.69 | 4 | 5.168 | 5.894 | 5.894 |
| 5000000 | day | 11.1 | 4.724 | 5.914 | 6.036 | 6.036 |
| 5000000 | month | 5.27 | 4.616 | 5.879 | 6.005 | 6.005 |
| 5000000 | projects | 5.85 | 6.32 | 8.645 | 8.773 | 8.773 |
| 5000000 | operations | 7.49 | 7.663 | 9.309 | 9.401 | 9.401 |
| 5000000 | filter | 6.05 | 4.972 | 7.001 | 7.55 | 7.55 |
| 5000000 | events | 6.15 | 5.978 | 8.013 | 8.775 | 8.775 |
| 10000000 | day | 10.63 | 4.692 | 6.256 | 6.748 | 6.748 |
| 10000000 | month | 5.41 | 9.999 | 30.86 | 46.075 | 46.075 |
| 10000000 | projects | 10.81 | 10.57 | 13.452 | 18.238 | 18.238 |
| 10000000 | operations | 9.79 | 9.709 | 12.355 | 12.414 | 12.414 |
| 10000000 | filter | 7.98 | 6.087 | 7.156 | 7.359 | 7.359 |
| 10000000 | events | 9.26 | 8.048 | 9.541 | 10.327 | 10.327 |

## Storage and rollups

| Events | Database bytes | Index bytes | Additional load ms | Rollup ms | Raw sum median ms | Hour sum median ms |
|---:|---:|---:|---:|---:|---:|---:|
| 100000 | 48218112 | 6647808 | 596 | 79 | 5.82 | 0.084 |
| 1000000 | 482443264 | 68222976 | 7571 | 613 | 54.346 | 0.612 |
| 5000000 | 2423562240 | 350531584 | 56576 | 4438 | 421.81 | 1.69 |
| 10000000 | 4845649920 | 698118144 | 74892 | 12082 | 1432.938 | 2.769 |

## Design and comparison

`tests/usage-scale.mjs` uses an isolated SQLite home, 27 days, 32 dimensions, eight projects, 16 operations and fixed 1,000-token requests. It loads minimal raw rows and facts directly in batches of 50,000, then builds the summaries. This excludes parsing, per-report validation, rich attribution and production write amplification. Growth is cumulative. Database size is dbstat page usage, including secondary indexes and excluding WAL and browser caches. The 10M workload used about 485 bytes per event. The fixture was measured before the final partial stream-peak index, which has no entries for requests.

At 10M the project totals reconcile to 10 billion tokens. Yesterday P95 was below 10 ms. The current month was **30.86 ms**, above the 20 ms target even with the short month-to-date window on the test date. Project, operation, combined project and agent filters and a 48-event first page met the stated targets in this run. Do not extrapolate from a sparse synthetic dimension set to a full month of high-cardinality data.

The two right columns above are five alternating SQL sum pairs at each size. `tests/usage-pairs.mjs` also compared the same 10M database and loopback project query, alternating which companion launched first. Each pair used a warm-up and five timed queries per build. Both builds verified the same total. Five pairs passed the external queue gate.

| Pair | Hourly build median ms | Daily rollup build median ms |
|---:|---:|---:|
| 1 | 130.54 | 6.86 |
| 2 | 206.07 | 6.67 |
| 3 | 175.48 | 6.04 |
| 4 | 169.38 | 9.10 |
| 5 | 199.54 | 10.37 |

The builds differ in rollup selection and query planning. This comparison does not isolate compiler speed. A local test lease serialized the runs. The existing scheduler was observed read-only and a competing benchmark delayed sampling. This cannot exclude unrelated foreground activity or the independent soak.

## Interactive checks

| Measurement | N | P50 ms | P95 ms | P99 ms | Max ms |
|---|---:|---:|---:|---:|---:|
| Warm companion start through empty Usage state | 5 | 164.33 | 270.84 | 270.84 | 270.84 |
| Synthetic chart keyboard focus through two animation frames | 31 | 16.70 | 16.80 | 118.80 | 118.80 |
| Automated synthetic tab selection across sizes and themes | 124 | 92.53 | 182.12 | 350.84 | 383.81 |

First companion launch through empty state took 503.21 ms with Chrome already open. The chart meets the P95 goal in this sample but has a visible outlier. Tab selection includes Playwright actionability checks and frame waits. Native steady-state measurement for 30 seconds with a small isolated home, capture disabled and no browser activity showed 0.0227% combined CPU and 36.31 MiB summed working sets (server 9.98, watcher 8.36, monitor 17.97). This excludes the browser, preview, importer and the optional watch process. One appended fixture event plus a fresh CLI summary took 69 ms in a smoke run. This does not establish an end-to-end visibility percentile.

## Reproduction

With a release build and Node 24, create `.local` and provide at least 15 GiB of free space. Use a permitted scheduler lease for heavy runs. Set CLINICAL_AUTHORITY to the port of a separate authority to observe its queue when using a separate test scheduler. Do not point it at a scheduler holding your own benchmark lease. Set CLINICAL_TEST_PORT to an unused port. Run `node tests/usage-scale.mjs`. Keep the generated volume for `node tests/usage-pairs.mjs .local\volume-ID path-to-hourly.exe clinical.exe`. The pre-optimization build is available at 6886872. Keep its assets next to its executable. Run `node tests/usage-browser.mjs` and `node scripts/usage-review.mjs` for the UI measurements. See [validation](USAGE-VALIDATION.md).

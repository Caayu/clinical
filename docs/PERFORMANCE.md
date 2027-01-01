# Clinical 0.3 performance record

Windows 11 x64 build 26300, Ryzen 7 5800X with 16 logical processors, RX 7700 XT, 32 GiB, Blood 0.0.29 release and WinSQLite 3.53.4. January 1, 2027. Read the [0.2 measurements](PERFORMANCE-002.md) separately. The baseline below reruns 0.2 from 6309ef7 on the same computer.

## Method and limitations

A consistent snapshot contained 155 indexed projects, 35 operations and approximately 460,000 artifacts. Counts moved from 459,755 to 460,148 between measurement windows as the watcher observed changes. No personal records are included here. Samples used the same hardware across a Windows restart. Cache warmth, external work and notification activity varied. The scheduler warned about an external Godot or Blender process during some tests. The measurements do not establish causation or an isolated lab result.

Benchmarks ran through the workstation's active cooperative scheduler. Before the restart this was the legacy installation. The active Clinical instance on port 47631 provided the authority afterward. Each benchmark child selected a separate test home. Reserving a benchmark inside the measured home would suspend its own collectors.

## Native process cost

Each 30-second window measures processor seconds divided by elapsed seconds and logical processors, with a working set snapshot at the end. The browser is excluded. Rows use percent of total computer CPU. Zero is below the effective resolution over that interval. C and Blood execute within the same processes.

| Mode | Server CPU | Watch CPU | Monitor CPU | Combined | Working sets, MiB |
|---|---:|---:|---:|---:|---:|
| 0.2 reference rerun | 0 | 0.6482 | 0.0325 | 0.6807 | 37.29 |
| 0.3 before restart | 0 | 0.2987 | 0.0423 | 0.3410 | 38.53 |
| 0.3 isolated alpha | 0 | 0.2408 | 0.0195 | 0.2603 | 38.46 |
| Alpha without per-process GPU | 0 | 0.2864 | 0.0195 | 0.3059 | 38.35 |
| Alpha quiet | 0 | 0 | 0.0033 | 0.0033 | 37.58 |

The final normal window used 9.42 MiB in the server, 9.88 MiB in the watcher and 19.16 MiB in the monitor. A quieter earlier alpha window used just 0.0228% combined CPU. Directory notifications dominate the observed variance. Disabling per-process GPU left measured monitor CPU unchanged within timer resolution. That does not mean the counters are free. The nominal 0.30% target depends on filesystem activity. The rerun was 1.17 MiB above the 0.2 working set.

## Warm application reads

Thirty measured HTTP requests after one warmup per route include transfer and JSON parsing. The SQLite line times a prepared 100-project query through Node, outside the application. The CLI line includes 20 process launches. Units are milliseconds. HTTP MCP inventory is the passive configuration snapshot. It does not measure a remote MCP server.

| Workload | 0.2 P95 | Alpha median | Alpha P95 | Alpha response bytes |
|---|---:|---:|---:|---:|
| Live | 7.36 | 5.22 | 6.61 | 83,130 |
| Sessions and conflicts | — | 2.40 | 2.80 | 559 |
| Projects | 10.68 | 7.03 | 8.41 | 234,843 |
| Operations | 2.65 | 1.47 | 2.09 | 9,378 |
| Settings | 1.84 | 1.14 | 1.30 | 172 |
| Legacy artifacts | 3.02 | 1.83 | 2.10 | 40,572 |
| Catalog | 2.90 | 1.52 | 1.63 | 10,387 |
| MCP inventory | 2.04 | 1.11 | 1.20 | 946 |
| SQLite 100 projects | 2.76 | 1.23 | 2.01 | — |
| CLI status | 19.20 | 14.75 | 18.05 | — |

The first implementation put even the newest unfiltered pages on separate readers, increasing catalog P95 to 4.83 ms. Restoring a bounded time-index read for these pages reduced that result to 2.56 ms before reboot and 1.63 ms afterward. The visible UI fetches live and activity concurrently. Inventory refresh is slower and hidden tabs stop normal polling. Response sizes show the serialization and transfer workload. No isolated allocation or JSON encoder profile was captured.

The [search report](SEARCH.md) records 10K through 1M rows, first requests, P50, P95, P99, worst, index size and concurrent reads. A 460K rare lookup measured 6.43 ms warm P95 versus a single 292.20 ms baseline observation. Broad scans and deep offsets remain slower. In the repeated scale script, warm type order rose from 2.93 to 4.61 ms and project plus type from 3.45 to 5.84 ms. Prebuilding indexes removed the previous first-query index creation delay.

## Dashboard and browser

Startup is from launching the server through rendered vitals and loaded fonts in an existing Chrome process at 2560×1440. Single observations were 529.56 ms on the baseline, 403.67 ms on the pre-restart candidate and 343.72 ms on the isolated build. Final server readiness was 41.39 ms. This excludes Windows sign-in, cold Chrome startup and initial discovery.

| Workload | Day Shift | Night Shift |
|---|---:|---:|
| Chrome CPU in earlier populated run | 0.065% | 0.044% |
| JS heap in that window | 27.9 MiB | 17.8 MiB |
| Inspector click to two frames P95 | 18.30 ms | 17.70 ms |
| SVG geometry queries P95 | 0.10 ms | 0.10 ms |
| Scroll callback rate | 120 Hz | 120 Hz |
| Thumbnail first / warm P95 | 274.62 / 48.62 ms | 288.02 / 87.82 ms |
| Post-GC heap across 15 demo visits | 4.07 → 4.29 MiB | 4.10 → 4.32 MiB |

Browser CPU was measured separately. The experience suite used a populated review copy for navigation and fixed synthetic data for rendering. The first Night Shift rerun stopped during the host interruption. Both themes completed after restart. Page navigations reached 211 ms on first load and up to 130 ms on subsequent navigations. The 100 ms interaction goal does not cover every first thumbnail or navigation. Geometry excludes paint. Callback rate does not prove display presentation at 165 Hz. These heap readings do not establish long-term behavior. The [one-hour run](STABILITY.md) had live P95 of 9.21 ms and search P95 of 12.18 ms. The latter exceeded the common-read goal during the stability run.

## GPU cross-check

Two runs used Chromium GPU processes created by the test on vendor 4098. Browser CDP supplied the test process identity. A separate PowerShell Get-Counter call sampled the same Windows source. In each run all six paired dedicated and shared memory readings agreed byte-for-byte. The last run produced these readings.

| Controlled load | Process GPU | Get-Counter peak | Dedicated bytes | Shared bytes |
|---|---:|---:|---:|---:|
| Idle | 0.0% | 0.000% | 29,179,904 | 4,558,848 |
| WebGL 2 | 0.1% | 0.085% | 44,122,112 | 4,558,848 |
| WebGPU | 0.0% | 0.020% | 59,801,600 | 14,700,544 |
| Video | 5.6% | 6.464% | 109,309,952 | 16,408,576 |
| Two processes, first | 0.1% | 0.076% | 114,028,544 | 16,408,576 |
| Two processes, second | 0.0% | 0.020% | 42,827,776 | 11,030,528 |

Video measured 5.6% against 6.724% in the earlier run. Intervals were asynchronous and Clinical rounds per-process utilization to tenths. Both disabled readings were null in each run. The compute workload did not establish an independent compute-engine signal. No isolated copy engine or second physical GPU was validated. These are comparisons between consumers of the same counters, without hardware ground truth. See [the attribution model](PROCESS-ATTRIBUTION.md).

## Marginal costs

Run `tests/costs.mjs` on an unused port. It creates a private home, sends batches through real STDIO, times 50 warm HTTP reads per step and alternates zero and 24 extra idle clients. Registration times include amortized process launch and response handling. These runs share one registered provider with many sessions.

| Registered sessions | Batch additions | Start ms / added session | Heartbeat ms / message, 500 calls | Activity P95 (ms) | Response bytes |
|---:|---:|---:|---:|---:|---:|
| 0 | 0 | — | — | 3.76 | 30 |
| 10 | 10 | 4.60 | 0.432 | 3.42 | 3,329 |
| 50 | 40 | 1.30 | 0.374 | 3.31 | 16,569 |
| 200 | 150 | 0.63 | 0.325 | 3.48 | 21,267 |

The page caps at 64 summaries. The first ten entries added about 330 response bytes each. Database size increased by 233,472 bytes over the 200-session sequence including other monitoring writes. The page size and telemetry prevent treating the difference as an exact per-agent allocation. No persistent timer thread is created per registered session.

| Additional idle MCP clients | Observed processes | Frames | Monitor CPU ms | Monitor MiB | Live P95 ms |
|---:|---:|---:|---:|---:|---:|
| 0 | 300 | 15 | 234.38 | 18.17 | 4.62 |
| 24 | 361 | 16 | 515.63 | 18.07 | 5.85 |
| 0 | 296 | 16 | 250.00 | 18.51 | 3.27 |
| 24 | 350 | 16 | 281.25 | 18.52 | 5.94 |

After normalizing by frame count and the observed process count difference, the two post-restart pairs imply about 272 and 36 microseconds of extra CPU per additional observed process per sample. A pre-restart pair was within timer noise. Helper processes, active counters and unrelated system changes varied. These batch differences do not establish a fixed price per process. The monitor working set did not rise consistently.

## Reproduction

Use a disposable review copy or synthetic fixture. From a normal checkout with a free test port, reserve real benchmarks through the active scheduler. Set a different CLINICAL_HOME and CLINICAL_PORT **inside** the child process for live monitoring measurements. Keep the production scheduler as the outer command. Use `clinical run --exclusive benchmark -- node.exe tests/scale.mjs` for the independent synthetic workload.

- For startup run `node tests/startup.mjs` with the review port free. Then serve the review copy, wait for the index to settle and run `.\scripts\measure.ps1` for each mode. Set processGpu to 0 for the second window and quiet to 1 for the third. Restore the initial values. The script accepts -Isolated for the build/alpha binary.
- Use `node tests/performance.mjs` while the review server is available. For an isolated build, run from build/alpha with `node ..\..\tests\performance.mjs`. A first attempt changed the benchmark working directory and missed this module. The separately completed run supplied the HTTP and CLI table. The measurement script now preserves its caller's directory.
- From the checkout run `node tests/shifts.mjs`, `node tests/experience.mjs` and `node tests/experience.mjs --night` against the same review port. Run `node tests/gpu.mjs` or pass the isolated binary path as the first argument. Only the test browser processes are targeted.
- The [search methodology](SEARCH.md) covers the two size and contention harnesses. See [compiler results](BLOOD-CAPABILITIES.md) and [stability](STABILITY.md) separately.

## First-party language share

`node scripts/count.mjs` counts UTF-8 bytes after CRLF normalization and nonblank lines in tracked code. It excludes documentation, media, dependency lockfiles, installed dependencies and generated output. It counts checked-in tests, scripts and review HTML separately from the backend. There is no GitHub Linguist override.

Blood accounts for 100,625 bytes out of 121,097 backend bytes, **83.1%** by bytes and **77.8%** by nonblank lines. With UI source the shares are 32.5% and 18.4%. Across all counted first-party files they are 24.3% and 15.2%. By byte share the language groups are TypeScript 35.07%, Blood 24.29%, JavaScript 22.54%, CSS 8.29%, C 4.94%, PowerShell 2.56%, HTML 2.07% and Batch 0.24%.

## Usage measurements

The [0.4 performance report](USAGE-PERFORMANCE.md) covers synthetic scale, storage, HTTP percentiles, idle processes, the paired query experiment and browser timing.

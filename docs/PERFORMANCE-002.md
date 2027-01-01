# Windows performance report

January 1, 2027 · Windows 11 x64 · 16 logical processors · 32 GiB RAM · Blood 0.0.29 release · Chrome already installed. These observations are engineering samples. Other development tools were active. Scheduling limits cooperating clients of one database. The old and new servers used separate storage. Measurements on Clinical used a disposable snapshot and an isolated coordinator. No personal paths, reports or database files are included.

## Native processes

The same machine and measurement script sampled process CPU seconds divided by elapsed time and logical processor count for 30 seconds, with one working set reading at the end. These are short, passive observations without an active dashboard workload. They do not isolate native C time from Blood time inside a process.

| Role | Previous CPU | Clinical CPU | Previous MiB | Clinical MiB |
|---|---:|---:|---:|---:|
| Monitor | 0.0227% | 0.0260% | 15.03 | 18.16 |
| Server | 0.0032% | 0.0000% | 10.94 | 9.54 |
| Watcher | 0.0941% | 0.2342% | 10.65 | 9.34 |
| Total | 0.1200% | 0.2602% | 36.62 | 37.04 |

CPU increased by 0.1402 percentage points, primarily in the watcher. The working sets increased by 0.42 MiB. Background file activity was uncontrolled. A previous historical run reported 0.30% and 37.42 MiB. Use the paired measurements above for comparison.

## Warm service latency

Use tests/performance.mjs on a populated snapshot with the server already running. The representative workload had over 150 project folders, roughly 460,000 artifacts and 720 samples. One warmup followed by 30 sequential HTTP POST requests per route, including transfer and parsing. P95 uses nearest rank. SQLite uses 100 reads of 100 rows through a separate Node connection. CLI status uses 20 fresh processes.

| Operation | Original P95 ms | Clinical P95 ms |
|---|---:|---:|
| Live | 4.24 | 5.42 |
| Projects | 7.42 | 6.73 |
| Operations | 1.54 | 1.44 |
| Settings | 1.23 | 1.26 |
| Legacy artifacts | 2.48 | 1.85 |
| Catalog | — | 2.19 |
| MCP | 1.67 | 1.09 |
| SQLite | 1.56 | 0.88 |
| CLI | 13.07 | 16.38 |

Live payload latency and CLI launch regressed. A prior intermediate snapshot run reached 28.11 ms for CLI status. The warmed HTTP routes in the final measurement remained under the proposed 20 ms target.

## Browser and themes

tests/startup.mjs observed **425 ms** from EXE launch to dashboard data and loaded fonts at 2560×1440 with a warm index. An earlier run reached 479 ms. The historical 309 ms measured a different readiness condition. The original process was left running, so its complete startup was not retimed. A matched live-server comparison at 1366, 1920 and 2560 widths measured 205/834/381 ms for the original overview. Day Shift's first navigation at each width measured 275/93/97 ms. The browser was reused across sizes. These are single observations with variable background load.

| Measurement | Day Shift | Night Shift |
|---|---:|---:|
| Four subsequent 2560 navigations, ms | 86, 82, 98, 80 | 85, 91, 102, 83 |
| Chrome total CPU over 12.1 s | 0.088% | 0.045% |
| JS heap at sample time | 8.6 MiB | 12.5 MiB |
| Live refreshes in that interval | 2 | 2 |
| SVG geometry query P95, 80 loops | 0.10 ms | 0.10 ms |
| Inspector activation through two animation frames, P95 | 27.8 ms | 22.8 ms |
| Scroll callbacks, 100 frames | 120 Hz | 120 Hz |
| First visible synthetic thumbnail | 333 ms | 372 ms |
| Cached thumbnail navigation P95 | 92 ms | 84 ms |
| Post-GC JS heap after 1, 5, 10, 15 cycles, MiB | 3.94, 4.13, 4.19, 4.21 | 3.98, 4.15, 4.22, 4.24 |

Browser process CPU and dashboard navigation used the populated index. Chart geometry, interaction and thumbnail timings used the fixed demo. Geometry queries exclude paint. Callback rate does not measure GPU presentation. The short heap series grew slightly, with smaller increases in later iterations. It cannot establish long-term stability. The simulated hidden-page check observed zero live requests over 12 seconds and a refresh on return. System GPU and dedicated VRAM counters depend on drivers and include other processes. No theme-specific GPU attribution is claimed.

## Synthetic scale fixture

tests/scale.mjs creates 460,000 rows and requests oversized limits to check the 96-row ceiling. The first version spent about 1,440 ms sorting by size. Selecting indexed row IDs first brought warm P95 to 3.24 ms. Recent items measured 4.89 ms, type ordering 2.83 ms and a combined project and type filter 2.16 ms. First use still took 465 ms for the type index and 528 ms for the project index. A rare substring query took 267 ms and an offset of 459,950 took 20.45 ms after warmup. These last two are single warm observations. More extensive search indexing is deferred.

## Reproduction

Use a separate coordinator database for the run wrapper when measuring a live monitor. A benchmark lease in the monitored database intentionally pauses sampling. Set CLINICAL_HOME and CLINICAL_PORT for the benchmark target in the child process. Run scripts/measure.ps1, tests/performance.mjs, tests/experience.mjs with and without --night, tests/shifts.mjs and tests/scale.mjs. Never use these fault fixtures to modify a personal database.

Run `node scripts/count.mjs` for source participation. It reads tracked first-party source, normalizes CRLF to LF and counts UTF-8 bytes and nonblank lines by extension. The backend includes Blood and the C adapter. Product source also includes the UI and review HTML. Repository source additionally includes scripts and tests. Fonts, media, Markdown, dependencies and compiled outputs are excluded. No language attribution override is used.

At the release candidate, 71,435 Blood bytes and 14,722 native adapter bytes put Blood at 82.9% of backend bytes (79.0% of nonblank lines). Including UI source gives 30.1% by bytes and 17.5% by nonblank lines. Including scripts and tests gives 24.3% and 15.3%. The drop in backend share from the original 84.4% reflects additional native backup and locking code.

# Validation

The primary suite requires Windows x64, Node 24 and Chrome. Use a free port. Never stop another user's server. Run from a clean checkout with the prerequisites in [installation](INSTALLATION.md).

```powershell
.\scripts\build.ps1
$env:CLINICAL_PORT='47638'
.\scripts\test.ps1 -Http
node tests/migration.mjs
node tests/registry.mjs
node tests/recovery.mjs
node tests/sessions.mjs
node tests/visual.mjs
node tests/visual.mjs --night
node scripts/english.mjs
.\scripts\review.ps1
node tests/gallery.mjs
```

- Blood tests cover core classification, states, safe IDs, limits and counters. Integration uses temporary Git repositories with Unicode, spaces, a junction, a linked worktree, changes, missing files and an incomplete repository. It exercises settings, export, malformed input, SQLite integrity, v2 to v3 upgrade and both STDIO variants.
- HTTP checks reject unauthorized requests, exercise watcher changes, catalog filtering, preview denial, operation forms and reservations. Folder removal, archive, restore and retained events are exercised on a renamed fixture.
- Queue tests trace three exclusive child processes and verify non-overlap. They exercise abandonment, TTL, heartbeat, shared mode and release.
- Migration uses a separate legacy fixture with committed WAL data. It checks data preservation, a second import, rollback access, malformed input, tool aliases and ownership. Never point fault tests at the live database.
- Visual tests visit ten pages and six CSS viewport sizes. They cover keyboard interaction, inspector focus, filters, comparison controls, repeated frames, failures and empty data. The optional --golden argument compares the 1366 frame with the approved-for-testing fixture in docs/media, subject to platform rendering differences. It does not grant artistic approval.
- For the portable check, run scripts/package.ps1, extract the ZIP to an empty folder, then run `node tests/portable.mjs path/to/Clinical` and `node tests/gallery.mjs path/to/Clinical` from the checkout. The first uses its own fixture home and port 47649. Choose another free port with CLINICAL_TEST_PORT. It checks the license, new database, checkpoint recovery, live process tree and a session inspector.
- The review harness builds the 0.2 UI at 6309ef7. Its demo and the candidate use synthetic data, isolated from the live API. Both Clinical shifts use US English. The gallery suite opens all local images and the motion clip, verifies initial pending state and tests feedback export in a disposable browser profile.
- With a disposable populated database, tests/startup.mjs launches its own server. For a running server execute node verify.mjs inside ui. tests/experience.mjs measures browser timing, tests/shifts.mjs checks persistence and simulated visibility changes, tests/performance.mjs measures common reads and tests/scale.mjs creates a separate large index. See [performance](PERFORMANCE.md).

The [registry suite](../tests/registry.mjs) covers concurrent registration, source labels, forged fields, duplicate events, timeout recovery, changed creation times, client scope, hooks and disabled telemetry. The recovery suite removes only the new registry extension in a disposable v3 fixture. It tests upgrade, 250-event retention, sample eviction, a forced server exit and replay. Run the optional [SDK check](AGENT-INTEGRATION.md) for a real client. See [stability](STABILITY.md) for interruption recovery and [search](SEARCH.md) for contention and large fixtures.

Additional validation should include explicit access-control denials, notification overflow, driver differences, assistive technology, native zoom controls and host installations.

# Validation

The primary suite requires Windows x64, Node 24 and Chrome. Use a free port. Never stop another user's server. Run from a clean checkout with the prerequisites in [installation](INSTALLATION.md).

```powershell
.\scripts\build.ps1
$env:CLINICAL_PORT='47638'
.\scripts\test.ps1 -Http
node tests/migration.mjs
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
- The review harness builds the original UI at b0713d1 and intercepts all requests with the synthetic data adapter. Historical interface labels remain as captured. Both Clinical shifts use US English. The gallery suite opens all local images and the motion clip, verifies initial pending state and tests feedback export in a disposable browser profile.
- With a disposable populated database, tests/startup.mjs launches its own server. For a running server execute node verify.mjs inside ui. tests/experience.mjs measures browser timing, tests/shifts.mjs checks persistence and simulated visibility changes, tests/performance.mjs measures common reads and tests/scale.mjs creates a separate large index. See [performance](PERFORMANCE.md).

Further validation should include long-running memory behavior, explicit access-control denials, notification overflow, abrupt shutdown, driver differences, assistive technology, native zoom controls and each vendor client.

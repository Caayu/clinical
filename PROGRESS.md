# Clinical · 0.2.0-rc.1

[PR #2](https://github.com/Caayu/clinical/pull/2) brought the Clinical review candidate to `main` in `e493cd7`. Artwork approval and release are still pending. Use the original operation ID `CONDUCTOR-002` to resume the existing checkpoint.

Open REVIEW.bat to compare three versions at three viewport sizes and use the separate review database. Open review/demo.html for private presentations. The first proposal is provisional. All 82 review decisions start pending. Next, export feedback, select a mark and address any review requests before release.

Validated release builds with Blood 0.0.29 and an isolated 0.0.30 compiler. The primary suite covers six Blood tests, CLI, SQLite, migration, STDIO, HTTP, queue contention, crash recovery and Chrome. Both shifts passed the visual harness. See [performance](docs/PERFORMANCE.md), [remaining limits](docs/LIMITATIONS.md), [name review](docs/NAME-REVIEW.md) and [upstream contributions](docs/UPSTREAM-CONTRIBUTIONS.md). Revisit slow rare searches, legacy sizes and the Windows shared WAL constraint. Never publish the private workspace or combine the two schedulers.

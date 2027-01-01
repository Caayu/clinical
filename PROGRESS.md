# Clinical · CONDUCTOR-002

The 0.2.0-rc.1 candidate is ready for owner review on feat/conductor-002. The gallery and portable candidate implementation reached 6b7bbc2 after the Vitals milestone in 9eb0673. Use git log -1 for the exact checkout. The repository is now [Caayu/clinical](https://github.com/Caayu/clinical). Continue review in [PR #2](https://github.com/Caayu/clinical/pull/2). Artwork remains under review.

Open REVIEW.bat to compare three versions at three viewport sizes and use the separate review database. Open review/demo.html for private presentations. The first proposal is provisional. All 82 review decisions start pending. Next, export feedback, select a mark and address any review requests before release.

Validated release builds with Blood 0.0.29 and an isolated 0.0.30 compiler. The primary suite covers six Blood tests, CLI, SQLite, migration, STDIO, HTTP, queue contention, crash recovery and Chrome. Both shifts passed the visual harness. See [performance](docs/PERFORMANCE.md), [remaining limits](docs/LIMITATIONS.md), [name review](docs/NAME-REVIEW.md) and [upstream contributions](docs/UPSTREAM-CONTRIBUTIONS.md). Revisit slow rare searches, legacy sizes and the Windows shared WAL constraint. Never publish the private workspace or combine the two schedulers.

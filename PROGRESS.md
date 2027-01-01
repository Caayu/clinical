# Clinical 0.3.0-alpha.1

CLINICAL-003 uses feat/clinical-003 from 6309ef7. Implementation checkpoints include d4487e4 for the registry, 53ede4c for search, 9e01fc0 for telemetry, 0bb446f for declaration validation, b126295 for the gallery and 6d9920e for recovery tests. Use `git log -1 --oneline` for the exact current revision.

**Status** — The isolated build, CLI, SDK, search matrix through one million paths, GPU counter comparison, three-client queue, replay and retention tests passed locally. Both shifts passed Playwright reflow, focus, visual and automated accessibility checks. The [one-hour test](docs/STABILITY.md) completed with 173 acknowledged events, five restarts, zero errors, zero event loss and a successful SQLite check. The independent 24-hour run remains under observation. The portable ZIP passed a clean fixture launch and offline export. Follow [PR #3](https://github.com/Caayu/clinical/pull/3) for CI. [Measurements](docs/PERFORMANCE.md) include regressions. [Blood evidence](docs/UPSTREAM-CONTRIBUTIONS.md) covers the clean-close WAL case.

**Review** — Use REVIEW.bat for port 47633 and the separate synthetic gallery. New ratings start pending. Preserve the owner's earlier reviews. This home cannot coordinate reservations in another installation. Never publish a private view.

**Next action** — Check `node tests/soak.mjs summary day` in the originating checkout after the scheduled end, record integrity and retention, and resolve review feedback before considering adoption. The earlier Windows WAL limitation, client authorization, additional GPU hardware, cold storage and long-term stability remain validation items. See the [roadmap](docs/ROADMAP.md).

# Clinical 0.4.0-alpha.1

CLINICAL-004 runs on feat/clinical-004, now based on the merged 0.3 and website work. Use `git log -1 --oneline` for the exact revision. Major checkpoints include a13c151 for the ledger, 77f2677 for adapters and MCP, 6886872 for Usage, 66bc5b5 for query work, 262a73e for visual evidence and 01daa7e for cumulative regressions.

**Review** — Run REVIEW.bat for the isolated port 47634 dashboard, Usage and local gallery. Keep earlier homes and scheduler authority unchanged. New ratings start pending. Public visuals are synthetic. No personal history ships with this build.

**Evidence** — Read [validation](docs/USAGE-VALIDATION.md), [performance](docs/USAGE-PERFORMANCE.md) and [limitations](docs/USAGE-LIMITATIONS.md). Local checks covered the Blood and React build, CLI, HTTP, MCP, regression and recovery fixtures, both themes, static site and synthetic scale through ten million events. Month latency and wide tab transitions need more work. Blood remains pinned at 0.0.29. See the [upstream ledger](docs/UPSTREAM-CONTRIBUTIONS.md).

**Next** — Review [source coverage](docs/USAGE-ADAPTERS.md) and run `clinical usage import --preview` in the review home. Verify overlapping scopes and baselines with the owner before opting into any real import. Do not share the output. Keep independent long-running tests and prior reviews intact.

# Contributing to Clinical

Check [issues](https://github.com/Caayu/conductor/issues) and [open pull requests](https://github.com/Caayu/conductor/pulls) before starting. Use the current main branch, a focused topic branch and small English commits. All first-party content uses American English. Preserve the public MIT license and the owner's artistic review.

```powershell
git fetch origin
git switch --no-track -c fix/short-description origin/main
.\scripts\build.ps1
$env:CLINICAL_PORT='47638'
.\scripts\test.ps1 -Http
node tests/migration.mjs
node tests/visual.mjs
node scripts/english.mjs
```

Read [development](docs/DEVELOPMENT.md), [architecture](docs/ARCHITECTURE.md), [tests](docs/TESTING.md) and [privacy](docs/SECURITY.md). Keep core rules in Blood. Verify signatures before adding an adapter. Use synthetic fixtures and an unused port. Preserve read-only Git, cooperative scheduling, loopback binding and MCP capabilities. Changes to persistent data need a migration and rollback test.

Open a PR against main with motivation, scope, evidence, limitations and compatibility. For UI changes include Day Shift and Night Shift screenshots from the offline demo. Report measured regressions. List checks you did not run. Include no personal paths, databases, credentials, private project names or session data. Do not publish security-sensitive details in public issues. Follow the responsible project's disclosure process.

For upstream work read [Blood community contributions](docs/UPSTREAM-CONTRIBUTIONS.md). Follow the maintainers' current policy.

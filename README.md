![CLINICAL](docs/media/banner.png)

# CLINICAL

**Monitor the pulse of your development.**

Written in Blood.

[Download Windows x64 (ZIP)](https://github.com/Caayu/clinical/releases/download/v0.4.0-alpha.1/Clinical-0.4.0-alpha.1-win-x64.zip) · [Verify and install](https://caayu.github.io/clinical/install/) · [Website](https://caayu.github.io/clinical/) · [Try the interactive demo](https://caayu.github.io/clinical/demo/) · [Website documentation](website/README.md)

[![Windows CI](https://github.com/Caayu/clinical/actions/workflows/windows.yml/badge.svg)](https://github.com/Caayu/clinical/actions/workflows/windows.yml)
![Blood 0.0.29](https://img.shields.io/badge/Blood-0.0.29-D71935)
![Windows x64](https://img.shields.io/badge/Windows-x64-17191D)
[![MIT license](https://img.shields.io/badge/license-MIT-087F68)](LICENSE)

Clinical is a local Windows application for developers running several AI coding agents at once. See which worktree is changing, which job holds a benchmark lease and what the next session needs to do. Track input, output and cache usage locally with opt-in imports. It runs without a cloud account.

![Day Shift showing live operations, telemetry, alerts and leases in a fictional workspace](docs/media/wide.png)

[Watch the silent demo](docs/media/tour.webm) · [Night Shift](docs/media/night.png) · [Checkpoint inspector](docs/media/inspector.png) · [Artifact library](docs/media/artifacts.png)

All public examples and screen captures use synthetic data. **0.4.0-alpha.1** is a Windows review build. The Wave C mark remains provisional. Existing checkouts can [update the Git remote](docs/INSTALLATION.md#existing-git-checkouts) without moving any files.

## Explore local AI usage

![Usage in the synthetic workspace with a daily breakdown, hourly activity and project rankings](docs/media/usage.png)

[Watch the silent walkthrough](docs/media/usage.webm) · [Night Shift calendar](docs/media/usage-calendar.png) · [Usage guide](docs/USAGE.md)

Press **Alt+U** to inspect projects, operations, agents, models and individual usage events. Preview retained Claude Code, Codex and Gemini CLI metadata locally with **clinical usage import --preview**. Collection starts disabled. Stable IDs, dated links and cumulative deltas keep estimates, reported charges and uncertain attribution visible. Check [supported shapes](docs/USAGE-ADAPTERS.md), [privacy controls](docs/USAGE-PRIVACY.md) and [known limits](docs/USAGE-LIMITATIONS.md) before opting in.

The [synthetic 10-million-event benchmark](docs/USAGE-PERFORMANCE.md) measured 13.45 ms at P95 for project totals and 30.86 ms for the current month. The monthly query missed its target.

## Try it privately

Use a full checkout on Windows 11 x64 with Blood 0.0.29, Visual Studio Clang, the Windows SDK, Git and Node.js 24. For a fresh checkout, run these commands in PowerShell.

```powershell
git clone https://github.com/Caayu/clinical.git
cd clinical
```

Build Clinical and open the offline demo from the repository root.

```powershell
.\scripts\build.ps1
node scripts/demo.mjs
Start-Process .\review\demo.html
```

The offline demo has no connection to the local server. Reload to reset it. For the earlier 0.2 and 0.3 comparisons, run `.\scripts\review.ps1` and open `review/index.html`. **REVIEW.bat** opens the isolated dashboard, Usage and its review gallery in separate tabs.

## Quick start with your own projects

If you already use Conductor, read [upgrade and rollback](docs/INSTALLATION.md) first. Keep the same database for all clients expected to cooperate. For a new workspace, choose a root before the first scan.

```powershell
$env:CLINICAL_ROOT = 'D:\Studio'
.\clinical.exe scan
.\START-CLINICAL.bat
```

The native app serves the bundled UI on IPv4 loopback. Closing a tab leaves the monitor running. Use `.\clinical.exe stop` with the same data directory and port to stop it. The portable build includes its UI and needs no Node.js runtime.

## Follow one operation across sessions

1. Open **Projects → Relationships** and expand the repository. Inspect the branch, pending files and known worktrees.
2. Choose **New operation**. Record the objective, milestone, pending work and next action. Each checkpoint keeps a snapshot of the indexed Git state.
3. Look at **Vitals** for current resource pressure and cooperative reservations. The timeline shows the span of recorded reports. Select any trace to inspect samples.
4. Open an operation and select **Copy handoff** for a compact recovery prompt. Use **Artifacts** to filter recent output or compare two images.

```powershell
.\clinical.exe checkpoint APP-021 "D:\Studio\Atlas" running "Build ready" "Inspect shadows" "Tests passed" "Review images" Codex
.\clinical.exe run --exclusive benchmark -- cmd.exe /d /c ver
.\clinical.exe queue
.\clinical.exe resume APP-021 compact
```

The example requires an indexed project. Replace the Windows version command with your benchmark. A lease protects against cooperating clients on the same database. External programs can still interfere. See the [CLI guide](docs/CLI.md).

## From an executable to a session

![Synthetic sessions with declared work and measured resource columns](docs/media/registry.png)

Open **Agents** to check the last heartbeat, declared model and next step. Select a row for its event history. **Observed** groups executables even when an agent has no integration. An executable name alone cannot establish who owns a task. The [process tree](docs/media/processes.png) checks creation time before linking a declared PID, and keeps children separate from operation ownership.

Choose **Conflicts** for evidence behind a workstation warning. In **Resources**, select a trace to inspect activity, reservations and process readings. Windows counters can expose the busiest engine and dedicated and shared GPU memory per process. Unsupported readings stay unavailable.

## Connect an agent

Use `clinical mcp` for read-only STDIO tools. A trusted client can launch `clinical mcp --agent studio-1` for scoped reports and reservations. The [MCP guide](docs/MCP.md) includes Claude Code, Codex and Gemini examples, compatibility options and the [operation skill](skills/clinical-operation/SKILL.md). No general command execution tool is exposed. [Connect a client](docs/AGENT-INTEGRATION.md) for optional lifecycle events. Token and cost reporting starts disabled.

```powershell
.\clinical.exe sessions
.\clinical.exe conflicts
.\clinical.exe capabilities
.\clinical.exe index-search
```

The watcher updates search incrementally. The last command builds remaining index batches on demand. Use it outside performance measurements.

## Why Blood

[Blood](https://blood-lang.org/) owns the project index, reporting, scheduling, SQL, CLI, HTTP and MCP logic. The same functions decide what a client can do from each interface. A C adapter connects Windows APIs, counters, Winsock and WinSQLite. React and TypeScript render the local dashboard. Clinical is independent of the Blood team.

Read the [architecture](docs/ARCHITECTURE.md), [language experiments](docs/BLOOD-CAPABILITIES.md), [upstream ledger](docs/UPSTREAM-CONTRIBUTIONS.md) and [visual identity](docs/DESIGN.md).

## Performance and limits

A rare literal path lookup measured 6.43 ms at P95 across 460,000 synthetic paths and 7.80 ms at one million. The index added 64.2 and 137.8 MiB respectively. Short misses can still scan every path. Two independent read slots keep expensive search off the scheduling path. See the [search experiment](docs/SEARCH.md) and [stability record](docs/STABILITY.md). Reproduce the four fixture sizes with `.\clinical.exe run --exclusive benchmark -- node.exe tests/search.mjs`. The [measurement report](docs/PERFORMANCE.md) documents the environment, regressions and sample sizes.

Git inspection is read-only. Process names cannot establish agent intent. Models, account limits and approvals require explicit evidence. Local reports and backups may contain sensitive information. Read [privacy](docs/PRIVACY.md), [security](docs/SECURITY.md) and [limitations](docs/LIMITATIONS.md) before using the app.

## Contribute

See [CONTRIBUTING](CONTRIBUTING.md), [development](docs/DEVELOPMENT.md), [tests](docs/TESTING.md) and [roadmap](docs/ROADMAP.md). Use only fictional data in public reports. Clinical uses the [MIT license](LICENSE). OpenMono ships under its [SIL Open Font License](ui/src/fonts/OFL.txt).

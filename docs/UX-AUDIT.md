# Interface inventory · original UI to Clinical

The Windows baseline was exercised at 1366×768, 1920×1080 and 2560×1440. Thirty local screenshots with real content stay outside version control. Public comparisons replay the same deterministic fixture against both builds.

| Area | Existing contract and interaction | Design target |
|---|---|---|
| Vitals | CPU/RAM/GPU/VRAM mini charts, agent PIDs, warnings, recent work, reserve and create | Give clocks and scales to charts. Connect alerts and next actions to inspectors. |
| Agents | Observed processes, PID, parent, children, start, memory, I/O, reported sessions | Separate identity claims from resource measurements. |
| Projects | Stack, count, bytes, Git, copy path and jump to artifacts | Group worktrees. Keep missing roots recoverable. |
| Operations | Filters, list, board, new report, checkpoint, copy JSON, events | Show observed intervals, compact context and evidence. |
| Worktrees | Branch, upstream, files, stashes, local refs, SHAs, related worktrees | Expand a selected family without a global graph. |
| Resources | System history and sort by CPU/RAM | Drill down from overview to measured statistics. |
| Queue | Reserve, occupancy, wait reason, external interference, release panel leases | Separate cooperative access and OS activity. |
| Artifacts | Search, kind, metadata, copy path, folder and safe raster preview | Bound requests and decode work, support comparison. |
| MCP | Passive inventory, duplicate names, executable status | Distinguish configured and connected. |
| Settings | Roots, profiles, sampling, retention, quiet, external policy and excludes | Keep control and explanations together. |

The original overview repeated agent executables while operations fell below the fold on smaller displays. Inspecting a resource required navigating to another page, with no direct link from the chart. The palette offered shortcuts but results did not retain scroll and selection. Most lists rendered all returned rows. The history had no point readout and its local min/max could exaggerate small changes. Errors shared one transient field with the live refresh. Text-only empty states conflated missing data and empty searches.

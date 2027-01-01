# Changelog

## 0.4.0-alpha.1 — Usage review candidate

- Add opt-in Blood usage accounting with scoped identities, cumulative deltas, private historical previews, incremental import and explicit reconciliation.
- Expose CLI commands, 16 MCP tools, nine Usage views, dated pricing, reminders and an isolated approval gallery.
- Keep legacy reports separate from physical totals. Review uses port 47634 with no implicit history migration.
- Document the [validation evidence](docs/USAGE-VALIDATION.md), [measurements](docs/USAGE-PERFORMANCE.md) and [limits](docs/USAGE-LIMITATIONS.md).

## 0.3.0-alpha.1 · Review build

- Added persistent, owner-scoped sessions, timeout inference, reconnection, event deduplication and opt-in cumulative usage. Existing lease, checkpoint and MCP names remain supported.
- Added an agent registry, session inspector, one-hour timeline, process tree, coordination warnings and resource history windows in Day Shift and Night Shift.
- Added Windows GPU engine and dedicated and shared process memory observations tied to process lifetimes. Missing counters remain unavailable.
- Accelerated literal artifact searches with incremental FTS5 indexing, exact fallback, cursor pagination and bounded private readers. Retained the fast recent-page path.
- Added synthetic before-and-after review, an isolated build target, SDK validation, a scale and contention suite and independently stoppable soak runs.
- Kept the MIT license, public repository, provisional Wave C identity and the Blood 0.0.29 production pin. Documented the [Windows WAL finding](docs/UPSTREAM-CONTRIBUTIONS.md).

## 0.2.0-rc.1 · Owner review

- Moved the official repository to [Caayu/clinical](https://github.com/Caayu/clinical). Existing checkouts can [update their remote](docs/INSTALLATION.md#existing-git-checkouts).
- Renamed the product Clinical. Added US English UI, CLI, documentation and agent instructions.
- Added Vitals, Day Shift, Night Shift, system appearance, inspectors, keyboard navigation, timeline markers and relationship views.
- Added bounded artifact queries, thumbnail windows, text and video previews and side-by-side and slider comparisons.
- Added reversible missing-directory reconciliation, optional report fields, disk activity and uptime.
- Added read-only legacy snapshot import, duplicate server protection, MCP aliases, an offline demo, a comparison gallery and automated regression checks.

## 0.1.0 · Foundation

- Introduced a native Blood CLI, local dashboard and SQLite data store.
- Added project discovery, Git inspection, telemetry, operation handoffs, cooperative scheduling, passive MCP discovery and scoped STDIO tools.
- Added a portable Windows build and disposable integration fixtures.

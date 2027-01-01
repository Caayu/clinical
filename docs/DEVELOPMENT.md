# Development and integration

Use Windows 11 x64, Git, Chrome, Blood 0.0.29 with Visual Studio Clang and Windows SDK, Node.js 24 and npm. The Blood binary uses the installed Windows SQLite library. Inspect native signatures before changing them. Run the following in PowerShell from a full checkout.

```powershell
.\scripts\build.ps1
$env:CLINICAL_PORT='47638'
.\scripts\test.ps1 -Http
node tests/visual.mjs
.\scripts\review.ps1
node tests/gallery.mjs
.\scripts\package.ps1
```

Use an unused port. HTTP integration creates disposable projects and a separate database. The gallery script needs commit 6309ef7 from the main branch to build the comparison UI. Pass -Video to record the optional silent tour with Playwright FFmpeg. Verify generated media before staging any file. The synthetic harness aborts requests outside its fixture origin and treats any candidate API request as a failure. The app can also run entirely offline by opening review/demo.html after `node scripts/demo.mjs`.

For a build beside a running checkout, pass `-Isolated` to build.ps1, test.ps1 and package.ps1. This writes the executable and UI under build/alpha. REVIEW.bat prefers that build when present. Rebuild it after changes. The main executable and any active processes keep running. Run standalone executable tests from build/alpha with a relative path to tests. Keep the portable folder separate from the source tree.

## Where changes belong

- Keep discovery, queue transactions, access checks, MCP scope and persistence in src. See [architecture](ARCHITECTURE.md).
- Keep Win32 interop in native. Provide a test for unsupported counters and a matching Blood declaration.
- Keep view state in ui/src/useDesk.tsx, backend payloads in data.ts and deterministic sample data in demo.ts. Use existing CSS tokens. Verify all three sizes with npm dependencies from the lockfile.
- Preserve the legacy endpoint when introducing a new view. Catalog paging accepts a string offset and limit, capped at 96. The UI requests one extra item to discover the next page. Large responses never enter global state.

## Connect an agent

Use [Claude Code and Gemini JSON](../examples/claude-gemini.json) or the [Codex TOML](../examples/codex.toml) as a snippet. Set an absolute executable path. Use STDIO with `mcp` for read-only tools. A trusted client can pass `mcp --agent studio-1` for its own reports and leases. Set a unique identity per client and keep the default database shared. Read the [operation skill](../skills/clinical-operation/SKILL.md) and [MCP contract](MCP.md).

Call clinical_projects, clinical_operations and clinical_queue. Choose an indexed path. Call clinical_checkpoint with id, project, state, milestone and next. Keep the same id for subsequent progress. Pass pid, model or effort only when known. Use clinical_resume_context for a handoff. The scheduler enforces contention across cooperating clients even when an agent misses a prompt. For timed jobs, prefer the CLI run wrapper. Never add a generic execution tool to MCP.

## Public review

Read [CONTRIBUTING](../CONTRIBUTING.md). Test the built package on a clean database before attaching it anywhere. Screenshots of your own environment and personal database exports are private. Keep the PR focused and include measured limitations.

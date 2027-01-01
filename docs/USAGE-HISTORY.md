# Historical recovery and live collection

See [Usage](USAGE.md) for the isolated environment variables. No age cutoff is imposed. Missing directories are skipped. Preview and import run under your Windows account and require ordinary read access. Never grant additional privileges to recover a protected record.

| Adapter | Default root | Detection |
|---|---|---|
| claude | CLAUDE_CONFIG_DIR or `%USERPROFILE%\.claude` | projects, including nested agent JSONL files |
| codex | CODEX_HOME or `%USERPROFILE%\.codex` | sessions and archived_sessions, rollout-*.jsonl |
| gemini | `%USERPROFILE%\.gemini\tmp` | project chats with session-*.json |
| generic | explicit file or folder | *.usage.jsonl in folder mode |
| Export adapters | explicit JSONL file | select the format by name |

```powershell
.\clinical.exe usage import --preview --adapter codex
.\clinical.exe usage import --preview --adapter claude --profile Studio
.\clinical.exe usage import --preview --adapter generic --path "D:\Exports\atlas.usage.jsonl"
.\clinical.exe usage import --preview --adapter codex --from 1798761600 --to 1798848000
```

Use `clinical profile Studio "D:\Profiles\Studio"` for a named Claude directory. For other profiles specify the exact file or root with `--path` and a stable `--profile`. Do not import one account under changing aliases. `--provider` selects the provider and `--project` matches an explicit project or observed working directory. For cumulative generic reports use a complete stream, then filter queries. Project-filtered generic cumulative input is rejected. Date-filtered generic baselines are conservative.

Inspect each preview's first and last timestamps, candidate sessions and models, paths, project grouping, repeats, incomplete frames and unknown formats. Estimated bytes use 1 KiB per candidate as a planning allowance. Preview deduplicates within a source root in memory. It cannot verify account continuity, truth of provider reports, billing or overlap across roots. It persists no event or cursor. A repeated preview rereads its scope.

After review, `clinical config usage 1` and replace `--preview` with `--confirm` for just the selected sources. With no adapter this includes the three discoverable clients. Rerun the exact command to resume. The importer reads 128 KiB chunks outside the writer transaction, caps a frame at 16 MiB, rejects linked files, commits at most 256 frames or 32 projected reports per batch and keeps a file identity, offset and allowlisted context in the same transaction. Complete JSONL frames can be read without a trailing newline. Incomplete tails wait for completion. A rotated file, shorter file or changed same-size file replays through stable keys. A changed Gemini document replays its message objects. Malformed or oversized frames count as issues. Keep originals for recovery.

`clinical usage watch --adapter codex --confirm` checks for changes roughly every 1.1 seconds plus scan time and pauses for quiet mode. This is a foreground command. It enumerates paths and skips unchanged files. Stop it before retirement. Inspect `usage health`, `usage notes`, `usage reconcile` and `usage config`. Rebuild derived facts and rollups with `usage rebuild` after a rate or local timezone change. This does not reread sources or recover lost originals. See [backup and deletion](USAGE-PRIVACY.md).

## Follow previously imported sources

After confirming each desired default source, run `clinical usage follow --confirm`. This separately opts in to monitoring previously imported Claude Code, Codex and Gemini default sources with accepted records. Confirm the names it returns. The existing server-owned index worker revisits these clients serially during its normal five-second cycle. Collection pauses in quiet mode and resumes on subsequent normal launches of this home. There is no new Windows service, client configuration or scheduled task.

Check `clinical usage config` for the following list. Use `clinical usage follow off` to stop background checks. Disabling capture also clears the list. Re-enabling capture alone does not restore it. Do not run a second foreground watcher on a followed source. Explicit alternate directories and profiles still require independent imports.

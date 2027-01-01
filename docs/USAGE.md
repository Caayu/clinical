# Usage for Windows

Usage is a private, optional ledger. Open **Usage** from the sidebar or press Alt+U. Select **Overview** for activity, input, output, cache, ranked dimensions and local budget warnings. **Projects**, **Operations**, **Agents** and **Models** share the active filters. Select a day in **Calendar** to inspect it. **Events** shows evidence, **Data sources** explains setup and **Reconciliation** lists anomalies and incomplete assignments. The synthetic [walkthrough](media/usage.webm) and local `review/demo.html#demo-usage` need no provider account.

## Select a token type

Use **All tokens** next to the period selector. Choose inclusive or uncached input, output, cache reads, total writes, five-minute or one-hour writes, reasoning, tool tokens or the provider total. Rankings, the leading metric, comparison windows, charts and event values follow this selection. The other totals and prices retain their original meaning. Selecting a counter in Accounting opens matching events. A reported zero stays visible. Missing counters display a dash. Uncached input requires both cache counters.

The same selector is available as `--metric` in the CLI and `metric` in MCP. Values are `tokens`, `input`, `uncached`, `output`, `read`, `write`, `shortWrite`, `longWrite`, `reasoning`, `tool` and `native`. For example, `clinical usage projects --metric read` orders projects by cache reads. Inspect `metricTokens` for the selected count. The existing `tokens` field always holds the normalized total.

## Start with a preview

Extract the portable candidate, open REVIEW.bat and use PowerShell in that folder. These examples target only the review installation.

```powershell
$env:CLINICAL_HOME = Join-Path $env:LOCALAPPDATA 'Clinical-004-Review'
$env:CLINICAL_PORT = '47634'
.\clinical.exe usage config
.\clinical.exe usage import --preview
```

This is a read of structured metadata. Its output includes private paths. Check the [privacy guide](USAGE-PRIVACY.md) before sharing anything. Preview is an estimate, especially for cumulative threads and duplicated archives. A missing value does not mean zero.

Only if you want to retain metadata, enable capture and select one adapter at a time. Replace `claude` with `codex` or `gemini` as needed. Review source and reconciliation counts before enabling another overlapping channel.

```powershell
.\clinical.exe config usage 1
.\clinical.exe usage import --confirm --adapter claude
.\clinical.exe usage health
.\clinical.exe usage reconcile
.\clinical.exe usage notes
.\clinical.exe usage watch --confirm --adapter claude
```

Stop a foreground watcher with Ctrl+C. `clinical config usage 0` disables future ingestion for that home. No provider configuration changes are required. To target a different source, see [history](USAGE-HISTORY.md).

## Ask a specific question

```powershell
.\clinical.exe usage today
.\clinical.exe usage yesterday
.\clinical.exe usage compare
.\clinical.exe usage month
.\clinical.exe usage all
.\clinical.exe usage projects --period yesterday
.\clinical.exe usage operation ATLAS-021
.\clinical.exe usage agents --operation ATLAS-021
.\clinical.exe usage checkpoint --operation ATLAS-021
.\clinical.exe usage models --provider OpenAI
.\clinical.exe usage history --days 30 --grain day
.\clinical.exe usage breakdown --group worktree
.\clinical.exe usage breakdown --group outcome
.\clinical.exe usage distribution --period week
.\clinical.exe usage sources
.\clinical.exe usage coverage
.\clinical.exe usage unassigned
.\clinical.exe usage export --format csv --limit 100 --offset 0
```

Period filters include today, yesterday, week starting Monday, month, year and all. Combine with inclusive `--from` and exclusive `--to` in Unix seconds. Group history by minute, hour, day, week, month, quarter or year. Compare today to yesterday with `compare`. For custom or year-over-year comparisons choose two windows. With no observations there is no defensible growth rate.

Use `--group` or filter directly on workspace, family, project, repo, worktree, branch, operation, task, agent, parentAgent, session, parentSession, client, provider, model, modelVersion, profile, account, effort, source, quality, outcome, kind, attribution or adapter. JSON is the default. Repeat pages with `--offset`, using a fixed end time for stable exports. The CLI defaults to 20 rows with a maximum of 1,000. Screen exports contain the loaded page. Use exact formatting for inspection.

## Learn more

- [Accounting rules](USAGE-ACCOUNTING.md), [architecture](USAGE-ARCHITECTURE.md) and [adapter development](USAGE-ADAPTERS.md)
- [Prices and local budgets](USAGE-PRICING.md), [validation](USAGE-VALIDATION.md), [performance](USAGE-PERFORMANCE.md) and [limits](USAGE-LIMITATIONS.md)

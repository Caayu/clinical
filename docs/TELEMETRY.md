# Reading the instruments

Windows supplies observations. Clients supply declarations. Clinical does not reconstruct provider usage from process counters.

## Units and retention

| Signal | Meaning | When it can be unavailable |
|---|---|---|
| CPU | Change in kernel and user ticks divided by change in total system ticks, in tenths of a percent across all logical processors | First interval, failed process query or changed lifetime |
| RAM | System physical bytes in use or current process working set in bytes | Process access denied |
| GPU | System busiest hardware engine in whole percent. Per-process peak in tenths of a percent | Counter absent, invalid sample, new process or disabled collection |
| VRAM and shared | Dedicated and shared usage counters in bytes | Unsupported driver or missing instance |
| Disk | PhysicalDisk total bytes per second | Counter unavailable |
| Process I/O | Cumulative read and write bytes including non-disk I/O | Protected process or missing API result |
| Clinical | Sum of working sets for processes named clinical.exe, including other local instances | No matching process |

Read [attribution](PROCESS-ATTRIBUTION.md) for the scope and limits. The process-history response normalizes GPU to whole-percent units with a fractional part for plotting. CLI process CPU and GPU fields remain in tenths. Older system GPU readings retain their original meaning. Missing GPU samples serialize as null. Legacy process RAM and I/O fields still use zero as an unavailable sentinel and the UI displays a dash when ambiguous.

Choose a window of 60 seconds, 5 minutes, 30 minutes, 1 hour or 24 hours. The graph uses available timestamps, visible sample peaks and arithmetic means. Default retention is 720 system samples at five-second intervals. Set `clinical config samples 17280` to retain roughly 24 hours at that cadence. Quieter modes and sleep create gaps. The live feed includes the most recent 120 samples. The page loads additional history on demand. Background tabs suspend normal updates.

The monitor keeps one hour at most of process history, also bounded by the oldest system sample. A frame saves up to 64 lifetime-tagged rows for named clients or terminals, positive GPU readings or linked live sessions. These rows are a subset of the full current process snapshot. The detail API returns at most 720 samples per lifetime. Missing history does not imply inactivity.

## Controls

- `clinical config interval 5` sets a 2–60 second cadence.
- `clinical config processGpu 0` suppresses process GPU and memory output. Adapter totals continue. Restarting is unnecessary.
- `clinical config quiet 1` pauses collection and indexing. An active exclusive benchmark on this home also pauses them. The scheduler still runs.
- `clinical config usage 1` enables voluntary reports. It defaults to 0. Disable with `clinical config usage 0`. This changes future writes and preserves existing history.

## Voluntary totals

Use `clinical_report_usage` with an owned session, nonempty source and at least one cumulative value. Provide decimal strings. For example, `{"session":"demo-az-7","source":"client report","input":"1200","tokensOut":"340","cached":"500","reasoning":"90","cost":"0.04","currency":"USD"}`. A new report replaces the session snapshot. Omit unsupported values and send all known totals together. Token fields are nonnegative digit strings up to 15 characters. A reported cost requires a nonnegative decimal and a three-letter uppercase currency code. This is a syntax check only. The UI labels the source and timestamp. It never derives charges, plan balances or reset dates.

## Usage events

Changed legacy snapshots are also archived separately. The [usage ledger](USAGE-ACCOUNTING.md) only includes eligible event evidence. `clinical config usage 1` also allows explicit [imports](USAGE-HISTORY.md) and scoped MCP event ingestion.

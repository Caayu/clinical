# Stability harness

Each run creates a new ignored .local/soak-ID directory containing its own executable, UI, home, database, trace, status and disposable project. Run IDs cannot reuse a directory. Use an unused port and a short ID with lowercase letters, digits and hyphens. The test samples system counters but creates no GPU workload. Only synthetic files, sessions and reservations are used. Keep raw local output private.

## Start and control

From the source checkout on Windows with Node 24 and a built app, run the following in PowerShell. The last argument is optional when the main executable is available. Use a fresh ID and port for each independent run.

```powershell
node tests/soak.mjs run trial 60 47645 build/alpha/clinical.exe
Start-Process -FilePath (Get-Command node.exe).Source -WindowStyle Hidden -ArgumentList 'tests/soak.mjs run day 1440 47646 build/alpha/clinical.exe'
node tests/soak.mjs status day
node tests/soak.mjs summary day
node tests/soak.mjs stop day
```

The stop command creates a marker only in the selected run. It does not send signals to arbitrary process IDs. Wait for the harness to finish its current step and drain its own children. The harness has no login task and does not restart after a reboot. A stale status or recovered trace is not proof of a completed run.

## Workload

Roughly every 20 seconds the harness writes a fixture, starts or reconnects a synthetic client, sends a heartbeat and an identified update, reads telemetry and searches a local report. It cycles explicit disconnects, completion and failure. Every third cycle it requests two GPU leases in the fixture home, checks active versus queued, releases both and runs reconciliation. Every 30 cycles it restarts the server, alternating forced exit and normal stop, then waits for its own prior collectors. A final SQLite quick check runs before shutdown.

Each trace point measures the combined native working sets, handles, threads and CPU delta of only that run's executable. CPU is normalized by logical processors. New process deltas start at zero after restarts. The database size includes WAL and excludes SHM. The event check compares unique step signals to successfully acknowledged updates, independent of timeline pagination. Snapshot measurements occur every third cycle and once at the end. An increase in retained history is expected up to the configured caps. The status file and append-only trace use explicit flushes.

## January 1, 2027

The first one-hour attempt on an earlier registry build ended when Windows restarted. The final valid trace point covered 91 acknowledged updates over about 31 minutes and three server restarts. After boot the status file was unreadable. The trace survived, all 91 step events were present and the disposable database passed quick_check. The review snapshot also passed. This interrupted attempt does not count as the required hour.

A separate clean run on the isolated alpha began at 19:09:12 UTC. Its executable hash matched the isolated release build. Timing and results are tracked independently from the interrupted run and the separate 24-hour test.

The independent day run began at 19:24:10 UTC on the same build, with a different home and port. It is scheduled for 1,440 minutes. Its completion must be verified locally. No 24-hour verdict is claimed.

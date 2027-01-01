# Install Clinical on Windows 11 x64

[Download the portable preview](https://github.com/Caayu/clinical/releases/download/v0.4.0-alpha.1/Clinical-0.4.0-alpha.1-win-x64.zip) or use PowerShell in a new folder. The archive is unsigned. Check the [SHA-256](https://github.com/Caayu/clinical/releases/download/v0.4.0-alpha.1/Clinical-0.4.0-alpha.1-win-x64.zip.sha256) before launching. The public ZIP contains the runtime only. The review gallery and REVIEW.bat are available in the development checkout.

```powershell
$file = 'Clinical-0.4.0-alpha.1-win-x64.zip'
$url = "https://github.com/Caayu/clinical/releases/download/v0.4.0-alpha.1/$file"
curl.exe -fL -o $file $url
if ($LASTEXITCODE) { throw 'Download failed' }
$sum = curl.exe -fsSL "$url.sha256"
if ($LASTEXITCODE -or !($sum -match '^([0-9a-f]{64})  Clinical-0\.4\.0-alpha\.1-win-x64\.zip$')) { throw 'Invalid checksum file' }
if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $Matches[1]) { throw 'Checksum mismatch' }
Expand-Archive -LiteralPath $file -DestinationPath .\Clinical-0.4.0-alpha.1
```

Open the extracted Clinical folder and double-click START-CLINICAL.bat. Usage collection is off by default.

The portable candidate requires modern Windows SQLite with JSON support, Git for repository details and a browser. Extract the entire Clinical-0.4.0-alpha.1-win-x64.zip locally. Keep clinical.exe, ui/dist and scripts together. No administrative rights, machine settings or cloud service are required. PowerShell must allow the local launcher.

- **Private demonstration (review package only)**. Open review/demo.html directly. Synthetic state resets on reload. The file blocks network connections. Only share images of this workspace.
- **Review alongside a previous installation (review package only)**. Double-click REVIEW.bat. The dashboard opens at http://127.0.0.1:47634 and the local comparison gallery opens separately. Review uses %LOCALAPPDATA%\Clinical-004-Review. It does not migrate a previous home or import provider usage. See [Usage](USAGE.md). It tracks new measurements independently. The review queue and reports do not coordinate with the original instance. The real dashboard contains private data. The gallery contains only fictional data.
- **Normal use**. Start START-CLINICAL.bat. The default is http://127.0.0.1:47631. A running legacy panel on the standard port triggers isolated review mode. Closing a tab leaves the service running. Use the CLI stop command with the same home and port.

## New installation

Set CLINICAL_ROOT before first use to choose the initial folder. Otherwise the default is the projects folder in your Windows profile. Run clinical scan to populate a fresh database or update offline changes. Use clinical root to add folders. The dashboard is in American English.

## Upgrade and rollback

Clinical uses %LOCALAPPDATA%\Clinical\clinical.sqlite. The source for migration defaults to %LOCALAPPDATA%\Conductor\conductor.sqlite. The migration reads it through a read-only SQLite online backup, checks integrity and recognized schema, then moves the staged snapshot into place without replacement. A missing source returns code 3. Existing destinations are left untouched. A repeat does not synchronize later changes. Before running other CLI commands on a legacy setup, run migrate or use the launcher.

For final cutover, wait for active jobs to finish, stop the old collectors with their owner's agreement, keep a consistent backup and run `.\clinical.exe migrate` before the first normal start. Point all cooperating clients at the same Clinical database. Check status, projects, queue and a handoff. For rollback, stop Clinical, preserve its data directory and switch clients back to the original untouched installation. New Clinical reports require explicit transfer if needed. Never mix WAL or SHM files from different backups.

CLINICAL_HOME and CLINICAL_PORT select a different data directory and port. Legacy CONDUCTOR_ROOT and CONDUCTOR_PORT are fallbacks. With only CONDUCTOR_HOME defined, ordinary CLI commands access the old database explicitly. Set CLINICAL_HOME as well when testing an import. Never attach a second collector to the old installation.

```powershell
$env:CLINICAL_HOME = Join-Path $env:LOCALAPPDATA 'Clinical-004-Review'
$env:CLINICAL_PORT = '47634'
.\clinical.exe stop
```

## Upgrading a 0.2 or 0.3 workspace

Keep the earlier review homes and ports 47632 and 47633 intact. Review defaults to a separate home on 47634. The import command reads the legacy Conductor source. For a current Clinical database, run `clinical backup` from its existing home, check the snapshot and copy that backup as clinical.sqlite into a **new empty** home before launch. Never copy a live database file by itself or overwrite an existing destination. A copy may contain old reservations. Verify the active scheduler before requesting work.

The first 0.4 open adds usage tables and triggers to the v3 schema. Search can continue during index construction. Trigram acceleration requires FTS5 with contentless delete support. Check `clinical capabilities` and available space. A rollback uses the untouched prior home, with no automatic reconciliation of new records.

## Existing Git checkouts

The official repository is [Caayu/clinical](https://github.com/Caayu/clinical). If your checkout points directly to the previous project address, update the remote once from any linked worktree. Git normally shares this setting across all linked worktrees. Keep a fork's own origin and update its upstream remote instead.

```powershell
git remote -v
git remote set-url origin git@github.com:Caayu/clinical.git
git fetch origin
git remote get-url --push --all origin
```

If you previously set a separate push URL for the same project, update that URL with `git remote set-url --push origin git@github.com:Caayu/clinical.git`. Leave unrelated push destinations intact. Existing folder names, worktrees, branches, databases and MCP paths can stay in place. A repository rename alone requires no application migration.

## Build from source

See [development](DEVELOPMENT.md). A full clone needs the baseline history to regenerate comparisons. The portable ZIP already includes the gallery. No package has been published to a registry.

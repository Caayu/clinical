param([int]$Seconds = 30)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$roles=@{}
$start=@{}
$logical=[Environment]::ProcessorCount
Get-CimInstance Win32_Process -Filter "Name='conductor.exe'" | Where-Object { $_.ExecutablePath -eq "$PWD\conductor.exe" } | ForEach-Object {
    if ($_.CommandLine -match '\b(serve|monitor|watch)\b') {
        $roles[[int]$_.ProcessId]=$Matches[1]
        $start[[int]$_.ProcessId]=(Get-Process -Id $_.ProcessId).CPU
    }
}
$timer=[Diagnostics.Stopwatch]::StartNew()
Start-Sleep -Seconds $Seconds
foreach ($procId in $roles.Keys) {
    $p=Get-Process -Id $procId
    [pscustomobject]@{Role=$roles[$procId];ID=$procId;CPUPercent=[math]::Round(100*($p.CPU-$start[$procId])/$timer.Elapsed.TotalSeconds/$logical,4); WorkingSetMiB=[math]::Round($p.WorkingSet64/1MB,2)}
}

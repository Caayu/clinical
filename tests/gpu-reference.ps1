# Inspect only the GPU processes owned by this test.
param([Parameter(Mandatory=$true)][string]$Ids)
$paths = '\GPU Engine(*)\Utilization Percentage','\GPU Process Memory(*)\Dedicated Usage','\GPU Process Memory(*)\Shared Usage'
$items=(Get-Counter -Counter $paths -MaxSamples 1 -ErrorAction SilentlyContinue).CounterSamples
$results=foreach($processId in ($Ids -split ',')){
    $values=@($items | Where-Object { $_.InstanceName -like "pid_${processId}_*" -and $_.Status -le 1 })
    $use=$values|Where-Object Path -Like '*utilization percentage'|Measure-Object CookedValue -Maximum
    $dedicated=$values|Where-Object Path -Like '*dedicated usage'|Measure-Object CookedValue -Sum
    $shared=$values|Where-Object Path -Like '*shared usage'|Measure-Object CookedValue -Sum
    [pscustomobject]@{gpu=$use.Maximum;vram=$dedicated.Sum;shared=$shared.Sum}
}
ConvertTo-Json -InputObject @($results) -Compress

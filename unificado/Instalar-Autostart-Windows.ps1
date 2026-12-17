$ErrorActionPreference = 'Stop'
$TaskName = 'ARC-OCR'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$Python = Join-Path $Root '.venv-audit\Scripts\python.exe'
$Script = Join-Path $Root 'audit\captcha_solver.py'
if (-not (Test-Path $Python -PathType Leaf)) {
    throw "Python do projeto não encontrado: $Python. Prepare o ambiente seguindo audit\README.md."
}
$Action = New-ScheduledTaskAction -Execute $Python -Argument "-u `"$Script`"" -WorkingDirectory $Root
$Trigger = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
$Settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero)
Register-ScheduledTask -TaskName $TaskName -Action $Action -Trigger $Trigger -Settings $Settings -Description 'OCR local do ARC Bot Completo' -Force | Out-Null
Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
Start-ScheduledTask -TaskName $TaskName
Write-Host "Autostart instalado. Tarefa: $TaskName"
Get-ScheduledTask -TaskName $TaskName

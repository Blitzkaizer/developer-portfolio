# Trigger: Daily at 7:00 PM

# 1. Check for Administrative privileges (required to write to Task Scheduler)
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "This script needs to run as Administrator to register the Task Scheduler job." -ForegroundColor Yellow
    Write-Host "Requesting elevation..." -ForegroundColor Cyan
    Start-Process powershell -Verb RunAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`""
    Exit
}

# 2. Define task variables
$taskName = "DailyAutomatedNewsVideo"
$projectDir = "E:\auto-news-video"

# Start transcript logging if running as Administrator
if ($isAdmin) {
    Start-Transcript -Path (Join-Path $projectDir "registration.log") -Force
}
$pythonPath = Join-Path $projectDir "venv\Scripts\python.exe"
$scriptPath = Join-Path $projectDir "main.py"
$logPath = Join-Path $projectDir "daily_run.log"

# Verify path existence
if (-not (Test-Path $projectDir)) {
    Write-Error "Project directory '$projectDir' does not exist."
    Exit
}

if (-not (Test-Path $pythonPath)) {
    Write-Error "Virtual environment Python executable not found at '$pythonPath'."
    Write-Host "Please make sure you have run the setup and venv creation first."
    Exit
}

if (-not (Test-Path $scriptPath)) {
    Write-Error "Main script not found at '$scriptPath'."
    Exit
}

Write-Host "Registering Scheduled Task: $taskName" -ForegroundColor Cyan
Write-Host "Project Directory: $projectDir"
Write-Host "Schedule: Daily at 7:00 PM"
Write-Host "Execution Path: $pythonPath $scriptPath"

# 3. Create Task Action
# We use pythonw.exe (windowless python executable) and pass --log-to-file to run completely silently
# in the background without popping up any command prompt or PowerShell window.
$pythonwPath = Join-Path $projectDir "venv\Scripts\pythonw.exe"
$actionArg = "`"$scriptPath`" --log-to-file"
$action = New-ScheduledTaskAction -Execute $pythonwPath -Argument $actionArg -WorkingDirectory $projectDir

# 4. Create Task Trigger (7:00 PM Daily)
$trigger = New-ScheduledTaskTrigger -Daily -At "7:00PM"

# 5. Create Task Settings
# Added -WakeToRun to allow waking the PC from sleep to run the task
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -WakeToRun -ExecutionTimeLimit (New-TimeSpan -Hours 2)

# 6. Register Task
try {
    Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Description "Daily automated news gatherer, video editor, and YouTube uploader." -Force
    Write-Host "`nSuccess: Scheduled task '$taskName' has been registered successfully!" -ForegroundColor Green
    Write-Host "It will run daily at 7:00 PM. You can monitor it in the Windows Task Scheduler app." -ForegroundColor Green
    Write-Host "Logs of the run will be saved in: $logPath" -ForegroundColor Green
} catch {
    Write-Error "Failed to register scheduled task: $_"
}

if ($isAdmin) {
    Stop-Transcript
}

Write-Host "`nPress any key to close..."
$null = [Console]::ReadKey()

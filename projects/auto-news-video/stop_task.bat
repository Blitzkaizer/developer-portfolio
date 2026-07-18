@echo off
echo Deleting scheduled task DailyAutomatedNewsVideo...
schtasks /delete /tn "DailyAutomatedNewsVideo" /f
echo Done!
pause

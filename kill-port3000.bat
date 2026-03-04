@echo off
echo Searching for processes using port 3000...
for /f "tokens=5" %%i in ('netstat -ano ^| findstr :3000') do (
    echo Found PID: %%i
    taskkill /PID %%i /F
    echo Killed process with PID: %%i
)
echo Done.

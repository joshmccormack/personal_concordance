@echo off
echo ==========================================
echo   Kill Development Server Ports
echo ==========================================
echo.

:: Default ports - change these if your app uses different ports
set CLIENT_PORT=3000
set SERVER_PORT=5000

echo Killing processes on ports %CLIENT_PORT% and %SERVER_PORT%...
echo.

:: Kill port 3000 (React client)
echo [1/2] Checking port %CLIENT_PORT% (React client)...
set FOUND_3000=0
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :%CLIENT_PORT% ^| findstr LISTENING') do (
    echo         Found process with PID: %%a - Killing...
    taskkill /F /PID %%a >nul 2>&1
    if !errorlevel! equ 0 (
        echo         Successfully killed process %%a
    ) else (
        echo         Failed to kill process %%a (may require admin rights)
    )
    set FOUND_3000=1
)
if %FOUND_3000%==0 echo         No process found on port %CLIENT_PORT%

echo.

:: Kill port 5000 (Node server)
echo [2/2] Checking port %SERVER_PORT% (Node server)...
set FOUND_5000=0
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :%SERVER_PORT% ^| findstr LISTENING') do (
    echo         Found process with PID: %%a - Killing...
    taskkill /F /PID %%a >nul 2>&1
    if !errorlevel! equ 0 (
        echo         Successfully killed process %%a
    ) else (
        echo         Failed to kill process %%a (may require admin rights)
    )
    set FOUND_5000=1
)
if %FOUND_5000%==0 echo         No process found on port %SERVER_PORT%

echo.
echo ==========================================
echo   Cleanup complete!
echo ==========================================
echo.
pause

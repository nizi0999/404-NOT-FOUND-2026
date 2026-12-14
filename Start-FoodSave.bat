
@echo off
cd /d "%~dp0"
set "PY=py -3"
py -3 --version >nul 2>&1
if errorlevel 1 set "PY=python"
%PY% --version >nul 2>&1
if errorlevel 1 (
 echo Python 3 was not found. Opening the app directly.
 start "" "index.html"
 exit /b
)
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8000/"
%PY% -m http.server 8000 --bind 127.0.0.1
pause

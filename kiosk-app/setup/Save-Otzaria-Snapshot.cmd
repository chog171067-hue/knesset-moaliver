@echo off
:: Save a clean snapshot of Otzaria for the kiosk, from the settings of user1.
:: Double-click: asks for administrator permission, closes Otzaria, and saves the snapshot.

net session >nul 2>&1
if errorlevel 1 (
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)

echo.
echo Closing Otzaria...
taskkill /IM otzaria.exe /F >nul 2>&1
timeout /t 3 /nobreak >nul

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Save-AppSnapshot.ps1" -Folder "C:\Users\kiosk-user\AppData\Roaming\otzaria" -Source "C:\Users\user1\AppData\Roaming\otzaria"

echo.
echo Done. Press any key to close this window.
pause >nul

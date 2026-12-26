@echo off
rem Starts the backend and the website in two windows. Close the windows to stop.
start "A2 backend" cmd /k "cd /d "%~dp0a2-api" && dotnet run"
start "A2 website" cmd /k "cd /d "%~dp0a2-prep" && npm run dev"
echo Open http://localhost:3000 when both windows are ready.

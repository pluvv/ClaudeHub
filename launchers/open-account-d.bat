@echo off
setlocal
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if exist "%CHROME%" (
  start "" "%CHROME%" --profile-directory="Profile 3" "https://claude.ai/new"
) else (
  echo Google Chrome was not found. Opening Claude.ai in your default browser instead.
  start "" "https://claude.ai/new"
)
endlocal

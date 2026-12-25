@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Quality-Check.ps1" %*
exit /b %ERRORLEVEL%

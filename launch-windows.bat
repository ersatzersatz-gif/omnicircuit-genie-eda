@echo off
title OmniCircuit Genie: Universal Purpose-to-Hardware EDA
cd /d "%~dp0"
where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    python server.py
) else (
    start "" "%~dp0index.html"
)

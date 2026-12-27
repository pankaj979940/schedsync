@echo off
title SchedSync - Team ERROR 404 (DreamSpark Hackathon)
echo ===================================================
echo   SchedSync - Adaptive Routine Planner Launcher
echo   Team ERROR 404 | DreamSpark Hackathon
echo ===================================================
echo.

set "VENV_PY=%~dp0backend\.venv\Scripts\python.exe"
if exist "%VENV_PY%" (
    echo [1/2] Starting FastAPI Backend (venv) on http://127.0.0.1:8000 ...
    start "SchedSync Backend" cmd /k "cd /d %~dp0backend && "%VENV_PY%" -m uvicorn main:app --reload --port 8000"
) else (
    where python >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo [1/2] Starting FastAPI Backend on http://127.0.0.1:8000 ...
        start "SchedSync Backend" cmd /k "cd /d %~dp0backend && python -m uvicorn main:app --reload --port 8000"
    ) else (
        echo [!] Python not found on PATH.
        echo     Frontend will still run using its built-in Interactive Demo Engine!
        echo     Install Python 3.10+ to enable FastAPI + live Gemini Vision OCR.
    )
)

echo [2/2] Starting React + Vite Frontend on http://localhost:5173 ...
start "SchedSync Frontend" cmd /k "cd /d %~dp0frontend && npm.cmd run dev"

echo.
echo Open http://localhost:5173 in your browser.
pause

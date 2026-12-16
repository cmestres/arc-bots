@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
if errorlevel 1 exit /b 1

if not exist ".venv-audit\Scripts\python.exe" (
    echo Python do projeto nao encontrado.
    echo Prepare o ambiente seguindo audit\README.md e tente novamente.
    set "ARC_OCR_RC=1"
    goto fim
)

".venv-audit\Scripts\python.exe" "audit\iniciar_ocr.py"
set "ARC_OCR_RC=%ERRORLEVEL%"

:fim
if /i not "%~1"=="--sem-pausa" pause
exit /b %ARC_OCR_RC%

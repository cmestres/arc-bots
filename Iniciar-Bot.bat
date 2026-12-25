@echo off
setlocal EnableExtensions
cd /d "%~dp0"

rem 1) Cliques e teclas fisicos (AutoHotkey v2)
set "AHK="
for %%P in (
  "%ProgramFiles%\AutoHotkey\v2\AutoHotkey64.exe"
  "%ProgramFiles%\AutoHotkey\v2\AutoHotkey.exe"
  "%ProgramFiles(x86)%\AutoHotkey\v2\AutoHotkey64.exe"
  "%ProgramFiles(x86)%\AutoHotkey\v2\AutoHotkey.exe"
  "%LOCALAPPDATA%\Programs\AutoHotkey\v2\AutoHotkey64.exe"
  "%LOCALAPPDATA%\Programs\AutoHotkey\v2\AutoHotkey.exe"
) do if not defined AHK if exist "%%~P" set "AHK=%%~P"
if not defined AHK (
  echo [AVISO] AutoHotkey v2 nao encontrado. Instale em https://www.autohotkey.com/ e rode este arquivo de novo.
) else if exist "arc-hardening\arc-cliques.ahk" (
  start "" "%AHK%" "%~dp0arc-hardening\arc-cliques.ahk"
  echo [OK] arc-cliques.ahk iniciado.
) else (
  echo [AVISO] arc-hardening\arc-cliques.ahk nao encontrado.
)

rem 2) OCR local (opcional para resolver CAPTCHA sozinho)
curl.exe -sf -m 2 http://127.0.0.1:8765/health >nul 2>&1
if not errorlevel 1 (
  echo [OK] OCR local ja esta rodando em 127.0.0.1:8765.
) else if exist ".venv-audit\Scripts\python.exe" (
  start "" /min cmd /c ""%~dp0Iniciar-OCR.bat" --sem-pausa"
  echo [OK] Iniciando OCR local em segundo plano...
) else (
  echo [AVISO] OCR nao iniciado: prepare .venv-audit na primeira vez:
  echo   py -3.12 -m venv .venv-audit
  echo   .venv-audit\Scripts\python.exe -m pip install -r audit\requirements-lock.txt
)

endlocal

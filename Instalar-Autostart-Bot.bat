@echo off
setlocal EnableExtensions
set "ALVO=%~dp0Iniciar-Bot.bat"
set "PASTA=%~dp0"
set "ATALHO=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\ARC Bot.lnk"

powershell -NoProfile -ExecutionPolicy Bypass -Command "$w = New-Object -ComObject WScript.Shell; $s = $w.CreateShortcut($env:ATALHO); $s.TargetPath = $env:ALVO; $s.WorkingDirectory = $env:PASTA; $s.WindowStyle = 7; $s.Description = 'ARC Bot - AHK + OCR'; $s.Save()"
if errorlevel 1 (
  echo [ERRO] Nao consegui criar o atalho de inicializacao.
  if /i not "%~1"=="--sem-pausa" pause
  exit /b 1
)
echo [OK] Atalho criado em:
echo   %ATALHO%
echo Ao entrar no Windows, o ARC Bot inicia o arc-cliques.ahk e o OCR local.
if /i not "%~1"=="--sem-pausa" pause

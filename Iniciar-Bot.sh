#!/usr/bin/env sh
# Linux: inicia os cliques fisicos (xdotool/ydotool) e o OCR local, se ainda nao estiverem rodando.
set -eu
cd "$(dirname "$0")"
ROOT=$(pwd)

PYTHON="$ROOT/.venv-audit/bin/python"
[ -x "$PYTHON" ] || PYTHON=$(command -v python3 || true)

# 1) Cliques e teclas fisicas (127.0.0.1:8766), equivalem ao arc-cliques.ahk do Windows.
if curl -sf -m 2 http://127.0.0.1:8766/ping >/dev/null 2>&1; then
    echo "[OK] Cliques fisicos ja estao rodando em 127.0.0.1:8766."
elif command -v xdotool >/dev/null 2>&1 || command -v ydotool >/dev/null 2>&1; then
    mkdir -p arc-hardening/.runtime
    nohup "$PYTHON" arc-hardening/arc-cliques-linux.py >>arc-hardening/.runtime/cliques-out.log 2>&1 &
    sleep 0.6
    if curl -sf -m 2 http://127.0.0.1:8766/ping >/dev/null 2>&1; then
        echo "[OK] Cliques fisicos (Linux) iniciados em 127.0.0.1:8766."
    else
        echo "[AVISO] Cliques fisicos nao responderam; veja arc-hardening/.runtime/cliques-out.log"
    fi
else
    echo "[AVISO] xdotool/ydotool nao encontrado; o bot vai usar cliques sinteticos."
    echo "  X11: sudo apt install xdotool"
    echo "  Wayland: instale o ydotool ou abra o Chrome com --ozone-platform=x11"
fi

# 2) OCR local (opcional para resolver CAPTCHA sozinho).
if curl -sf -m 2 http://127.0.0.1:8765/health >/dev/null 2>&1; then
    echo "[OK] OCR local ja esta rodando em 127.0.0.1:8765."
elif [ -x ".venv-audit/bin/python" ]; then
    ./.venv-audit/bin/python audit/iniciar_ocr.py
else
    echo "[AVISO] OCR nao iniciado: prepare .venv-audit na primeira vez:"
    echo "  python3.12 -m venv .venv-audit"
    echo "  .venv-audit/bin/python -m pip install -r audit/requirements-lock.txt"
fi

#!/usr/bin/env sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
PYTHON="$ROOT/.venv-audit/bin/python"
if [ ! -x "$PYTHON" ]; then
    echo "Python do projeto não encontrado: $PYTHON" >&2
    exit 1
fi
UNIT_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user"
mkdir -p "$UNIT_DIR"
UNIT="$UNIT_DIR/arc-ocr.service"
cat > "$UNIT" <<EOF
[Unit]
Description=ARC OCR local

[Service]
Type=simple
WorkingDirectory=$ROOT
ExecStart="$PYTHON" -u "$ROOT/audit/captcha_solver.py"
Restart=on-failure
RestartSec=3

[Install]
WantedBy=default.target
EOF
systemctl --user daemon-reload
systemctl --user enable --now arc-ocr.service
printf 'Autostart instalado em %s\n' "$UNIT"
systemctl --user --no-pager status arc-ocr.service

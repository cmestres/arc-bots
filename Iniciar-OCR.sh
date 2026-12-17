#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"

PYTHON=".venv-audit/bin/python"
if [ ! -x "$PYTHON" ]; then
    echo "Python do projeto não encontrado. Prepare o ambiente seguindo audit/README.md." >&2
    exit 1
fi

exec "$PYTHON" audit/iniciar_ocr.py

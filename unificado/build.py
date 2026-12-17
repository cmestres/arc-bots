#!/usr/bin/env python3
"""Gera o userscript único a partir dos módulos Bot, Observador, Alerta de Chat e integração."""
from __future__ import annotations

import argparse
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "ARC-Bot-Completo.user.js"


def module_source(path: Path) -> str:
    source = path.read_text(encoding="utf-8")
    return re.sub(r"\A// ==UserScript==.*?// ==/UserScript==\s*", "", source, flags=re.S).strip()


def build() -> str:
    bot = module_source(ROOT / "ARC-Bot-de-Chefes.user.js")
    observer = module_source(ROOT / "audit/ARC-Observador-Captcha.user.js")
    chat = module_source(ROOT / "ARC-Alerta-de-Chat.user.js")
    integration = (ROOT / "unificado/integracao.js").read_text(encoding="utf-8").strip()
    match = re.search(r"const VERSAO = '([^']+)'", integration)
    if not match:
        raise RuntimeError("Versão unificada não encontrada em unificado/integracao.js.")
    version = match.group(1)
    metadata = f"""// ==UserScript==
// @name         ARC - Bot Completo
// @namespace    arc-bot-completo
// @version      {version}
// @description  Bot de Chefes, Observador de CAPTCHA e Alerta de Chat em um único painel, com OCR local.
// @match        *://arcmmo.com/*
// @match        *://*.arcmmo.com/*
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        unsafeWindow
// @connect      ntfy.sh
// @connect      127.0.0.1
// @run-at       document-idle
// ==/UserScript=="""
    return metadata + "\n\n" + bot + "\n\n" + observer + "\n\n" + chat + "\n\n" + integration + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Não grava; falha se o arquivo gerado estiver desatualizado.")
    args = parser.parse_args()
    generated = build()
    if args.check:
        if not OUTPUT.is_file() or OUTPUT.read_text(encoding="utf-8") != generated:
            parser.error("ARC-Bot-Completo.user.js desatualizado; execute python3 unificado/build.py.")
        print("Userscript unificado atualizado.")
        return 0
    OUTPUT.write_text(generated, encoding="utf-8")
    print(f"Gerado: {OUTPUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

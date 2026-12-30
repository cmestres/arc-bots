#!/usr/bin/env python3
"""Gera o userscript único com modos, OCR, Alerta de Chat e painel compartilhado."""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "ARC-Bot-Completo.user.js"


def module_source(path: Path) -> str:
    source = path.read_text(encoding="utf-8")
    return re.sub(r"\A// ==UserScript==.*?// ==/UserScript==\s*", "", source, flags=re.S).strip()


def build() -> str:
    ponte = (ROOT / "unificado/ponte-ahk.js").read_text(encoding="utf-8").strip()
    gravacao = (ROOT / "unificado/gravacao.js").read_text(encoding="utf-8").strip()
    dg_modelo = (ROOT / "unificado/dg-modelo.js").read_text(encoding="utf-8").strip()
    embutidos = []
    for arquivo in sorted((ROOT / "modelos-dg").glob("*.json")):
        dados = json.loads(arquivo.read_text(encoding="utf-8"))
        if dados.get("formato") != "arc-dg-modelo-v1":
            raise RuntimeError(f"{arquivo.name}: não é um modelo arc-dg-modelo-v1")
        embutidos.append(dados)
    modelos = ("globalThis.ARC_DG_MODELOS_EMBUTIDOS = "
               + json.dumps(embutidos, ensure_ascii=False, separators=(",", ":")) + ";\n" + dg_modelo)
    aprendizado = (ROOT / "unificado/aprendizado.js").read_text(encoding="utf-8").strip()
    painel = (ROOT / "unificado/painel.js").read_text(encoding="utf-8").strip()
    bot = module_source(ROOT / "ARC-Bot-de-Chefes.user.js")
    observer = module_source(ROOT / "audit/ARC-Observador-Captcha.user.js")
    preparo = (ROOT / "unificado/builds.js").read_text(encoding="utf-8").strip()
    farm = (ROOT / "unificado/farm.js").read_text(encoding="utf-8").strip()
    leveling = module_source(ROOT / "ARC-Bot-de-Upar.user.js")
    hook = "async function distribuirHabilidades() {"
    if leveling.count(hook) != 1:
        raise RuntimeError("Entrada de distribuição não encontrada")
    leveling = leveling.replace(hook, hook + """
        if (RT) {
            if (RT.config.presetFarm === 'manual') return false;
            return globalThis.ARCCompletoFarm.executar({rt:RT,txt,visivel,espera,log,abrirAba,nivel,tier});
        }""")
    dungeon = module_source(ROOT / "ARC-Bot-de-Dungeons.user.js")
    dg_grupo = (ROOT / "unificado/dg-grupo.js").read_text(encoding="utf-8").strip()
    runtime = (ROOT / "unificado/runtime.js").read_text(encoding="utf-8").strip()
    modes = (ROOT / "unificado/modos.js").read_text(encoding="utf-8").strip()
    chat = module_source(ROOT / "ARC-Alerta-de-Chat.user.js")
    integration = (ROOT / "unificado/integracao.js").read_text(encoding="utf-8").strip()
    fishing = (ROOT / "unificado/pesca.js").read_text(encoding="utf-8").strip()
    mining = (ROOT / "unificado/mineracao.js").read_text(encoding="utf-8").strip()
    pursuit = (ROOT / "unificado/perseguicao.js").read_text(encoding="utf-8").strip()
    notifications = (ROOT / "unificado/notificacoes.js").read_text(encoding="utf-8").strip()
    background = (ROOT / "unificado/segundo-plano.js").read_text(encoding="utf-8").strip()
    match = re.search(r"const VERSAO = '([^']+)'", integration)
    if not match:
        raise RuntimeError("Versão unificada não encontrada em unificado/integracao.js.")
    version = match.group(1)
    metadata = f"""// ==UserScript==
// @name         ARC - Bot Completo
// @namespace    arc-bot-completo
// @version      {version}
// @description  Upar, sobrevivência, chefes, dungeons, pesca, mineração, rotina, alertas de chat e OCR local em um único painel.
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
    normal = "\n\n".join([runtime, painel, bot, farm, preparo, leveling, modelos, dungeon, dg_grupo, observer, chat, fishing, mining, pursuit, notifications, background, modes, integration])
    # O gravador é exclusivo. Nenhum temporizador do bot roda durante uma partida manual.
    return (metadata + "\n\n" + ponte + "\n\n\nif (sessionStorage.getItem('arcAprendizadoAtivo') === '1' || localStorage.getItem('arcDgMapeandoV1') === '1') {\n"
            + modelos + "\n\n" + aprendizado + "\n} else if (sessionStorage.getItem('arcAprendizadoAtivo') === 'rotina') {\n"
            + gravacao + "\n} else {\n" + normal + "\n}\n")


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

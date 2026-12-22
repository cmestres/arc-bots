import json
import shutil
import sys
from pathlib import Path

SUBS = [
    ("arcCompletoModosV1", "vtModosV1"),
    ("arcCompletoDiarioV1", "vtDiarioV1"),
    ("arcCompletoFarmPocoesV1", "vtFarmPocoesV1"),
    ("arcCompletoAgendaRetomar", "vtAgendaRetomar"),
    ("arcCompletoHook", "vtHook"),
    ("ARCCompletoRuntime", "VTRuntime"),
    ("arcAprendizadoAtivo", "vtAprendizadoAtivo"),
    ("arcAprendizadoAjudaV1", "vtAjudaV1"),
    ("arcAuditoriaCaptchaRun", "vtCaptchaRun"),
    ("arcBotChefesIgnorados", "vtChefesIgnorados"),
    ("arcBotCfg", "vtCfg"),
    ("arcBotPos", "vtPos"),
    ("arcBotMiniPos", "vtMiniPos"),
    ("arcBotMiniAlpha", "vtMiniAlpha"),
    ("arcBotMin", "vtMin"),
    ("arc_dgbot_cfg_v1", "vt_dg_cfg_v1"),
    ("arc_dgbot_estado_v1", "vt_dg_estado_v1"),
    ("arcChefesDungeonV1", "vtDungeonV1"),
    ("arcPepitaFaseV1", "vtPepitaFaseV1"),
    ("arcUpCfg", "vtUpCfg"),
    ("arcbot", "vtbox"),
    ("arcBot", "vtBox"),
    ("arcCompleto", "vtRuntime"),
    ("arcUp", "vtUp"),
    ("arcDg", "vtDg"),
    ("arcChefes", "vtBoss"),
    ("arcPepita", "vtOre"),
    ("arcAprendizado", "vtLearn"),
    ("arcAuditoria", "vtAudit"),
]

ROOT = Path(__file__).resolve().parent
EXT = ROOT / "arc-hardening"
ALVO = ROOT / "ARC-Bot-Completo.user.js"
SHIM = EXT / "gm-shim.js"
HUM = EXT / "humanizador.js"
SAIDA = EXT / "vtbox.js"


def validar_extensao():
    for nome in ("manifest.json", "bridge.js", "background.js"):
        if not (EXT / nome).is_file():
            sys.exit(f"Falta {EXT / nome}. O bundle foi preservado.")

    manifest = json.loads((EXT / "manifest.json").read_text(encoding="utf-8"))
    scripts = manifest.get("content_scripts", [])
    if (manifest.get("background", {}).get("service_worker") != "background.js"
            or not any("bridge.js" in s.get("js", []) and s.get("world") == "ISOLATED"
                       and s.get("run_at") == "document_start" for s in scripts)
            or not any("vtbox.js" in s.get("js", []) and s.get("world") == "MAIN"
                       for s in scripts)
            or any("gm-shim.js" in s.get("js", []) for s in scripts)
            or "http://127.0.0.1:8765/*" not in manifest.get("host_permissions", [])):
        sys.exit("Manifest incompatível com a ponte do OCR. O bundle foi preservado.")


def gerar():
    validar_extensao()
    shim = SHIM.read_text(encoding="utf-8")
    if "return consultarSaude(opts);" not in shim:
        sys.exit("Shim sem a ponte de saúde do OCR. O bundle foi preservado.")
    txt = ALVO.read_text(encoding="utf-8")
    for a, b in SUBS:
        txt = txt.replace(a, b)

    # O shim entra no bundle uma única vez. A ponte e o worker ficam separados.
    m1 = txt.index("// ==UserScript==")
    m2 = txt.index("// ==/UserScript==") + len("// ==/UserScript==")
    cab = txt[m1:m2].replace("3.43.0", "3.43.1")
    corpo = txt[:m1] + txt[m2:]
    out = "\n".join((cab, shim, corpo, HUM.read_text(encoding="utf-8")))
    shutil.copy(ALVO, ALVO.with_suffix(".js.bak"))
    SAIDA.write_text(out, encoding="utf-8")
    print("Gerado", SAIDA)


if __name__ == "__main__":
    gerar()

import json
import re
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
    ("arcDiariasDiaV1", "vtDiariasDiaV1"),
    ("arcMineracaoContagemV1", "vtMineracaoContagemV1"),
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
CONTADOR = ROOT / "vtbox.version"
# De onde o Tampermonkey busca as próximas versões do bundle.
URL_ATUALIZACAO = "https://raw.githubusercontent.com/cmestres/arc-bots/hardening/arc-hardening/vtbox.js"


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


def ler_versao_atual():
    if CONTADOR.is_file():
        return CONTADOR.read_text(encoding="ascii").strip()
    # O último bundle vem primeiro para a versão não voltar atrás:
    # o Tampermonkey não atualiza para um número menor.
    for fonte in (SAIDA, ALVO):
        if not fonte.is_file():
            continue
        m = re.search(r"(?m)^//[ \t]+@version[ \t]+(\S+)", fonte.read_text(encoding="utf-8"))
        if m:
            print(f"Aviso: {CONTADOR.name} não existe. Será criado a partir da versão "
                  f"{m[1]}, lida de {fonte.name}.")
            return m[1]
    sys.exit(f"{CONTADOR.name} não existe e nenhuma versão base foi encontrada. "
             "Crie o arquivo com um número como 3.43.0.")


def gerar():
    validar_extensao()
    # A criação exclusiva impede dois builds de reservarem o mesmo número.
    reserva = CONTADOR.with_suffix(".version.tmp")
    temporario = SAIDA.with_suffix(".js.tmp")
    try:
        arquivo = reserva.open("x", encoding="ascii")
    except FileExistsError:
        sys.exit(f"Contador ocupado: {reserva}")
    try:
        with arquivo:
            atual = ler_versao_atual()
            if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", atual):
                sys.exit(f"Versão base inválida: {atual!r}. Confira {CONTADOR}")
            base, patch = atual.rsplit(".", 1)
            VERSAO = f"{base}.{int(patch) + 1}"
            out = montar_bundle(VERSAO)
            arquivo.write(VERSAO + "\n")
        shutil.copy(ALVO, ALVO.with_suffix(".js.bak"))
        destino = temporario.open("x", encoding="utf-8")
        try:
            with destino:
                destino.write(out)
            temporario.replace(SAIDA)
        finally:
            temporario.unlink(missing_ok=True)
    except BaseException:
        reserva.unlink(missing_ok=True)
        raise
    reserva.replace(CONTADOR)
    print("Gerado", SAIDA, VERSAO)


def montar_bundle(VERSAO):
    shim = SHIM.read_text(encoding="utf-8")
    if "consultarPonte(opts)" not in shim:
        sys.exit("Shim sem a ponte do service worker. O bundle foi preservado.")
    shim, n_gminfo = re.subn(
        r"(window\.GM_info = \{ script: \{ name: 'vtbox', version: ')[^'\n]+(?=')",
        rf"\g<1>{VERSAO}",
        shim,
    )
    txt = ALVO.read_text(encoding="utf-8")
    for a, b in SUBS:
        txt = txt.replace(a, b)

    # O shim entra no bundle uma única vez. A ponte e o worker ficam separados.
    m1 = txt.index("// ==UserScript==")
    m2 = txt.index("// ==/UserScript==") + len("// ==/UserScript==")
    cab, n_cab = re.subn(
        r"(?m)^(//[ \t]+@version[ \t]+)\S+",
        rf"\g<1>{VERSAO}"
        f"\n// @updateURL    {URL_ATUALIZACAO}"
        f"\n// @downloadURL  {URL_ATUALIZACAO}",
        txt[m1:m2],
    )
    # Os demais módulos têm suas próprias constantes VERSAO.
    corpo, n_painel = re.subn(
        r"const VERSAO = '[^'\n]+';(?=\s+const CONTROLES_OCULTOS\b)",
        f"const VERSAO = '{VERSAO}';",
        txt[:m1] + txt[m2:],
    )
    if n_cab != 1 or n_painel != 1 or n_gminfo != 1:
        sys.exit("Versão do cabeçalho, do painel ou do GM_info ausente ou duplicada. Bundle preservado.")
    return "\n".join((cab, shim, corpo, HUM.read_text(encoding="utf-8")))


if __name__ == "__main__":
    gerar()

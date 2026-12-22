import os, shutil, sys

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

ALVO = "ARC-Bot-Completo.user.js"
SHIM = "arc-hardening/gm-shim.js"
HUM = "arc-hardening/humanizador.js"
SAIDA = "arc-hardening/vtbox.js"

for p in (ALVO, SHIM, HUM):
    if not os.path.exists(p):
        sys.exit("Nao achei " + p)

shutil.copy(ALVO, ALVO + ".bak")
txt = open(ALVO, encoding="utf-8").read()
for a, b in SUBS:
    txt = txt.replace(a, b)

out = open(SHIM, encoding="utf-8").read() + "\n"
out += txt + "\n"
out += open(HUM, encoding="utf-8").read()
open(SAIDA, "w", encoding="utf-8").write(out)
print("Gerado " + SAIDA)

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
if not os.path.exists(ALVO):
    sys.exit("Nao achei " + ALVO + " nesta pasta.")
shutil.copy(ALVO, ALVO + ".bak")
txt = open(ALVO, encoding="utf-8").read()
for a, b in SUBS:
    txt = txt.replace(a, b)
open(ALVO, "w", encoding="utf-8").write(txt)
print("Pronto. Backup em " + ALVO + ".bak")

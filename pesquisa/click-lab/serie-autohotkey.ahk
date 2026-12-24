; Click Lab - serie de teste do AutoHotkey (v2).
; Clica apenas enquanto a janela ativa for a do Click Lab; caso contrario, para.
; 1. Abra index.html no Chrome e selecione a origem "AutoHotkey".
; 2. Deixe o cursor parado sobre "Alvo de teste" e pressione F8.
; F9 interrompe a serie. Intervalo e metodo fixos, para a serie ser reproduzivel.
#Requires AutoHotkey v2.0
#SingleInstance Force
SetTitleMatchMode 1
global parar := false

F8:: {
    global parar := false
    Loop 35 {
        if parar || !WinActive("Click Lab ahk_exe chrome.exe") {
            MsgBox "Serie interrompida no clique " A_Index "."
            return
        }
        SendInput "{Click}"
        Sleep 500
    }
    MsgBox "Serie concluida: 35 cliques."
}

F9:: {
    global parar := true
}

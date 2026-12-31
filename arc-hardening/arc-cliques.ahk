#Requires AutoHotkey v2.0
#SingleInstance Force
; ARC vtbox - ponte de cliques e teclas fisicas via HTTP local.
; Deixe este script rodando junto do jogo. A vtbox usa http://127.0.0.1:8766:
;   GET  /ping -> {"ok":true,"dpiScale":1.25}
;   POST /acao -> corpo "C|x|y|titulo" (clique esquerdo), "R|x|y|titulo" (direito),
;                 "K|vk|titulo" (tecla), "D|vk|titulo" (keydown), "U|vk|titulo" (keyup)
; x/y sao pixels fisicos da tela virtual; vk e o codigo virtual da tecla.

SetTitleMatchMode(2)
try DllCall("SetProcessDpiAwarenessContext", "Ptr", -4)
try DllCall("SetThreadDpiAwarenessContext", "Ptr", -4)

global PORTA := 8766
global gListen := 0
global gWsa := 0
global gPresas := Map()
global gMaxAtraso := 600

IniciarServidor()
OnExit(Encerrar)

loop {
    cliente := DllCall("ws2_32\accept", "Ptr", gListen, "Ptr", 0, "Ptr", 0, "Ptr")
    if (cliente = -1 || cliente = 0xFFFFFFFFFFFFFFFF)
        continue
    try Atender(cliente)
    catch {
    }
    DllCall("ws2_32\closesocket", "Ptr", cliente)
}

IniciarServidor() {
    global PORTA, gListen, gWsa
    gWsa := Buffer(408, 0)
    if (DllCall("ws2_32\WSAStartup", "UShort", 0x0202, "Ptr", gWsa.Ptr) != 0)
        throw Error("WSAStartup falhou")
    gListen := DllCall("ws2_32\socket", "Int", 2, "Int", 1, "Int", 6, "Ptr")
    if (gListen = -1 || gListen = 0xFFFFFFFFFFFFFFFF)
        throw Error("socket falhou")
    opcao := Buffer(4, 0)
    NumPut("Int", 1, opcao, 0)
    DllCall("ws2_32\setsockopt", "Ptr", gListen, "Int", 1, "Int", 2, "Ptr", opcao.Ptr, "Int", 4)
    endereco := Buffer(16, 0)
    NumPut("UShort", 2, endereco, 0)
    portaRede := ((PORTA & 0xFF) << 8) | ((PORTA >> 8) & 0xFF)
    NumPut("UShort", portaRede, endereco, 2)
    NumPut("UInt", 0x0100007F, endereco, 4)
    if (DllCall("ws2_32\bind", "Ptr", gListen, "Ptr", endereco.Ptr, "Int", 16) != 0)
        throw Error("bind falhou na porta " . PORTA)
    if (DllCall("ws2_32\listen", "Ptr", gListen, "Int", 8) != 0)
        throw Error("listen falhou")
}

Encerrar(*) {
    global gListen, gWsa
    ; 3.44.0: solta qualquer tecla que o bot tenha deixado pressionada antes de sair.
    try SoltarTodas()
    try {
        if (gListen)
            DllCall("ws2_32\closesocket", "Ptr", gListen)
    }
    try DllCall("ws2_32\WSACleanup")
}

AgoraMs() {
    b := Buffer(8, 0)
    DllCall("GetSystemTimeAsFileTime", "Ptr", b.Ptr)
    return NumGet(b, "Int64") // 10000 - 11644473600000
}

SoltarTodas() {
    global gPresas
    ok := true
    ; 3.44.2: so tira da lista a tecla cuja liberacao o SendInput confirmou; a que falhar fica pendente.
    for vk, ativa in gPresas {
        if (TeclaFisica(vk, false))
            gPresas.Delete(vk)
        else
            ok := false
    }
    return ok
}

Atender(cliente) {
    req := LerRequisicao(cliente)
    if (req = "") {
        EnviarResposta(cliente, 400, "ERRO")
        return
    }
    fimCab := InStr(req, "`r`n`r`n")
    cab := fimCab ? SubStr(req, 1, fimCab - 1) : req
    linha := StrSplit(cab, "`r`n")[1]
    partes := StrSplit(linha, " ")
    metodo := partes.Length >= 1 ? partes[1] : ""
    caminho := partes.Length >= 2 ? partes[2] : ""
    if (metodo = "OPTIONS") {
        EnviarResposta(cliente, 204, "")
        return
    }
    if (metodo = "GET" && caminho = "/ping") {
        EnviarResposta(cliente, 200, '{"ok":true,"dpiScale":' . EscalaDpi() . '}')
        return
    }
    if (metodo = "POST" && caminho = "/acao") {
        corpo := fimCab ? Trim(SubStr(req, fimCab + 4), " `t`r`n") : ""
        ok := ExecutarComando(corpo)
        EnviarResposta(cliente, ok ? 200 : 400, ok ? "OK" : "ERRO")
        return
    }
    EnviarResposta(cliente, 404, "NAO")
}

LerRequisicao(cliente) {
    buf := Buffer(8192, 0)
    req := ""
    total := 0
    fimCab := 0
    tamCorpo := 0
    loop 16 {
        n := DllCall("ws2_32\recv", "Ptr", cliente, "Ptr", buf.Ptr, "Int", 8192, "Int", 0, "Int")
        if (n <= 0)
            break
        req .= StrGet(buf, n, "UTF-8")
        total += n
        if (!fimCab) {
            fimCab := InStr(req, "`r`n`r`n")
            if (fimCab) {
                cab := SubStr(req, 1, fimCab - 1)
                if RegExMatch(cab, "im)^Content-Length:\s*(\d+)", &m)
                    tamCorpo := m[1] + 0
            }
        }
        if (fimCab && total >= fimCab + 3 + tamCorpo)
            break
    }
    return req
}

EscalaDpi() {
    d := 0
    try d := DllCall("GetDpiForSystem", "UInt")
    if (d < 96)
        d := A_ScreenDPI
    if (d < 96)
        d := 96
    return Round(d / 96, 4)
}

ExecutarComando(corpo) {
    global gPresas, gMaxAtraso
    partes := StrSplit(corpo, "|")
    if (partes.Length < 2)
        return false
    ; 3.44.0: ultimo campo e o horario (ms epoch) enviado pela ponte. Comando atrasado
    ; (fila/IPC lento) nao pode ativar a janela nem clicar/digitar em outro lugar.
    ts := 0
    if (partes.Length >= 3) {
        talvez := Trim(partes[partes.Length])
        if (talvez != "" && IsNumber(talvez) && talvez + 0 > 1000000000000) {
            ts := talvez + 0
            partes.Pop()
        }
    }
    if (partes.Length < 2)
        return false
    cmd := partes[1]
    if (cmd = "C" || cmd = "R") {
        if (partes.Length < 3 || ts && (AgoraMs() - ts > gMaxAtraso || ts - AgoraMs() > 5000))
            return false
        x := partes[2] + 0
        y := partes[3] + 0
        if (!DestinoValido(x, y))
            return false
        titulo := partes.Length >= 4 ? partes[4] : ""
        if (!AtivarJanela(titulo))
            return false
        return CliqueFisico(x, y, cmd)
    }
    if (cmd = "K" || cmd = "D" || cmd = "U") {
        if (partes.Length < 3)
            return false
        vk := partes[2] + 0
        if (vk <= 0 || vk > 255)
            return false
        titulo := partes.Length >= 3 ? partes[3] : ""
        if (cmd = "U") {
            ; 3.44.0: keyup nunca depende de foco/ativacao; solta a tecla e evita tecla presa.
            ok := TeclaFisica(vk, false)
            try gPresas.Delete(vk)
            return ok
        }
        if (ts && (AgoraMs() - ts > gMaxAtraso || ts - AgoraMs() > 5000))
            return false
        if (!AtivarJanela(titulo))
            return false
        if (cmd = "K") {
            if (!TeclaFisica(vk, true))
                return false
            ; 3.43.33: tempo de tecla aleatorio entre 35 e 95 ms (um humano nao segura sempre 18 ms)
            Sleep(Random(35, 95))
            if (TeclaFisica(vk, false))
                return true
            ; 3.44.2: se o keyup falhar, a tecla fica registrada para L/OnExit soltar depois.
            gPresas[vk] := true
            return false
        }
        ; cmd = "D"
        ok := TeclaFisica(vk, true)
        if (ok)
            gPresas[vk] := true
        return ok
    }
    if (cmd = "L") {
        ; Solta todas as teclas registradas, sem exigir foco nem ativacao.
        return SoltarTodas()
    }
    if (cmd = "T") {
        if (partes.Length < 3 || ts && (AgoraMs() - ts > gMaxAtraso || ts - AgoraMs() > 5000))
            return false
        texto := partes[2]
        titulo := partes.Length >= 3 ? partes[3] : ""
        if (texto = "" || StrLen(texto) > 200)
            return false
        if (!AtivarJanela(titulo))
            return false
        ; 3.44.1: limpa o campo focado com End + Backspaces fisicos e digita o texto via SendInput.
        ; Ctrl+A por SendInput nao selecionava tudo nos inputs do jogo (o texto novo entrava no meio,
        ; ex.: 114 + 50 virava 11504 no campo de coordenada do mapa).
        LimparCampoFisico()
        Sleep(25)
        try SendText(texto)
        catch
            return false
        return WinActive(titulo) || titulo = ""
    }
    return false
}

LimparCampoFisico() {
    TeclaFisica(0x23, true)
    TeclaFisica(0x23, false)
    Sleep(20)
    loop 12 {
        TeclaFisica(0x08, true)
        TeclaFisica(0x08, false)
        Sleep(12)
    }
}

DestinoValido(x, y) {
    if (x != x || y != y)
        return false
    vx := DllCall("GetSystemMetrics", "Int", 76, "Int")
    vy := DllCall("GetSystemMetrics", "Int", 77, "Int")
    vw := DllCall("GetSystemMetrics", "Int", 78, "Int")
    vh := DllCall("GetSystemMetrics", "Int", 79, "Int")
    if (vw <= 1 || vh <= 1)
        return false
    return x >= vx && y >= vy && x < vx + vw && y < vy + vh
}

AtivarJanela(titulo) {
    if (titulo = "")
        return true
    ; 3.43.60: nunca manda clique/tecla para outra janela. Se o jogo nao esta na frente e a janela
    ; com esse titulo nao existe (ex.: outra aba ativa no Chrome), devolve false para cair no fallback.
    if WinActive(titulo)
        return true
    if !WinExist(titulo)
        return false
    try {
        WinActivate(titulo)
        if WinWaitActive(titulo, , 0.45)
            return true
    }
    ; 3.43.171: notificacoes do Windows e o balao "Restore pages?" do Chrome podem ficar em
    ; primeiro plano e fazer o WinActivate falhar. Derruba so overlay conhecido e tenta de novo.
    DescartarOverlaysDeFoco()
    try {
        WinActivate(titulo)
        return WinWaitActive(titulo, , 0.65)
    }
    return false
}

DescartarOverlaysDeFoco() {
    loop 2 {
        h := WinExist("A")
        if !h
            break
        tituloAtivo := WinGetTitle(h)
        classeAtiva := WinGetClass(h)
        conhecido := InStr(tituloAtivo, "Restore pages?") || InStr(tituloAtivo, "Restaurar p") || classeAtiva = "Windows.UI.Core.CoreWindow"
        if !conhecido
            break
        try WinClose(h)
        Sleep(180)
    }
}

CliqueFisico(x, y, cmd) {
    sx := DllCall("GetSystemMetrics", "Int", 76, "Int")
    sy := DllCall("GetSystemMetrics", "Int", 77, "Int")
    sw := DllCall("GetSystemMetrics", "Int", 78, "Int")
    sh := DllCall("GetSystemMetrics", "Int", 79, "Int")
    if (sw <= 1 || sh <= 1)
        return false
    nx := Round((x - sx) * 65535 / (sw - 1))
    ny := Round((y - sy) * 65535 / (sh - 1))
    mover := 0x0001 | 0x8000 | 0x4000
    down := (cmd = "R") ? 0x0008 : 0x0002
    up := (cmd = "R") ? 0x0010 : 0x0004
    if (!EnviarMouse(nx, ny, mover))
        return false
    ; 3.44.3 (hardening): pausa e duracao do clique variam como um clique humano, em vez de 4/8 ms fixos.
    Sleep(Random(4, 18))
    if (!EnviarMouse(nx, ny, mover | down))
        return false
    Sleep(Random(45, 115))
    return EnviarMouse(nx, ny, mover | up)
}

EnviarMouse(dx, dy, flags) {
    tam := (A_PtrSize = 8) ? 40 : 28
    off := (A_PtrSize = 8) ? 8 : 4
    b := Buffer(tam, 0)
    NumPut("UInt", 0, b, 0)
    NumPut("Int", dx, b, off)
    NumPut("Int", dy, b, off + 4)
    NumPut("UInt", 0, b, off + 8)
    NumPut("UInt", flags, b, off + 12)
    NumPut("UInt", 0, b, off + 16)
    if (A_PtrSize = 8)
        NumPut("UPtr", 0, b, off + 24)
    else
        NumPut("UInt", 0, b, off + 20)
    ; 3.44.0: SendInput devolve quantos eventos inseriu; so e sucesso se inseriu 1.
    return DllCall("SendInput", "UInt", 1, "Ptr", b.Ptr, "Int", tam, "UInt") = 1
}

TeclaFisica(vk, pressionar) {
    tam := (A_PtrSize = 8) ? 40 : 28
    off := (A_PtrSize = 8) ? 8 : 4
    b := Buffer(tam, 0)
    NumPut("UInt", 1, b, 0)
    NumPut("UShort", vk, b, off)
    NumPut("UShort", 0, b, off + 2)
    NumPut("UInt", pressionar ? 0 : 0x0002, b, off + 4)
    NumPut("UInt", 0, b, off + 8)
    if (A_PtrSize = 8)
        NumPut("UPtr", 0, b, off + 16)
    else
        NumPut("UInt", 0, b, off + 12)
    return DllCall("SendInput", "UInt", 1, "Ptr", b.Ptr, "Int", tam, "UInt") = 1
}

EnviarResposta(cliente, status, corpo) {
    motivo := "OK"
    if (status = 204)
        motivo := "No Content"
    else if (status = 400)
        motivo := "Bad Request"
    else if (status = 404)
        motivo := "Not Found"
    blen := StrPut(corpo, "UTF-8") - 1
    if (blen < 0)
        blen := 0
    cab := "HTTP/1.1 " . status . " " . motivo . "`r`n"
    cab .= "Content-Type: text/plain; charset=utf-8`r`n"
    cab .= "Access-Control-Allow-Origin: *`r`n"
    cab .= "Access-Control-Allow-Methods: GET, POST, OPTIONS`r`n"
    cab .= "Access-Control-Allow-Headers: Content-Type`r`n"
    cab .= "Access-Control-Allow-Private-Network: true`r`n"
    cab .= "Cache-Control: no-store`r`n"
    cab .= "Content-Length: " . blen . "`r`n"
    cab .= "Connection: close`r`n`r`n"
    resp := cab . corpo
    rlen := StrPut(resp, "UTF-8") - 1
    buf := Buffer(rlen + 1, 0)
    StrPut(resp, buf, "UTF-8")
    enviado := 0
    while (enviado < rlen) {
        n := DllCall("ws2_32\send", "Ptr", cliente, "Ptr", buf.Ptr + enviado, "Int", rlen - enviado, "Int", 0, "Int")
        if (n <= 0)
            break
        enviado += n
    }
}

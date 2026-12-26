#!/usr/bin/env python3
"""ARC vtbox - ponte de cliques e teclas fisicas no Linux (equivalente ao arc-cliques.ahk).

Mesmo protocolo HTTP em http://127.0.0.1:8766:
  GET  /ping        -> {"ok":true,"dpiScale":1.0}
  POST /acao        -> "C|x|y|titulo" (clique esquerdo), "R|x|y|titulo" (direito),
                       "K|vk|titulo" (tecla), "D|vk|titulo" (keydown), "U|vk|titulo" (keyup)
x/y sao pixels fisicos da tela; vk e o codigo virtual da tecla (o mesmo do Windows).

Backends:
  xdotool  X11 e XWayland (no Wayland, abra o Chrome com --ozone-platform=x11)
  ydotool  Wayland nativo (precisa do daemon ydotool rodando; nao ativa janela pelo titulo)

Opcoes: --port 8766  --dpi-scale 1.0  --backend auto|xdotool|ydotool  --no-activate
Variaveis: ARC_CLIQUE_BACKEND, ARC_CLIQUE_DPI_SCALE, ARC_CLIQUE_NO_ACTIVATE=1
"""
from __future__ import annotations

import argparse
import json
import os
import random
import re
import shutil
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

# vk do Windows -> keysym do xdotool
XDOTOOL_KEYS = {
    8: "BackSpace", 9: "Tab", 13: "Return", 16: "shift", 17: "ctrl", 18: "alt", 27: "Escape",
    32: "space", 33: "Prior", 34: "Next", 35: "End", 36: "Home", 37: "Left", 38: "Up",
    39: "Right", 40: "Down", 45: "Insert", 46: "Delete",
}
for _i in range(12):
    XDOTOOL_KEYS[112 + _i] = "F" + str(_i + 1)

# vk do Windows -> keycode evdev (ydotool key)
EVDEV_KEYS = {
    1: 1, 8: 14, 9: 15, 13: 28, 16: 42, 17: 29, 18: 56, 27: 1, 32: 57,
    33: 104, 34: 109, 35: 107, 36: 102, 37: 105, 38: 103, 39: 106, 40: 108,
    45: 110, 46: 111,
}
for _i in range(12):
    EVDEV_KEYS[112 + _i] = 59 + _i if _i < 10 else 87 + (_i - 10)
for _i in range(26):
    EVDEV_KEYS[65 + _i] = 30 + _i
for _d in range(10):
    EVDEV_KEYS[ord("0") + _d] = 11 if _d == 0 else 1 + _d


def keysym(vk: int) -> str | None:
    if 65 <= vk <= 90:
        return chr(vk).lower()
    if 48 <= vk <= 57:
        return chr(vk)
    return XDOTOOL_KEYS.get(vk)


class Xdotool:
    name = "xdotool"

    @staticmethod
    def run(args, timeout=0.6):
        try:
            return subprocess.run(["xdotool", *args], timeout=timeout, check=False,
                                  stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except (OSError, subprocess.SubprocessError):
            return None

    def activate(self, title: str) -> None:
        if not title:
            return
        r = subprocess.run(["xdotool", "search", "--onlyvisible", "--name", re.escape(title)],
                           timeout=0.6, check=False, capture_output=True, text=True)
        ids = [linha.strip() for linha in (r.stdout or "").splitlines() if linha.strip()]
        if ids:
            self.run(["windowactivate", "--sync", ids[0]], timeout=0.8)

    def click(self, x: int, y: int, botao: str) -> None:
        self.run(["mousemove", str(x), str(y)])
        time.sleep(0.004)
        n = "3" if botao == "R" else "1"
        self.run(["mousedown", n])
        time.sleep(0.008)
        self.run(["mouseup", n])

    def key(self, vk: int, cmd: str) -> bool:
        nome = keysym(vk)
        if not nome:
            return False
        if cmd == "K":
            self.run(["key", "--clearmodifiers", nome])
            # 3.43.33: tempo de tecla aleatorio entre 35 e 95 ms (um humano nao segura sempre 18 ms)
            time.sleep(random.uniform(0.035, 0.095))
        elif cmd == "D":
            self.run(["keydown", nome])
        else:
            self.run(["keyup", nome])
        return True


class Ydotool:
    name = "ydotool"

    @staticmethod
    def run(args, timeout=0.6):
        try:
            return subprocess.run(["ydotool", *args], timeout=timeout, check=False,
                                  stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except (OSError, subprocess.SubprocessError):
            return None

    def activate(self, title: str) -> None:
        return  # Wayland nao permite ativar janela pelo titulo sem compositor proprio.

    def click(self, x: int, y: int, botao: str) -> None:
        self.run(["mousemove", "--absolute", str(x), str(y)])
        time.sleep(0.004)
        b = "0x41" if botao == "R" else "0x40"
        self.run(["mousedown", b])
        time.sleep(0.008)
        self.run(["mouseup", b])

    def key(self, vk: int, cmd: str) -> bool:
        cod = EVDEV_KEYS.get(vk)
        if not cod:
            return False
        if cmd == "K":
            self.run(["key", f"{cod}:1", f"{cod}:0"])
            time.sleep(random.uniform(0.035, 0.095))
        elif cmd == "D":
            self.run(["key", f"{cod}:1"])
        else:
            self.run(["key", f"{cod}:0"])
        return True


def escolher_backend(nome: str):
    nome = (nome or os.environ.get("ARC_CLIQUE_BACKEND", "auto")).strip().lower()
    tem_x = bool(shutil.which("xdotool"))
    tem_y = bool(shutil.which("ydotool"))
    if nome == "xdotool":
        return Xdotool()
    if nome == "ydotool":
        return Ydotool()
    if tem_x and os.environ.get("DISPLAY"):
        return Xdotool()
    if tem_y:
        return Ydotool()
    if tem_x:
        return Xdotool()
    return None


def responder(handler, status: int, corpo: str, motivo: str = "OK") -> None:
    dados = corpo.encode("utf-8")
    handler.send_response(status, motivo)
    handler.send_header("Content-Type", "text/plain; charset=utf-8")
    handler.send_header("Access-Control-Allow-Origin", "*")
    handler.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    handler.send_header("Access-Control-Allow-Headers", "Content-Type")
    handler.send_header("Access-Control-Allow-Private-Network", "true")
    handler.send_header("Cache-Control", "no-store")
    handler.send_header("Content-Length", str(len(dados)))
    handler.send_header("Connection", "close")
    handler.end_headers()
    handler.wfile.write(dados)


def fazer_handler(backend, dpi_scale: float, ativar: bool):
    lock = threading.Lock()

    class Handler(BaseHTTPRequestHandler):
        server_version = "ARC-Cliques-Linux/1.0"

        def log_message(self, fmt, *args):
            pass

        def do_OPTIONS(self):
            responder(self, 204, "", "No Content")

        def do_GET(self):
            if self.path != "/ping":
                return responder(self, 404, "NAO", "Not Found")
            return responder(self, 200, json.dumps({"ok": True, "dpiScale": round(dpi_scale, 4)}))

        def do_POST(self):
            if self.path != "/acao":
                return responder(self, 404, "NAO", "Not Found")
            try:
                tamanho = int(self.headers.get("Content-Length", "0"))
            except ValueError:
                tamanho = 0
            corpo = self.rfile.read(max(0, min(tamanho, 4096))).decode("utf-8", "replace").strip()
            ok = self.executar(corpo)
            return responder(self, 200 if ok else 400, "OK" if ok else "ERRO",
                             "OK" if ok else "Bad Request")

        def executar(self, corpo: str) -> bool:
            partes = corpo.split("|")
            if len(partes) < 2 or backend is None:
                return False
            cmd = partes[0].strip().upper()
            titulo = partes[3].strip() if len(partes) >= 4 else ""
            with lock:
                try:
                    if cmd in ("C", "R"):
                        if len(partes) < 3:
                            return False
                        x = int(float(partes[1]))
                        y = int(float(partes[2]))
                        if ativar:
                            backend.activate(titulo)
                        backend.click(x, y, cmd)
                        return True
                    if cmd in ("K", "D", "U"):
                        vk = int(float(partes[1]))
                        if vk <= 0 or vk > 255:
                            return False
                        if ativar:
                            backend.activate(partes[2].strip() if len(partes) >= 3 else "")
                        return backend.key(vk, cmd)
                except (ValueError, OSError, subprocess.SubprocessError):
                    return False
            return False

    return Handler


def main() -> int:
    parser = argparse.ArgumentParser(description="Ponte de cliques fisicos do ARC Bot no Linux.")
    parser.add_argument("--port", type=int, default=8766)
    parser.add_argument("--dpi-scale", type=float,
                        default=float(os.environ.get("ARC_CLIQUE_DPI_SCALE", "1.0")))
    parser.add_argument("--backend", default="auto", choices=["auto", "xdotool", "ydotool"])
    parser.add_argument("--no-activate", action="store_true",
                        default=os.environ.get("ARC_CLIQUE_NO_ACTIVATE") == "1")
    args = parser.parse_args()
    backend = escolher_backend(args.backend)
    if backend is None:
        print("Nenhum backend disponivel: instale xdotool (X11/XWayland) ou ydotool (Wayland).",
              file=sys.stderr, flush=True)
        return 1
    servidor = ThreadingHTTPServer(("127.0.0.1", args.port), fazer_handler(backend, args.dpi_scale, not args.no_activate))
    servidor.daemon_threads = True
    print(f"ARC cliques (Linux) pronto em http://127.0.0.1:{args.port} · backend={backend.name}"
          + ("" if not args.no_activate else " · sem ativar janela"), flush=True)
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        servidor.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""Inicia o OCR em segundo plano ou reutiliza a instância local já pronta."""
from __future__ import annotations

import argparse
from contextlib import contextmanager
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.request import urlopen

if os.name == "nt":
    import msvcrt
else:
    import fcntl

ROOT = Path(__file__).resolve().parents[1]


def health(port: int):
    try:
        with urlopen(f"http://127.0.0.1:{port}/health", timeout=1) as response:
            data = json.loads(response.read(8192))
        return data if isinstance(data, dict) else None
    except (HTTPError, URLError, TimeoutError, OSError, ValueError):
        return None


def ready(data):
    return bool(data and data.get("status") == "ready"
                and data.get("engine") == "ddddocr-1.6.1-sanitized-pngfix"
                and data.get("auth_required") is False
                and data.get("max_images_per_run", "missing") is None
                and data.get("image_storage") == "none")


def port_in_use(port: int):
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=1):
            return True
    except OSError:
        return False


@contextmanager
def startup_lock(path: Path):
    # Serializa inicializações simultâneas; o sistema libera a trava se o processo fechar.
    with path.open("a+b") as lock:
        if lock.tell() == 0:
            lock.write(b"0")
            lock.flush()
        deadline = time.monotonic() + 30
        while True:
            try:
                lock.seek(0)
                if os.name == "nt":
                    msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
                else:
                    fcntl.flock(lock.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except OSError:
                if time.monotonic() >= deadline:
                    raise RuntimeError("Outra inicialização do OCR ainda está em andamento. Tente novamente.")
                time.sleep(.2)
        try:
            yield
        finally:
            lock.seek(0)
            if os.name == "nt":
                msvcrt.locking(lock.fileno(), msvcrt.LK_UNLCK, 1)
            else:
                fcntl.flock(lock.fileno(), fcntl.LOCK_UN)


def start(port=8765):
    runtime = ROOT / "audit/.runtime"
    runtime.mkdir(parents=True, exist_ok=True)
    suffix = "" if port == 8765 else f"-{port}"
    with startup_lock(runtime / f"solver{suffix}-start.lock"):
        if ready(health(port)):
            print(f"OCR já está rodando em http://127.0.0.1:{port}; nenhuma cópia nova foi aberta.", flush=True)
            return
        if port_in_use(port):
            raise RuntimeError(f"A porta {port} está ocupada por outro serviço ou por um OCR antigo/autenticado. "
                               "Encerre a instância anterior e tente novamente; nenhum processo foi encerrado pelo atalho.")
        script = ROOT / "audit/captcha_solver.py"
        if not script.is_file():
            raise RuntimeError(f"Arquivo não encontrado: {script}")
        out_path = runtime / f"solver{suffix}-out.log"
        err_path = runtime / f"solver{suffix}-err.log"
        print("Iniciando OCR em segundo plano. Aguarde a carga dos modelos...", flush=True)
        process_options = {}
        if os.name == "nt":
            process_options["creationflags"] = subprocess.CREATE_NO_WINDOW | subprocess.CREATE_NEW_PROCESS_GROUP
        else:
            process_options["start_new_session"] = True
        with out_path.open("ab") as stdout, err_path.open("ab") as stderr:
            process = subprocess.Popen(
                [sys.executable, "-u", str(script), "--port", str(port)], cwd=ROOT,
                stdin=subprocess.DEVNULL, stdout=stdout, stderr=stderr,
                close_fds=True, **process_options,
            )
        (runtime / f"solver{suffix}.pid").write_text(str(process.pid), encoding="ascii")
        deadline = time.monotonic() + 25
        while time.monotonic() < deadline:
            if ready(health(port)):
                print(f"OCR pronto em http://127.0.0.1:{port}, sem chave e sem cota total de imagens.", flush=True)
                print("Pode fechar esta janela; o OCR continuará em segundo plano.", flush=True)
                return
            if process.poll() is not None:
                raise RuntimeError(f"O OCR encerrou ao iniciar. Confira o erro em {err_path}")
            time.sleep(.25)
        raise RuntimeError(f"O OCR ainda não confirmou a saúde. Confira {out_path} e {err_path}; "
                           "se os modelos ainda estiverem carregando, aguarde e execute o atalho novamente.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    try:
        start(args.port)
    except (OSError, RuntimeError) as exc:
        print(f"Não foi possível iniciar o OCR: {exc}", file=sys.stderr, flush=True)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

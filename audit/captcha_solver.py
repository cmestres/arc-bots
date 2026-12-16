"""OCR local para a PoC de auditoria. Não recebe sessão, cookies ou senha do jogo."""
from __future__ import annotations

import argparse
import base64
import hashlib
import io
import json
import re
import secrets
import time
import uuid
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import urlparse

MAX_BODY = 800_000
MAX_IMAGE_BYTES = 512_000
MAX_CAPTCHAS_PER_RUN = 36  # 12 entradas, até 3 imagens por chefe.


def origin_allowed(origin: str | None) -> bool:
    if not origin:  # GM_xmlhttpRequest pode omitir Origin; o token segue obrigatório.
        return True
    parsed = urlparse(origin)
    host = (parsed.hostname or "").lower()
    return parsed.scheme == "https" and (host == "arcmmo.com" or host.endswith(".arcmmo.com"))


def decode_image(data_url: str) -> bytes:
    from PIL import Image

    if not isinstance(data_url, str) or not re.fullmatch(
        r"data:image/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=\r\n]+", data_url
    ):
        raise ValueError("imagem_invalida")
    try:
        image_bytes = base64.b64decode(data_url.split(",", 1)[1], validate=True)
        if len(image_bytes) > MAX_IMAGE_BYTES:
            raise ValueError("imagem_muito_grande")
        with Image.open(io.BytesIO(image_bytes)) as image:
            if image.width > 1024 or image.height > 1024 or image.width * image.height > 500_000:
                raise ValueError("dimensoes_invalidas")
            image.verify()
    except ValueError:
        raise
    except Exception as exc:
        raise ValueError("imagem_invalida") from exc
    return image_bytes


def read_consensus(models, image_bytes: bytes) -> dict:
    """Concordância não é confiança calibrada nem garantia de acerto."""
    readings = [
        {"model": name, "reading": str(model.classification(image_bytes, png_fix=True)).strip()}
        for name, model in models
    ]
    values = [reading["reading"] for reading in readings]
    agreed = len(values) >= 2 and len(set(values)) == 1 and bool(re.fullmatch(r"[0-9]{4}", values[0]))
    return {
        "status": "candidate" if agreed else "abstain",
        "candidate": values[0] if agreed else None,
        "readings": readings,
        "criterion": "two_model_agreement_not_calibrated",
        "preprocessing": "png_alpha_white",
    }


def load_models():
    import ddddocr

    models = []
    for name, beta in [("ddddocr-default", False), ("ddddocr-beta", True)]:
        # A versão fixada 1.6.1 não expõe os limites da versão de desenvolvimento.
        # decode_image aplica os limites antes de entregar bytes ao modelo.
        engine = ddddocr.DdddOcr(show_ad=False, beta=beta)
        # Em 1.6.1, set_ranges(0) devolveu string vazia no teste real do modelo.
        # A saída é validada como exatamente quatro dígitos em read_consensus.
        models.append((name, engine))
    return models


def handler_factory(token: str, models):
    cases: dict[str, dict[str, dict]] = {}

    class Handler(BaseHTTPRequestHandler):
        server_version = "ARC-Audit-Local/0.1"

        def log_message(self, fmt, *args):
            pass  # Não imprime payloads, candidatos ou token.

        def send_json(self, status, body):
            encoded = json.dumps(body, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            origin = self.headers.get("Origin")
            if origin and origin_allowed(origin):
                self.send_header("Access-Control-Allow-Origin", origin)
                self.send_header("Vary", "Origin")
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(encoded)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(encoded)

        def authorized(self):
            return (
                origin_allowed(self.headers.get("Origin"))
                and secrets.compare_digest(self.headers.get("X-ARC-Audit-Token", ""), token)
            )

        def do_OPTIONS(self):
            if not origin_allowed(self.headers.get("Origin")):
                return self.send_json(403, {"error": "origin_denied"})
            self.send_response(204)
            origin = self.headers.get("Origin")
            if origin:
                self.send_header("Access-Control-Allow-Origin", origin)
                self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type, X-ARC-Audit-Token")
            self.end_headers()

        def do_GET(self):
            if not self.authorized():
                return self.send_json(403, {"error": "unauthorized"})
            if self.path != "/health":
                return self.send_json(404, {"error": "not_found"})
            return self.send_json(200, {"status": "ready", "engine": "ddddocr-1.6.1-consensus-pngfix"})

        def do_POST(self):
            if not self.authorized():
                return self.send_json(403, {"error": "unauthorized"})
            if self.path != "/solve":
                return self.send_json(404, {"error": "not_found"})
            try:
                size = int(self.headers.get("Content-Length", "0"))
                if size <= 0 or size > MAX_BODY:
                    return self.send_json(413, {"error": "body_too_large"})
                data = json.loads(self.rfile.read(size))
                run_id = str(uuid.UUID(data["run_id"]))
                image_bytes = decode_image(data["image"])
                digest = hashlib.sha256(image_bytes).hexdigest()
                if not secrets.compare_digest(str(data["sha256"]), digest):
                    raise ValueError("hash_invalido")
                # Limita também o crescimento do estado do serviço.
                if run_id not in cases and len(cases) >= 20:
                    return self.send_json(429, {"error": "service_run_limit"})
                run_cases = cases.setdefault(run_id, {})
                if digest in run_cases:
                    return self.send_json(200, run_cases[digest])
                if len(run_cases) >= MAX_CAPTCHAS_PER_RUN:
                    return self.send_json(429, {"error": "run_limit"})
                started = time.perf_counter()
                result = read_consensus(models, image_bytes)
                result.update({"sha256": digest, "duration_ms": round((time.perf_counter() - started) * 1000)})
                run_cases[digest] = result
                return self.send_json(200, result)
            except (KeyError, TypeError, ValueError, json.JSONDecodeError):
                return self.send_json(400, {"error": "invalid_request"})
            except Exception:
                return self.send_json(500, {"error": "ocr_failed"})

    return Handler


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--reuse-token", action="store_true", help="Reutiliza o token local ao atualizar o serviço da mesma demonstração.")
    args = parser.parse_args()
    models = load_models()
    token = secrets.token_urlsafe(32)
    runtime = Path(__file__).resolve().parent / ".runtime"
    runtime.mkdir(exist_ok=True)
    token_path = runtime / "solver-token.txt"
    if args.reuse_token:
        try:
            token = token_path.read_text(encoding="utf-8").strip()
        except OSError:
            parser.error("Token local inexistente; inicie sem --reuse-token e configure o painel.")
        if not re.fullmatch(r"[A-Za-z0-9_-]{32,128}", token):
            parser.error("Formato de token local inválido.")
    # Uma falha ao abrir a porta não deve substituir o token do serviço ativo.
    server = HTTPServer(("127.0.0.1", args.port), handler_factory(token, models))
    token_path.write_text(token, encoding="utf-8")
    try:
        token_path.chmod(0o600)
    except OSError:
        pass
    print("OCR pronto em http://127.0.0.1:" + str(args.port), flush=True)
    print("Token local salvo em: " + str(token_path), flush=True)
    print("No painel de auditoria, use Configurar OCR local e cole o token. Ctrl+C encerra.", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        # Só remove o token que este processo criou.
        if token_path.exists() and secrets.compare_digest(token_path.read_text(encoding="utf-8"), token):
            token_path.unlink()


if __name__ == "__main__":
    main()

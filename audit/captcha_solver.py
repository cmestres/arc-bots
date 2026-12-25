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

MAX_BODY = 800_000
MAX_IMAGE_BYTES = 512_000


def origin_allowed(origin: str | None) -> bool:
    if not origin:  # GM_xmlhttpRequest e clientes locais podem omitir Origin.
        return True
    if origin in {"https://arcmmo.com", "https://www.arcmmo.com"}:
        return True
    # O service worker da extensão envia POSTs com Origin chrome-extension://<id>.
    return re.fullmatch(r"chrome-extension://[a-p]{32}", origin) is not None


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
    """Aceita uma candidata sanitizada não ambígua; isso não garante acerto."""
    readings = []
    for name, model in models:
        raw = str(model.classification(image_bytes, png_fix=True)).strip()
        readings.append({
            "model": name,
            "reading": raw,
            "sanitized": re.sub(r"[^0-9]+", "", raw),
        })
    values = [reading["sanitized"] for reading in readings]
    valid_values = [value for value in values if re.fullmatch(r"[0-9]{4,}", value)]
    candidates = list(dict.fromkeys(valid_values))
    candidate = candidates[0] if len(candidates) == 1 else None
    return {
        "status": "candidate" if candidate else "abstain",
        "candidate": candidate,
        "readings": readings,
        "criterion": "unique_sanitized_candidate_not_calibrated",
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
        # A saída é sanitizada e precisa ter ao menos quatro dígitos em read_consensus.
        models.append((name, engine))
    return models


def handler_factory(token: str | None, models):
    stats = {"processed_images": 0}

    class Handler(BaseHTTPRequestHandler):
        server_version = "ARC-Audit-Local/0.2"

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

        def request_allowed(self):
            hosts = {f"127.0.0.1:{self.server.server_port}", f"localhost:{self.server.server_port}"}
            return (self.client_address[0] in {"127.0.0.1", "::1"}
                    and self.headers.get("Host", "").lower() in hosts
                    and origin_allowed(self.headers.get("Origin")))

        def authorized(self):
            return (
                self.request_allowed()
                and (token is None or secrets.compare_digest(self.headers.get("X-ARC-Audit-Token", ""), token))
            )

        def do_OPTIONS(self):
            if not self.request_allowed():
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
            return self.send_json(200, {"status": "ready", "engine": "ddddocr-1.6.1-sanitized-pngfix",
                                        "auth_required": token is not None, "max_images_per_run": None,
                                        "image_storage": "none", **stats})

        def do_POST(self):
            if not self.authorized():
                return self.send_json(403, {"error": "unauthorized"})
            if self.path != "/solve":
                return self.send_json(404, {"error": "not_found"})
            if self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
                return self.send_json(415, {"error": "json_required"})
            try:
                size = int(self.headers.get("Content-Length", "0"))
                if size <= 0 or size > MAX_BODY:
                    return self.send_json(413, {"error": "body_too_large"})
                data = json.loads(self.rfile.read(size))
                uuid.UUID(str(data["run_id"]))
                image_bytes = decode_image(data["image"])
                digest = hashlib.sha256(image_bytes).hexdigest()
                if not secrets.compare_digest(str(data["sha256"]), digest):
                    raise ValueError("hash_invalido")
                # Cada pedido é independente: sem cota total e sem guardar imagens/resultados anteriores.
                started = time.perf_counter()
                result = read_consensus(models, image_bytes)
                result.update({"sha256": digest, "duration_ms": round((time.perf_counter() - started) * 1000)})
                stats["processed_images"] += 1
                return self.send_json(200, result)
            except (KeyError, TypeError, ValueError, json.JSONDecodeError):
                return self.send_json(400, {"error": "invalid_request"})
            except Exception:
                return self.send_json(500, {"error": "ocr_failed"})

    return Handler


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--require-token", action="store_true", help="Exige uma chave local; opcional no uso padrão em loopback.")
    parser.add_argument("--reuse-token", action="store_true", help="Reutiliza o token local ao atualizar o serviço da mesma demonstração.")
    args = parser.parse_args()
    models = load_models()
    token = secrets.token_urlsafe(32) if args.require_token or args.reuse_token else None
    runtime = Path(__file__).resolve().parent / ".runtime"
    if token is not None:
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
    if token is not None:
        token_path.write_text(token, encoding="utf-8")
        try:
            token_path.chmod(0o600)
        except OSError:
            pass
    print("OCR pronto em http://127.0.0.1:" + str(args.port), flush=True)
    if token is not None:
        print("Chave opcional ativada. Token local salvo em: " + str(token_path), flush=True)
    else:
        print("Modo local sem chave: no Observador, use Iniciar automático.", flush=True)
    print("Sem cota total de imagens. Imagens processadas são descartadas; Ctrl+C encerra.", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        # Só remove o token que este processo criou.
        if token is not None and token_path.exists() and secrets.compare_digest(token_path.read_text(encoding="utf-8"), token):
            token_path.unlink()


if __name__ == "__main__":
    main()

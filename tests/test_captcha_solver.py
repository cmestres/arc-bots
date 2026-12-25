import base64
import hashlib
import http.client
import importlib.util
import io
import json
from pathlib import Path
import threading
import unittest
import uuid
from contextlib import contextmanager
from http.server import HTTPServer
from tempfile import TemporaryDirectory
from unittest.mock import patch
from PIL import Image

spec = importlib.util.spec_from_file_location("captcha_solver", Path(__file__).resolve().parents[1] / "audit" / "captcha_solver.py")
solver = importlib.util.module_from_spec(spec)
spec.loader.exec_module(solver)


class FakeOCR:
    def __init__(self, reading):
        self.reading = reading
        self.calls = 0
    def classification(self, _, *, png_fix=False):
        self.calls += 1
        if not png_fix:
            raise AssertionError("A imagem transparente precisa de png_fix=True.")
        return self.reading


def fixture(color="white"):
    stream = io.BytesIO()
    Image.new("RGB", (80, 40), color).save(stream, format="PNG")
    raw = stream.getvalue()
    return "data:image/png;base64," + base64.b64encode(raw).decode(), hashlib.sha256(raw).hexdigest()


@contextmanager
def local_service():
    models = [("a", FakeOCR("6213")), ("b", FakeOCR("6213"))]
    server = HTTPServer(("127.0.0.1", 0), solver.handler_factory(None, models))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    def request(body=None, *, path="/solve", method="POST", origin="https://arcmmo.com", host=None, content_type="application/json"):
        headers = {"Content-Type": content_type}
        if origin is not None:
            headers["Origin"] = origin
        if host is not None:
            headers["Host"] = host
        connection = http.client.HTTPConnection("127.0.0.1", server.server_port, timeout=5)
        try:
            connection.request(method, path, json.dumps(body) if body is not None else None, headers)
            response = connection.getresponse()
            data = response.read()
            return response.status, json.loads(data) if data else None
        finally:
            connection.close()
    try:
        yield request, models
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=5)


class SolverTests(unittest.TestCase):
    def test_sanitized_candidates_and_abstention(self):
        self.assertEqual(solver.read_consensus([("a", FakeOCR("6213")), ("b", FakeOCR("6213"))], b"x")["candidate"], "6213")
        self.assertEqual(solver.read_consensus([("a", FakeOCR("信623")), ("b", FakeOCR("1623"))], b"x")["candidate"], "1623")
        self.assertEqual(solver.read_consensus([("a", FakeOCR("253")), ("b", FakeOCR("2536"))], b"x")["candidate"], "2536")
        self.assertEqual(solver.read_consensus([("a", FakeOCR("a6b2c1d3")), ("b", FakeOCR("6213"))], b"x")["candidate"], "6213")
        self.assertEqual(solver.read_consensus([("a", FakeOCR("12-34-56")), ("b", FakeOCR("sem leitura"))], b"x")["candidate"], "123456")
        self.assertEqual(solver.read_consensus([("a", FakeOCR("6213")), ("b", FakeOCR("6218"))], b"x")["status"], "abstain")
        for text in ["123", "abc1", "", "１２３４"]:
            self.assertIsNone(solver.read_consensus([("a", FakeOCR(text)), ("b", FakeOCR(text))], b"x")["candidate"])
        result = solver.read_consensus([("a", FakeOCR("信623")), ("b", FakeOCR("1623"))], b"x")
        self.assertEqual(result["readings"][0]["sanitized"], "623")
        self.assertEqual(result["criterion"], "unique_sanitized_candidate_not_calibrated")

    def test_invalid_image_and_limits(self):
        for value in ["https://example.com/image.png", "data:image/png;base64,AA=="]:
            with self.assertRaises(ValueError):
                solver.decode_image(value)
        value, _ = fixture()
        self.assertTrue(solver.decode_image(value))
        stream = io.BytesIO()
        Image.new("RGB", (1025, 1)).save(stream, format="PNG")
        with self.assertRaises(ValueError):
            solver.decode_image("data:image/png;base64," + base64.b64encode(stream.getvalue()).decode())

    def test_origin_scope(self):
        for origin in [None, "https://arcmmo.com", "https://www.arcmmo.com",
                       "chrome-extension://abcdefghijklmnopabcdefghijklmnop"]:
            self.assertTrue(solver.origin_allowed(origin))
        for origin in ["https://arcmmo.com.evil.test", "http://arcmmo.com", "https://evil.test",
                       "chrome-extension://curto", "chrome-extension://abcdefghijklmnopabcdefghijklmnop/"]:
            self.assertFalse(solver.origin_allowed(origin))

    def test_optional_auth_and_image_hash(self):
        token = "token-apenas-do-teste"
        models = [("a", FakeOCR("6213")), ("b", FakeOCR("6213"))]
        server = HTTPServer(("127.0.0.1", 0), solver.handler_factory(token, models))
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        def request(body, auth=token, origin="https://arcmmo.com"):
            connection = http.client.HTTPConnection("127.0.0.1", server.server_port, timeout=5)
            try:
                connection.request("POST", "/solve", json.dumps(body), {
                    "X-ARC-Audit-Token": auth, "Origin": origin, "Content-Type": "application/json",
                })
                response = connection.getresponse()
                return response.status, json.loads(response.read())
            finally:
                connection.close()
        try:
            image, digest = fixture()
            body = {"run_id": str(uuid.uuid4()), "image": image, "sha256": digest}
            self.assertEqual(request(body, auth="errado")[0], 403)
            self.assertEqual(request(body, origin="https://evil.test")[0], 403)
            self.assertEqual(request({**body, "sha256": "0" * 64})[0], 400)
            status, result = request(body)
            self.assertEqual(status, 200)
            self.assertEqual(result["candidate"], "6213")
            self.assertNotIn("token", result)
            self.assertEqual(request(body)[0], 200)
            self.assertEqual(models[0][1].calls, 2)  # Cada pedido é processado, sem cache do anterior.
        finally:
            server.shutdown()
            server.server_close()
            thread.join(timeout=5)

    def test_no_total_quota_or_run_count_quota(self):
        with local_service() as (request, models):
            run_id = str(uuid.uuid4())
            for n in range(50):
                image, digest = fixture((n * 5, 40, 90))
                body = {"run_id": run_id, "image": image, "sha256": digest}
                self.assertEqual(request(body)[0], 200)
            for _ in range(25):
                self.assertEqual(request({**body, "run_id": str(uuid.uuid4())})[0], 200)
            self.assertEqual(models[0][1].calls, 75)
            status, health = request(path="/health", method="GET", origin=None)
            self.assertEqual(status, 200)
            self.assertFalse(health["auth_required"])
            self.assertIsNone(health["max_images_per_run"])
            self.assertEqual(health["image_storage"], "none")
            self.assertEqual(health["processed_images"], 75)

    def test_keyless_mode_checks_origin_host_json_and_preflight(self):
        with local_service() as (request, _):
            image, digest = fixture()
            body = {"run_id": str(uuid.uuid4()), "image": image, "sha256": digest}
            self.assertEqual(request(body, origin=None)[0], 200)
            self.assertEqual(request(body, origin="https://www.arcmmo.com")[0], 200)
            for origin in ("https://evil.test", "https://arcmmo.com.evil.test", "https://evil.arcmmo.com", "null"):
                self.assertEqual(request(body, origin=origin)[0], 403)
            self.assertEqual(request(body, host="evil.test")[0], 403)
            for content_type in ("text/plain", "application/x-www-form-urlencoded", "multipart/form-data"):
                self.assertEqual(request(body, content_type=content_type)[0], 415)
            self.assertEqual(request(method="OPTIONS")[0], 204)
            self.assertEqual(request(method="OPTIONS", origin="https://evil.test")[0], 403)
            self.assertEqual(request(method="OPTIONS", host="evil.test")[0], 403)

    def test_default_start_does_not_create_a_key(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            class Server:
                def serve_forever(self):
                    raise KeyboardInterrupt()
                def server_close(self):
                    pass
            with patch.object(solver, "__file__", str(root / "audit/captcha_solver.py")), \
                 patch.object(solver, "load_models", return_value=[]), \
                 patch.object(solver, "HTTPServer", return_value=Server()) as server, \
                 patch("sys.argv", ["captcha_solver.py"]), patch("sys.stdout", new_callable=io.StringIO):
                solver.main()
            self.assertEqual(server.call_args.args[0], ("127.0.0.1", 8765))
            self.assertFalse((root / "audit/.runtime").exists())


if __name__ == "__main__":
    unittest.main()

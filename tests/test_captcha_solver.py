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
from http.server import HTTPServer
from PIL import Image

spec = importlib.util.spec_from_file_location("captcha_solver", Path(__file__).resolve().parents[1] / "audit" / "captcha_solver.py")
solver = importlib.util.module_from_spec(spec)
spec.loader.exec_module(solver)


class FakeOCR:
    def __init__(self, reading):
        self.reading = reading
    def classification(self, _, *, png_fix=False):
        if not png_fix:
            raise AssertionError("A imagem transparente precisa de png_fix=True.")
        return self.reading


def fixture(color="white"):
    stream = io.BytesIO()
    Image.new("RGB", (80, 40), color).save(stream, format="PNG")
    raw = stream.getvalue()
    return "data:image/png;base64," + base64.b64encode(raw).decode(), hashlib.sha256(raw).hexdigest()


class SolverTests(unittest.TestCase):
    def test_consensus_and_abstention(self):
        self.assertEqual(solver.read_consensus([("a", FakeOCR("6213")), ("b", FakeOCR("6213"))], b"x")["candidate"], "6213")
        self.assertEqual(solver.read_consensus([("a", FakeOCR("6213")), ("b", FakeOCR("6218"))], b"x")["status"], "abstain")
        for text in ["123", "12345", "abc1", ""]:
            self.assertIsNone(solver.read_consensus([("a", FakeOCR(text)), ("b", FakeOCR(text))], b"x")["candidate"])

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
        for origin in [None, "https://arcmmo.com", "https://www.arcmmo.com"]:
            self.assertTrue(solver.origin_allowed(origin))
        for origin in ["https://arcmmo.com.evil.test", "http://arcmmo.com", "https://evil.test"]:
            self.assertFalse(solver.origin_allowed(origin))

    def test_http_auth_hash_scope_and_run_limit(self):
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
            self.assertEqual(request(body)[1], result)  # Cache, sem nova classificação.
            self.assertEqual(solver.MAX_CAPTCHAS_PER_RUN, 36)
            for n in range(solver.MAX_CAPTCHAS_PER_RUN - 1):
                image, digest = fixture((n * 7, 40, 90))
                self.assertEqual(request({**body, "image": image, "sha256": digest})[0], 200)
            image, digest = fixture("blue")
            self.assertEqual(request({**body, "image": image, "sha256": digest})[0], 429)
        finally:
            server.shutdown()
            server.server_close()
            thread.join(timeout=5)


if __name__ == "__main__":
    unittest.main()

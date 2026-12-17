import importlib.util
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

spec = importlib.util.spec_from_file_location("iniciar_ocr", Path(__file__).resolve().parents[1] / "audit" / "iniciar_ocr.py")
launcher = importlib.util.module_from_spec(spec)
spec.loader.exec_module(launcher)


class LauncherTests(unittest.TestCase):
    def test_ready_requires_current_unauthenticated_engine(self):
        data = {
            "status": "ready", "engine": "ddddocr-1.6.1-sanitized-pngfix",
            "auth_required": False, "max_images_per_run": None, "image_storage": "none",
        }
        self.assertTrue(launcher.ready(data))
        self.assertFalse(launcher.ready({**data, "engine": "ddddocr-1.6.1-consensus-pngfix"}))
        self.assertFalse(launcher.ready({**data, "auth_required": True}))
        self.assertFalse(launcher.ready(None))

    def test_startup_lock_works_on_current_platform(self):
        with TemporaryDirectory() as directory:
            path = Path(directory) / "start.lock"
            with launcher.startup_lock(path):
                self.assertTrue(path.is_file())
                self.assertEqual(path.read_bytes(), b"0")


if __name__ == "__main__":
    unittest.main()

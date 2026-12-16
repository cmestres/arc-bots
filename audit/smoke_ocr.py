"""Diagnóstico sintético do OCR. O resultado não é evidência de acerto no CAPTCHA do jogo."""
import hashlib
import io
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from captcha_solver import load_models, read_consensus

root = Path(__file__).resolve().parents[1]
target = root / "tmp" / "ocr"
target.mkdir(parents=True, exist_ok=True)
image = Image.new("RGB", (280, 100), "#eee4c9")
draw = ImageDraw.Draw(image)
font = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 66)
draw.text((40, 6), "6213", font=font, fill="#3d2b14")
stream = io.BytesIO()
image.save(stream, "PNG")
raw = stream.getvalue()
(target / "synthetic.png").write_bytes(raw)
result = read_consensus(load_models(), raw)
result.update({
    "fixture_type": "synthetic_not_game_evidence",
    "expected": "6213",
    "sha256": hashlib.sha256(raw).hexdigest(),
})
(target / "smoke-result.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
print(json.dumps(result, ensure_ascii=True))

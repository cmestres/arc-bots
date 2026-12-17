"""Gera o relatório PDF e o ZIP de entrega sem incluir tokens ou ambientes locais."""
from __future__ import annotations
import hashlib
import json
from pathlib import Path
import zipfile
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output"
PDF = OUT / "pdf" / "ARC-CAPTCHA-001.pdf"
PDF.parent.mkdir(parents=True, exist_ok=True)
FONT_DIR = Path("C:/Windows/Fonts")
pdfmetrics.registerFont(TTFont("AuditBody", str(FONT_DIR / "segoeui.ttf")))
pdfmetrics.registerFont(TTFont("AuditBold", str(FONT_DIR / "segoeuib.ttf")))
pdfmetrics.registerFontFamily("AuditBody", normal="AuditBody", bold="AuditBold")
NAVY = colors.HexColor("#142c3c")
CYAN = colors.HexColor("#167b88")
GRAY = colors.HexColor("#586773")
LIGHT = colors.HexColor("#edf4f6")
ORANGE = colors.HexColor("#fdf1df")
styles = {
    "kicker": ParagraphStyle("k", fontName="AuditBold", fontSize=9, leading=13, textColor=CYAN, spaceAfter=9),
    "title": ParagraphStyle("t", fontName="AuditBold", fontSize=25, leading=30, textColor=NAVY, spaceAfter=12),
    "body": ParagraphStyle("b", fontName="AuditBody", fontSize=10.2, leading=15, textColor=NAVY, spaceAfter=9),
    "small": ParagraphStyle("s", fontName="AuditBody", fontSize=8.6, leading=12.5, textColor=GRAY, spaceAfter=7),
    "h": ParagraphStyle("h", fontName="AuditBold", fontSize=13, leading=18, textColor=NAVY, spaceBefore=12, spaceAfter=7),
    "metric": ParagraphStyle("m", fontName="AuditBold", fontSize=22, leading=27, textColor=CYAN, spaceAfter=3),
}
def p(text, style="body"):
    return Paragraph(text, styles[style])
def box(text, background=LIGHT):
    table = Table([[p(text)]], colWidths=[491])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), background),
        ("BOX", (0, 0), (-1, -1), .5, colors.HexColor("#d5e0e5")),
        ("LEFTPADDING", (0, 0), (-1, -1), 12), ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ("TOPPADDING", (0, 0), (-1, -1), 10), ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    return table
def footer(canvas, doc):
    canvas.setStrokeColor(colors.HexColor("#d5e0e5"))
    canvas.line(52, 43, A4[0] - 52, 43)
    canvas.setFont("AuditBody", 8)
    canvas.setFillColor(GRAY)
    canvas.drawString(52, 28, "ARC-CAPTCHA-001 | Demonstração técnica | 16/12/2026")
    canvas.drawRightString(A4[0] - 52, 28, str(doc.page))

story = [
    p("ARC MMO / SEGURANÇA DE APLICAÇÕES", "kicker"),
    p("CAPTCHA visual<br/>resolvido por IA", "title"),
    p("Demonstração de anti-automação no fluxo de entrada em chefe. Escopo desta entrega: evidência, prova de conceito e roteiro de reprodução.", "body"),
    box("<b>Resultado observado:</b> o assistente leu os quatro dígitos da imagem, enviou uma resposta e a interface liberou a entrada no Krumdar."),
    Spacer(1, 16),
]
metrics = Table([
    [p("1", "metric"), p("1", "metric"), p("Pendente", "h")],
    [p("desafio observado", "small"), p("resposta aceita", "small"), p("ensaio autônomo prolongado", "small")],
], colWidths=[150, 150, 191])
metrics.setStyle(TableStyle([
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("LEFTPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
]))
story += [metrics, p("Sequência registrada", "h")]
rows = [
    ["01", "Entrada solicitada", "O assistente reproduziu pela interface a entrada no chefe Krumdar."],
    ["02", "Desafio visual", "A interface pediu os números exibidos na imagem."],
    ["03", "Leitura e envio", "O assistente leu 6213 e enviou uma única resposta após autorização operacional."],
    ["04", "Transição observada", "O CAPTCHA desapareceu; o minimapa passou a identificar Boss · Krumdar."],
]
timeline = Table([[p(a, "small"), p("<b>" + b + "</b>"), p(c)] for a, b, c in rows], colWidths=[30, 133, 328])
timeline.setStyle(TableStyle([
    ("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0),
    ("RIGHTPADDING", (0, 0), (-1, -1), 12), ("TOPPADDING", (0, 0), (-1, -1), 6),
    ("LINEBELOW", (0, 0), (-1, -1), .4, colors.HexColor("#dce6ea")),
]))
story += [
    timeline,
    p("Conclusão e limite da evidência", "h"),
    p("O desafio observado foi resolvível sem interpretação humana dos dígitos. O caso sustenta a fragilidade dessa amostra como barreira visual."),
    box("<b>Uma amostra não sustenta “100%”.</b> Farm contínuo, recompensas, taxa geral de acerto, expiração, reutilização e validação interna do servidor não foram medidos.", ORANGE),
    Spacer(1, 9),
    p("Proveniência: observação nesta conversa, estruturada em audit/evidencia-observada.json. O login e a autorização tiveram participação do operador. A captura original foi exibida na conversa e não está anexada como arquivo. O JSON não é log do servidor.", "small"),
    PageBreak(),
    p("REPRODUÇÃO / ENTREGA TÉCNICA", "kicker"),
    p("Integração com o bot existente", "title"),
    p("A análise inicial usou o commit 3714e13 de cmestres/arc-bots. A entrega atual parte dos scripts anexados pelo operador no teste local: Bot 2.8.2 e Observador 0.2.3. As versões finais são 2.9.3 e 0.4.1."),
    box("<b>Fluxo preparado</b><br/>Bot de Chefes → CAPTCHA → captura local → dois modelos OCR → uma resposta → entrada observada → retomada do combate."),
    p("Ensaio automático configurado", "h"),
    p("- <b>Execução contínua</b>, sem prazo ou teto de entradas.<br/>"
      "- Até <b>3 tentativas por CAPTCHA</b>, seguidas de nova entrada para renovar o desafio.<br/>"
      "- Leitura local em 127.0.0.1; chave opcional e sem cota total no OCR.<br/>"
      "- Leituras sanitizadas para 0–9; envio de uma única candidata válida com quatro ou mais dígitos.<br/>"
      "- Nova imagem após resposta recusada permite outra tentativa.<br/>"
      "- Esgotadas as tentativas: fecha o CAPTCHA e aguarda outro favorito.<br/>"
      "- Falhas acumuladas; um relatório final JSON ao encerrar.<br/>"
      "- Pixels concluídos descartados; hashes e eventos preservados.<br/>"
      "- Ovos: até 6 prontos e 6 novos por visita; Caçada e avisos ntfy ativos.<br/>"
      "- Compras e vendas desligadas durante a demonstração."),
    p("Como apresentar ao cliente", "h"),
    p("1. Instalar o bot e o observador no Chrome com Tampermonkey.<br/>"
      "2. Iniciar o OCR local sem flags; o modo padrão não exige chave.<br/>"
      "3. Selecionar chefes favoritos compatíveis com o nível da conta.<br/>"
      "4. Gravar a tela e iniciar o modo automático.<br/>"
      "5. Exportar JSON e imagens; apresentar acertos, falhas, abstenções e duração efetiva."),
    box("<b>Status da reprodução:</b> a combinação bot + observador + OCR foi preparada e verificada localmente. Não foi medido um período prolongado de farm autônomo no jogo. O teste sintético do OCR não integra a amostra de segurança do jogo.", ORANGE),
    p("Escopo e continuidade", "h"),
    p("Esta entrega demonstra e instrumenta o problema. A correção do servidor fica para contratação separada. A avaliação futura pode incluir vínculo entre desafio e ação/conta/sessão, uso único, expiração, limites por identidade e regras de recompensa.", "small"),
    p('Referências: <link href="https://cheatsheetseries.owasp.org/cheatsheets/Bot_Management_and_Anti-Automation_Cheat_Sheet.html" color="#167b88">OWASP - Bot Management</link>; '
      '<link href="https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#captcha" color="#167b88">OWASP - CAPTCHA</link>; '
      '<link href="https://github.com/sml2h3/ddddocr" color="#167b88">DdddOcr</link>.', "small"),
]
doc = SimpleDocTemplate(str(PDF), pagesize=A4, rightMargin=52, leftMargin=52, topMargin=48, bottomMargin=57,
                        title="ARC-CAPTCHA-001 - Demonstração técnica", author="Auditoria técnica")
doc.build(story, onFirstPage=footer, onLaterPages=footer)
reader = PdfReader(str(PDF))
all_text = "\n".join(page.extract_text() or "" for page in reader.pages)
for phrase in ["6213", "Krumdar", "Execução contínua", "Pendente", "não sustenta"]:
    if phrase not in all_text:
        raise RuntimeError("Texto ausente no PDF: " + phrase)

DELIVERY = {
    "version": "3.5.10",
    "branch": "main",
    "main_base": "86efd80374a5dfeb622a9a41825df4dbf548f8da",
    "modes": ["upar", "globais", "dungeon", "mapa", "pesca", "rotina"],
    "health_interval_ms": 100,
    "validation_scope": "testes simulados; PDF e evidencia-observada.json documentam rodadas anteriores",
}
files = [
    "ARC-Bot-de-Chefes.user.js",
    "ARC-Bot-Completo.user.js", "unificado/integracao.js", "unificado/build.py",
    "ARC-Bot-de-Upar.user.js", "ARC-Bot-de-Dungeons.user.js",
    "unificado/runtime.js", "unificado/modos.js", "tests/multimodos.test.cjs", "tests/modos-painel.test.cjs",
    "ARC-Alerta-de-Chat.user.js", "unificado/pesca.js", "unificado/notificacoes.js",
    "tests/pesca.test.cjs", "tests/rotina.test.cjs",
    "Iniciar-OCR.sh", "unificado/Instalar-Autostart-Windows.ps1", "unificado/instalar-autostart-linux.sh",
    "tests/unificado.test.cjs", "tests/test_iniciar_ocr.py",
    "Iniciar-OCR.bat", "audit/iniciar_ocr.py",
    "audit/README.md", "audit/RELATORIO.md", "audit/evidencia-observada.json",
    "audit/ARC-Observador-Captcha.user.js", "audit/captcha_solver.py",
    "audit/requirements.txt", "audit/requirements-lock.txt",
    "audit/smoke_ocr.py", "audit/gerar_entrega.py",
    "tests/captcha-auditoria.test.cjs", "tests/captcha-imagem.test.cjs", "tests/captcha-diagnostico.test.cjs", "tests/captcha-controles.test.cjs", "tests/bot-chefes-farm.test.cjs",
    "tests/captcha-retentativas.test.cjs",
    "tests/helpers/observador-harness.cjs", "tests/test_captcha_solver.py",
    "output/pdf/ARC-CAPTCHA-001.pdf",
]
manifest = {
    "case_id": "ARC-CAPTCHA-001",
    "delivery": DELIVERY,
    "baseline_git_commit": "3714e13aecbf5119e97f41fde99b764529fae42b",
    "local_script_base": {
        "source": "scripts anexados pelo operador durante o teste local",
        "boss_version": "2.8.2",
        "boss_attachment_sha256": "b202116dd6be4571b545a3a3e8ebaadc974763eab0937158eb2a07671e39b8bd",
        "observer_version": "0.2.3",
        "observer_attachment_sha256": "db373e737934bb5fb78e9b1e63771482cd74a25ec0cc660252af1afa32459a44",
    },
    "files": [{"path": name, "sha256": hashlib.sha256((ROOT / name).read_bytes()).hexdigest()} for name in files],
}
manifest_path = OUT / "arc-captcha-manifest.json"
manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
archive = OUT / "arc-captcha-demonstracao.zip"
with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED) as bundle:
    for name in files:
        bundle.write(ROOT / name, name)
    bundle.write(ROOT / "audit" / "README.md", "LEIA-ME.md")
    bundle.write(manifest_path, "MANIFEST.json")
print(json.dumps({"pdf": str(PDF), "pages": len(reader.pages), "zip": str(archive), "files": len(files)}, ensure_ascii=True))

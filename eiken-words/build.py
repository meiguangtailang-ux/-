"""index.html + css + js を1つのHTMLファイルにまとめる（配布・プレビュー用）
使い方: python3 build.py  →  dist/eiken-words.html
"""
import re
from pathlib import Path

root = Path(__file__).parent
html = (root / "index.html").read_text(encoding="utf8")

html = re.sub(
    r'<link rel="stylesheet" href="([^"]+)">',
    lambda m: "<style>\n" + (root / m.group(1)).read_text(encoding="utf8") + "</style>",
    html,
)
html = re.sub(
    r'<script src="([^"]+)"></script>',
    lambda m: "<script>\n" + (root / m.group(1)).read_text(encoding="utf8") + "</script>",
    html,
)

out = root / "dist" / "eiken-words.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf8")
print(f"built {out} ({len(html):,} bytes)")

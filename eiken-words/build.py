"""index.html + css + js を1つのHTMLファイルにまとめる（プレビュー・配布用）
使い方: python3 build.py  →  dist/eiken-words.html
※ Web公開では、このフォルダをそのまま公開する（dist は使わない）
"""
import base64
import re
from pathlib import Path

root = Path(__file__).parent
html = (root / "index.html").read_text(encoding="utf8")

# CSS・JS を埋め込む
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

# アイコンはデータURIにし、1ファイルでは使えないマニフェスト類は外す
svg = base64.b64encode((root / "icons/icon.svg").read_bytes()).decode()
html = html.replace('"icons/icon.svg"', f'"data:image/svg+xml;base64,{svg}"')
html = re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>\n', "", html)

out = root / "dist" / "eiken-words.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf8")
print(f"built {out} ({len(html):,} bytes)")

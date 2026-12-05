"""例文を js/data/examples.js に追加する
使い方: python3 tools/merge_examples.py 追加ファイル.txt
追加ファイルの形式（1行1語）:  word|English example.|日本語訳
同じ単語の例文は新しいもので上書きする。
"""
import json
import re
import sys
from pathlib import Path

examples_js = Path(__file__).resolve().parent.parent / "js" / "data" / "examples.js"
HEADER = """// 単語の例文データ（tools/merge_examples.py で追加）
// キーは英単語（小文字）、値は [英語の例文, 日本語訳]
const EXAMPLES = """


def load():
    if not examples_js.exists():
        return {}
    m = re.search(r"const EXAMPLES = (\{.*\});", examples_js.read_text(encoding="utf8"), re.S)
    return json.loads(m.group(1)) if m else {}


def main(path):
    data = load()
    for line in Path(path).read_text(encoding="utf8").splitlines():
        parts = [p.strip() for p in line.split("|")]
        if len(parts) == 3 and all(parts):
            data[parts[0].lower()] = [parts[1], parts[2]]
    rows = [f"  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}" for k, v in sorted(data.items())]
    body = "{\n" + ",\n".join(rows) + "\n}"
    examples_js.write_text(HEADER + body + ";\n", encoding="utf8")
    print(f"例文: {len(data)}語")


if __name__ == "__main__":
    main(sys.argv[1])

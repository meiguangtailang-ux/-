"""単語リストを js/data/words.js に追加する
使い方: python3 tools/merge_words.py 追加ファイル.txt
追加ファイルの形式:
  ## 準2級
  word|意味
  ...
すでにある単語（大文字小文字は区別しない）は追加しない。
同じ単語が複数の級にあるときは、下の級（簡単な方）に残す。
"""
import re
import sys
from pathlib import Path

GRADES = ["5級", "4級", "3級", "準2級", "2級"]
words_js = Path(__file__).resolve().parent.parent / "js" / "data" / "words.js"


def read_additions(path):
    add, grade = {}, None
    for line in Path(path).read_text(encoding="utf8").splitlines():
        line = line.strip()
        if not line:
            continue
        if line.startswith("## "):
            grade = line[3:]
            add.setdefault(grade, [])
        elif "|" in line and grade:
            add[grade].append(line)
    return add


def main(path):
    add = read_additions(path)
    src = words_js.read_text(encoding="utf8")
    seen = set()
    for g in GRADES:
        m = re.search(r'"%s": `(.*?)`' % re.escape(g), src, re.S)
        keep = []
        for line in m.group(1).split("\n") + add.get(g, []):
            key = line.split("|")[0].lower()
            if "|" in line and key not in seen:
                seen.add(key)
                keep.append(line)
        src = src[: m.start(1)] + "\n".join(keep) + src[m.end(1):]
        print(f"{g}: {len(keep)}語")
    words_js.write_text(src, encoding="utf8")
    print(f"合計: {len(seen)}語")


if __name__ == "__main__":
    main(sys.argv[1])

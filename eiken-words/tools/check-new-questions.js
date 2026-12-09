// 新しい問題（js/data/new-questions.js）の形をチェックする
// 使い方: node tools/check-new-questions.js          → まちがいがあれば一覧を出して終了コード 1
//         node tools/check-new-questions.js --stats  → 級ごと・分野ごとの問題数も出す（少ない分野を選ぶ目安）
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const files = ["core/util.js", "data/grammar.js", "data/writing.js", "data/grammar-categories.js", "data/new-questions.js"];
const code = files.map((f) => fs.readFileSync(path.join(root, "js", f), "utf8")).join(";\n");
// ブラウザ用のスクリプトをそのまま読み込む（document などは使わない部分だけ）
const ctx = new Function("document", "window", "localStorage", code +
  ";return { GRADES, GRAMMAR, WRITING, NEW_QUESTIONS, grammarCategory };")({}, {}, {});
const { GRADES, GRAMMAR, WRITING, NEW_QUESTIONS, grammarCategory } = ctx;

const errors = [];
const bad = (it, msg) => errors.push(`${it.id || "(idなし)"}: ${msg}`);
const ids = new Set();
const seenEn = new Map();
for (const q of [...GRAMMAR.filter((g) => !g.added), ...WRITING]) seenEn.set(q.en.toLowerCase(), q.id);

for (const it of NEW_QUESTIONS) {
  const m = /^n-(\d{4}-\d{2}-\d{2})-(\d{2,3})$/.exec(it.id || "");
  if (!m) bad(it, "id は n-YYYY-MM-DD-NN の形にする");
  else if (m[1] !== it.added) bad(it, "id の日付と added がちがう");
  if (ids.has(it.id)) bad(it, "id が重なっている");
  ids.add(it.id);
  if (!GRADES.includes(it.grade)) bad(it, `grade が不明: ${it.grade}`);
  for (const f of ["ja", "point", "explain"]) if (!String(it[f] || "").trim()) bad(it, `${f} が空`);
  if (it.ja && !/[。？！]$/.test(it.ja)) bad(it, "ja は 。か ？で終える");
  if (it.type === "fill") {
    if ((it.q.match(/\( \)/g) || []).length !== 1) bad(it, "q には ( ) をちょうど1つ入れる");
    if (!Array.isArray(it.choices) || it.choices.length !== 4) bad(it, "choices は4つ");
    else if (new Set(it.choices).size !== 4) bad(it, "choices が重なっている");
    if (!it.choices?.includes(it.a)) bad(it, "a が choices に入っていない");
    if (it.en) bad(it, "fill には en を書かない（q と a から作る）");
  } else if (it.type === "order") {
    if (!/^[A-Z].*[^ ][.?!]$/.test(it.en || "")) bad(it, "en は大文字で始め、. ? ! で終える");
    if (/ {2}|\s[.,?!]/.test(it.en || "")) bad(it, "en の空白がおかしい");
    const n = (it.en || "").split(" ").length;
    if (n < 3 || n > 14) bad(it, `並べ替えは3〜14語にする（今 ${n}語）`);
  } else bad(it, `type は fill か order: ${it.type}`);
  const en = (it.en || it.q.replace("( )", it.a)).toLowerCase();
  if (seenEn.has(en)) bad(it, `同じ英文がすでにある（${seenEn.get(en)}）`);
  seenEn.set(en, it.id);
  if (!grammarCategory(it.point)) bad(it, "point から分野が決まらない");
}

if (process.argv.includes("--stats")) {
  for (const g of GRADES) {
    const c = {};
    for (const q of GRAMMAR.filter((x) => x.grade === g)) {
      const k = grammarCategory(q.point).name;
      c[k] = (c[k] || 0) + 1;
    }
    const list = Object.entries(c).sort((a, b) => a[1] - b[1]).map(([k, n]) => `${k} ${n}`);
    console.log(`${g}: ${list.join(" / ")}`);
  }
  const days = [...new Set(NEW_QUESTIONS.map((q) => q.added))];
  console.log(`追加した問題: ${NEW_QUESTIONS.length}問（${days.length}日分、最新 ${days.at(-1) || "なし"}）`);
}

if (errors.length) {
  console.error(`❌ ${errors.length}件のまちがい\n` + errors.join("\n"));
  process.exit(1);
}
console.log(`✅ OK（新しい問題 ${NEW_QUESTIONS.length}問）`);

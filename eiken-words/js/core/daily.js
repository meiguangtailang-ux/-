// 今日の50問：成績から毎日50問を組み、その日のうちは同じ問題を続きから解けるようにする
// 内訳（配分の設定で変わる）：苦手・まちがい / 忘れかけ（間隔復習） / まだ解いていない / ライティング
// 保存の形：{ day: "YYYY-MM-DD", sets: { 級: { mix, list: [[記録キー, モード], …], pos: 解いた数 } } }
const DAILY_MIXES = {
  weak: { label: "苦手中心", n: [25, 10, 10, 5] },
  even: { label: "バランス", n: [15, 10, 20, 5] },
  fresh: { label: "新しい問題中心", n: [8, 7, 30, 5] },
};
const DAILY_PARTS = ["苦手", "復習", "新しい", "書く"];

// 正解した回数ごとの「次に出すまでの日数」（間隔復習）
const REVIEW_DAYS = [1, 2, 4, 7, 14, 30];

const Daily = {
  KEY: "eiken-daily",
  cache: null,
  load() {
    if (!this.cache) {
      try { this.cache = JSON.parse(localStorage.getItem(this.KEY)) || {}; }
      catch { this.cache = {}; }
    }
    if (this.cache.day !== Stats.dayKey()) this.cache = { day: Stats.dayKey(), sets: {} };
    return this.cache;
  },
  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.cache)); } catch {}
  },

  // この級の今日のセット（まだ解いていなくて配分が変わったら作り直す）
  get(grade, mix) {
    const data = this.load();
    let set = data.sets[grade];
    if (!set || (set.mix !== mix && set.pos === 0)) {
      set = data.sets[grade] = { mix, list: buildDaily(grade, mix).map((e) => [itemKey(e.item), e.mode, e.part]), pos: 0 };
      this.save();
    }
    return set;
  },

  // セットの問題（データから消えた問題は飛ばす）
  entries(grade, mix) {
    const pool = dailyPool(grade);
    return this.get(grade, mix).list
      .map(([key, mode, part]) => ({ item: pool.get(key), mode, part }))
      .filter((e) => e.item && MODES[e.mode]);
  },

  setPos(grade, pos) {
    const set = this.load().sets[grade];
    if (!set || pos <= set.pos) return false;
    set.pos = Math.min(pos, set.list.length);
    this.save();
    return set.pos === set.list.length; // ちょうど全部解き終わったら true
  },

  reset() {
    this.cache = null;
    try { localStorage.removeItem(this.KEY); } catch {}
  },
};

// 級の問題すべて（記録キー → 問題）
function dailyPool(grade) {
  const pool = new Map();
  for (const it of [...(WORD_LIST[grade] || []), ...GRAMMAR.filter((q) => q.grade === grade), ...WRITING.filter((q) => q.grade === grade)]) {
    pool.set(itemKey(it), it);
  }
  return pool;
}

// 問題に合うモード（単語は成績で4択・つづりを使い分け、ライティングは練習→試験）
function dailyMode(item, part) {
  if (item.type === "fill" || item.type === "order") return item.type;
  if (item.type === "write") return Stage.cleared(item) || !WRITING_STEPS[item.en] ? "write" : "writeStep";
  const r = Storage.get(itemKey(item));
  if (part === "新しい") return "quiz";
  return r.ok > 0 ? "spell" : "quizJa";
}

// 苦手な文法分野（正答率が低い順）。まだ解いていない分野は後ろ
function weakCategories(items) {
  const c = {};
  for (const q of items) {
    const r = Storage.get(itemKey(q));
    const k = grammarCategory(q.point).name;
    const s = (c[k] ||= { ok: 0, n: 0 });
    s.ok += r.ok; s.n += r.ok + r.ng;
  }
  return Object.entries(c).sort((a, b) => (a[1].n ? a[1].ok / a[1].n : 2) - (b[1].n ? b[1].ok / b[1].n : 2)).map(([k]) => k);
}

// 2つの一覧を交互に並べる（短いほうが終わったら長いほうの残り）
function alternate(a, b) {
  const out = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (i < a.length) out.push(a[i]);
    if (i < b.length) out.push(b[i]);
  }
  return out;
}

function buildDaily(grade, mixId) {
  const mix = (DAILY_MIXES[mixId] || DAILY_MIXES.weak).n;
  const today = dayNumber();
  const rec = (it) => Storage.get(itemKey(it));
  const seen = (it) => { const r = rec(it); return r.ok + r.ng + (r.h || 0) > 0; };
  const words = WORD_LIST[grade] || [];
  const grammar = GRAMMAR.filter((q) => q.grade === grade);
  const writing = WRITING.filter((q) => q.grade === grade);
  const study = [...words, ...grammar];

  // 苦手：まちがえたことがあり、まだ覚えていない問題（苦手度の高い順）→ 苦手分野の覚えていない問題
  const cats = weakCategories(grammar.filter(seen));
  const weak = [
    ...shuffle(study.filter((it) => rec(it).ng > 0 && !Storage.isMastered(itemKey(it))))
      .sort((a, b) => Storage.weakness(itemKey(b)) - Storage.weakness(itemKey(a))),
    ...cats.flatMap((k) => shuffle(grammar.filter((q) => grammarCategory(q.point).name === k && seen(q) && !Storage.isMastered(itemKey(q))))),
  ];
  // 忘れかけ：正解したことがあり、前に答えてから日がたった問題（期限をすぎた割合が大きい順）
  const due = (it) => { const r = rec(it); return r.t ? (today - r.t) / REVIEW_DAYS[Math.min(r.ok, 5)] : 1; };
  const review = shuffle(study.filter((it) => rec(it).ok > 0)).sort((a, b) => due(b) - due(a));
  // まだ解いていない：新しく追加された問題を先に、あとは文法と単語を交互に（単語ばかりにならないように）
  const fresh = [
    ...grammar.filter((q) => q.added && !seen(q)).sort((a, b) => b.added.localeCompare(a.added)),
    ...alternate(shuffle(grammar.filter((q) => !q.added && !seen(q))), shuffle(words.filter((w) => !seen(w)))),
  ];
  const write = shuffle(writing.filter((q) => !Storage.isMastered(itemKey(q))))
    .sort((a, b) => Storage.weakness(itemKey(b)) - Storage.weakness(itemKey(a)));

  // 枠ごとに取り、足りない分はほかの枠・のこりの問題からうめる
  const used = new Set();
  const out = [];
  const take = (list, n, part) => {
    for (const it of list) {
      if (n <= 0) break;
      const k = itemKey(it);
      if (used.has(k)) continue;
      used.add(k);
      out.push({ item: it, part, mode: dailyMode(it, part) });
      n--;
    }
    return n;
  };
  const [nWeak, nReview, nFresh, nWrite] = mix;
  let rest = take(weak, nWeak, "苦手") + take(review, nReview, "復習") + take(fresh, nFresh, "新しい") + take(write, nWrite, "書く");
  rest = take(fresh, rest, "新しい");
  rest = take(review, rest, "復習");
  rest = take(shuffle(study), rest, "復習");

  // 書く問題は最後にまとめ、ほかはまぜる
  return [...shuffle(out.filter((e) => e.part !== "書く")), ...out.filter((e) => e.part === "書く")];
}

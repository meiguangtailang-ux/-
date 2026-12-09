// 学習記録（キーごとに正解数 ok / 不正解数 ng / ヒントを使った正解 h / 最後に答えた日 t）
// ヒントを使った正解は ok に入れない（＝「覚えた」に数えず、また出てくる）
// 単語は英単語そのもの、文法・ライティングは問題IDをキーにする。
// localStorage が使えない環境（プレビュー等）ではメモリ上だけで記録する
const Storage = {
  KEY: "eiken-progress",
  cache: null,
  load() {
    if (!this.cache) {
      try { this.cache = JSON.parse(localStorage.getItem(this.KEY)) || {}; }
      catch { this.cache = {}; }
    }
    return this.cache;
  },
  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.cache)); } catch {}
  },
  get(key) { return this.load()[key] || { ok: 0, ng: 0 }; },
  all() { return this.load(); },
  record(key, correct, hinted = false) {
    const data = this.load();
    const r = data[key] || { ok: 0, ng: 0 };
    if (!correct) r.ng++;
    else if (hinted) r.h = (r.h || 0) + 1;
    else r.ok++;
    r.t = dayNumber();
    data[key] = r;
    this.save();
  },
  isMastered(key) { const r = this.get(key); return r.ok >= 2 && r.ok > r.ng; },
  // 苦手度：間違いが多く正解が少ないほど高い。未出題は中くらい
  weakness(key) {
    const r = this.get(key);
    return r.ok + r.ng === 0 ? 1 : r.ng * 2 - r.ok;
  },
  reset() {
    this.cache = {};
    try { localStorage.removeItem(this.KEY); } catch {}
  },
};

// 問題・単語ごとの記録キー
const itemKey = (item) => item.id || item.en;

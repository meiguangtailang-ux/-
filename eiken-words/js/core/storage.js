// 学習記録（キーごとに正解数 ok / 不正解数 ng）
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
  record(key, correct) {
    const data = this.load();
    const r = data[key] || { ok: 0, ng: 0 };
    correct ? r.ok++ : r.ng++;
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

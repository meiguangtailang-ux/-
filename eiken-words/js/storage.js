// 覚えた単語・間違えた単語の記録
// localStorage に保存。使えない環境（プレビュー等）ではメモリ上だけで記録する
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
  get(en) { return this.load()[en] || { ok: 0, ng: 0 }; },
  record(en, correct) {
    const data = this.load();
    const r = data[en] || { ok: 0, ng: 0 };
    correct ? r.ok++ : r.ng++;
    data[en] = r;
    this.save();
  },
  isMastered(en) { const r = this.get(en); return r.ok >= 2 && r.ok > r.ng; },
  reset() {
    this.cache = {};
    try { localStorage.removeItem(this.KEY); } catch {}
  },
};

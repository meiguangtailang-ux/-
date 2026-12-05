// まちがいの記録：文法・ライティングで「どう答えてまちがえたか」を残す
// 1件の形：{ id: 問題ID, given: 自分の答え, at: 日時（ミリ秒） }
// 新しい順に最大 MAX 件まで保存する
const Mistakes = {
  KEY: "eiken-mistakes",
  MAX: 500,
  cache: null,
  load() {
    if (!this.cache) {
      try { this.cache = JSON.parse(localStorage.getItem(this.KEY)) || []; }
      catch { this.cache = []; }
    }
    return this.cache;
  },
  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.cache)); } catch {}
  },

  add(item, given) {
    if (!item.id || !String(given).trim()) return;
    const list = this.load();
    list.unshift({ id: item.id, given: String(given).trim(), at: Date.now() });
    list.length = Math.min(list.length, this.MAX);
    this.save();
  },

  // 問題IDの一覧に当てはまる記録（新しい順）
  forIds(ids) {
    const set = new Set(ids);
    return this.load().filter((m) => set.has(m.id));
  },

  reset() {
    this.cache = [];
    try { localStorage.removeItem(this.KEY); } catch {}
  },
};

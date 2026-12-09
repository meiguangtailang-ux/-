// 練習 → 試験 の段階
//   練習モードで答えを見ずに組み立てられた問題は「練習クリア」にする
//   練習クリアの問題は練習モードに出さず、試験モードで先に出す
//   試験モードでまちがえたら、練習クリアを取り消して練習にもどす
// 記録：{ 問題のキー: 1 }
const Stage = {
  KEY: "eiken-stage",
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
  cleared(item) { return !!this.load()[itemKey(item)]; },
  clear(item) { this.load()[itemKey(item)] = 1; this.save(); },
  unclear(item) { delete this.load()[itemKey(item)]; this.save(); },
  count(items) { return items.filter((it) => this.cleared(it)).length; },
  reset() {
    this.cache = {};
    try { localStorage.removeItem(this.KEY); } catch {}
  },
};

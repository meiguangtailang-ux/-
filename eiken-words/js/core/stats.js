// 日ごとの学習記録（連続日数・今日の回答数・正答率）
const Stats = {
  KEY: "eiken-stats",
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

  // 端末の日付（YYYY-MM-DD）
  dayKey(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  },

  add(correct) {
    const data = this.load();
    const day = (data[this.dayKey()] ||= { n: 0, ok: 0 });
    day.n++;
    if (correct) day.ok++;
    this.save();
  },

  today() { return this.load()[this.dayKey()] || { n: 0, ok: 0 }; },

  // 今日（まだなら昨日）から何日続けて学習したか
  streak() {
    const data = this.load();
    const d = new Date();
    if (!data[this.dayKey(d)]) d.setDate(d.getDate() - 1);
    let n = 0;
    while (data[this.dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  },

  // 直近7日の回答数（グラフ用）
  week() {
    const data = this.load();
    return [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return { label: "日月火水木金土"[d.getDay()], n: (data[this.dayKey(d)] || {}).n || 0 };
    });
  },

  reset() {
    this.cache = {};
    try { localStorage.removeItem(this.KEY); } catch {}
  },
};

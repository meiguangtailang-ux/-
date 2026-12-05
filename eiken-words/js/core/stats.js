// 日ごとの学習記録（連続日数・回答数・正答率・ヒント・モード別・級別・目標達成）
// 1日分の形：{ n: 回答数, ok: 正解数, h: ヒントを使った数, done: 目標を達成したか,
//             m: {モード: [n, ok]}, g: {級: [n, ok]} }
// 連続日数（🔥）は「目標を達成した日」が続いた数。目標ができる前の日は、学習した日を達成とみなす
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

  // 記録して、この回答で今日の目標を達成したら true を返す
  add(correct, { mode, grade, hinted, goal = 1 } = {}) {
    const data = this.load();
    const day = (data[this.dayKey()] ||= { n: 0, ok: 0, done: false });
    const before = !!day.done;
    day.n++;
    if (correct) day.ok++;
    if (hinted) day.h = (day.h || 0) + 1;
    for (const [field, name] of [["m", mode], ["g", grade]]) {
      if (!name) continue;
      const c = ((day[field] ||= {})[name] ||= [0, 0]);
      c[0]++;
      if (correct) c[1]++;
    }
    day.done = before || day.n >= goal;
    this.save();
    return !before && day.done;
  },

  achieved(r) { return !!r && (r.done ?? r.n > 0); },

  today() { return this.load()[this.dayKey()] || { n: 0, ok: 0 }; },

  // 今日（まだ達成していなければ昨日）から何日続けて目標を達成したか
  streak() {
    const data = this.load();
    const d = new Date();
    if (!this.achieved(data[this.dayKey(d)])) d.setDate(d.getDate() - 1);
    let n = 0;
    while (this.achieved(data[this.dayKey(d)])) { n++; d.setDate(d.getDate() - 1); }
    return n;
  },

  // 今までで一番長く続いた日数
  longest() {
    const data = this.load();
    const days = Object.keys(data).filter((k) => this.achieved(data[k])).sort();
    let best = 0, run = 0, prev = null;
    for (const k of days) {
      const d = new Date(k + "T00:00:00");
      run = prev && (d - prev) / 864e5 === 1 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = d;
    }
    return best;
  },

  // 直近 n 日（古い順）。グラフ用
  days(n) {
    const data = this.load();
    return [...Array(n)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (n - 1 - i));
      const r = data[this.dayKey(d)] || {};
      return { date: d, label: "日月火水木金土"[d.getDay()], n: r.n || 0, ok: r.ok || 0, done: this.achieved(r) };
    });
  },
  week() { return this.days(7); },

  // ぜんぶの日の合計：{ n, ok, h, days, m: {モード: [n, ok]}, g: {級: [n, ok]} }
  totals() {
    const t = { n: 0, ok: 0, h: 0, days: 0, goalDays: 0, m: {}, g: {} };
    for (const r of Object.values(this.load())) {
      t.n += r.n || 0; t.ok += r.ok || 0; t.h += r.h || 0; t.days++;
      if (this.achieved(r)) t.goalDays++;
      for (const f of ["m", "g"]) {
        for (const [k, [n, ok]] of Object.entries(r[f] || {})) {
          const c = (t[f][k] ||= [0, 0]);
          c[0] += n; c[1] += ok;
        }
      }
    }
    return t;
  },

  reset() {
    this.cache = {};
    try { localStorage.removeItem(this.KEY); } catch {}
  },
};

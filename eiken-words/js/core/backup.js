// 学習記録のバックアップ：ファイルに書き出す / 読み込んで今の記録と合わせる
// 合わせ方（どちらの端末の記録も消さない）
//   問題ごとの記録：答えた回数が多いほうを残す
//   日ごとの記録　：問題数が多いほうを残す
//   自分の単語　　：両方を合わせる（同じ単語は1つ）
//   まちがいの記録：両方を合わせる（同じ記録は1つ、新しい順）
//   練習クリア　　：両方を合わせる
const Backup = {
  APP: "eiken-training",
  KEYS: { progress: "eiken-progress", stats: "eiken-stats", custom: "eiken-custom-words", settings: "eiken-settings", mistakes: "eiken-mistakes", stage: "eiken-stage" },

  read(key, empty) {
    try { return JSON.parse(localStorage.getItem(key)) || empty; } catch { return empty; }
  },

  // 今の記録を1つのJSONにまとめる
  dump() {
    const K = this.KEYS;
    return {
      app: this.APP, version: 1, exported: new Date().toISOString(),
      progress: this.read(K.progress, {}), stats: this.read(K.stats, {}),
      custom: this.read(K.custom, []), settings: this.read(K.settings, {}), mistakes: this.read(K.mistakes, []),
      stage: this.read(K.stage, {}),
    };
  },

  // ファイルとして保存（ダウンロード）
  download() {
    const blob = new Blob([JSON.stringify(this.dump())], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `eiken-backup-${Stats.dayKey()}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },

  // 読み込んだJSONを今の記録と合わせる。合わせた数を返す（形がちがえば null）
  merge(text) {
    let d;
    try { d = JSON.parse(text); } catch { return null; }
    if (!d || d.app !== this.APP) return null;
    const K = this.KEYS;
    const answered = (r) => (r ? (r.ok || 0) + (r.ng || 0) + (r.h || 0) : 0);

    const progress = this.read(K.progress, {});
    let items = 0;
    for (const [k, r] of Object.entries(d.progress || {})) {
      if (answered(r) > answered(progress[k])) { progress[k] = r; items++; }
    }
    const stats = this.read(K.stats, {});
    let days = 0;
    for (const [k, r] of Object.entries(d.stats || {})) {
      if ((r.n || 0) > ((stats[k] || {}).n || 0)) { stats[k] = r; days++; }
    }
    const custom = this.read(K.custom, []);
    const have = new Set(custom.map((w) => w.en.toLowerCase()));
    let words = 0;
    for (const w of d.custom || []) {
      if (w && w.en && !have.has(w.en.toLowerCase())) { custom.push(w); have.add(w.en.toLowerCase()); words++; }
    }

    const seen = new Set();
    const mistakes = [...this.read(K.mistakes, []), ...(d.mistakes || [])]
      .filter((m) => m && m.id && !seen.has(`${m.id}|${m.at}`) && seen.add(`${m.id}|${m.at}`))
      .sort((a, b) => b.at - a.at).slice(0, Mistakes.MAX);

    const stage = { ...this.read(K.stage, {}), ...(d.stage || {}) };

    try {
      localStorage.setItem(K.stage, JSON.stringify(stage));
      localStorage.setItem(K.mistakes, JSON.stringify(mistakes));
      localStorage.setItem(K.progress, JSON.stringify(progress));
      localStorage.setItem(K.stats, JSON.stringify(stats));
      localStorage.setItem(K.custom, JSON.stringify(custom));
    } catch { return null; }
    return { items, days, words };
  },
};

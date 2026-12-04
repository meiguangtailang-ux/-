// 覚えた単語・間違えた単語を localStorage に保存
const Storage = {
  KEY: "eiken-progress",
  load() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || {}; }
    catch { return {}; }
  },
  save(data) { localStorage.setItem(this.KEY, JSON.stringify(data)); },
  get(en) { return this.load()[en] || { ok: 0, ng: 0 }; },
  record(en, correct) {
    const data = this.load();
    const r = data[en] || { ok: 0, ng: 0 };
    correct ? r.ok++ : r.ng++;
    data[en] = r;
    this.save(data);
  },
  isMastered(en) { const r = this.get(en); return r.ok >= 2 && r.ok > r.ng; },
  reset() { localStorage.removeItem(this.KEY); },
};

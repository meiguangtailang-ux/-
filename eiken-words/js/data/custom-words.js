// 自分で追加した単語（localStorage に保存し、起動時に WORD_LIST へ合流させる）
const CustomWords = {
  KEY: "eiken-custom-words",
  load() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; } catch { return []; }
  },
  save(list) {
    try { localStorage.setItem(this.KEY, JSON.stringify(list)); } catch {}
  },

  // 「英単語,意味」「英単語<TAB>意味」「英単語|意味」の行を読み取る
  parse(text) {
    return text.split(/\r?\n/).map((line) => {
      const m = line.match(/^\s*([^,\t|，]+?)\s*[,\t|，]\s*(.+?)\s*$/);
      return m && /[a-zA-Z]/.test(m[1]) ? { en: m[1], ja: m[2].replace(/^"|"$/g, "") } : null;
    }).filter(Boolean);
  },

  // 追加して、実際に増えた数を返す
  add(text, grade) {
    const list = this.load();
    const exists = new Set(Object.values(WORD_LIST).flat().map((w) => w.en.toLowerCase()));
    let added = 0;
    for (const w of this.parse(text)) {
      if (exists.has(w.en.toLowerCase())) continue;
      exists.add(w.en.toLowerCase());
      const word = { ...w, grade, custom: true };
      list.push(word);
      (WORD_LIST[grade] = WORD_LIST[grade] || []).push(word);
      added++;
    }
    this.save(list);
    return added;
  },

  // 起動時に呼ぶ
  apply() {
    const exists = new Set(Object.values(WORD_LIST).flat().map((w) => w.en.toLowerCase()));
    for (const w of this.load()) {
      if (exists.has(w.en.toLowerCase())) continue;
      (WORD_LIST[w.grade] = WORD_LIST[w.grade] || []).push(w);
    }
  },

  count() { return this.load().length; },
  clear() { try { localStorage.removeItem(this.KEY); } catch {} },
};

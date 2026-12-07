// 学習記録の保存（localStorage）。他のモジュールはここだけを通して読み書きする。
window.Store = (() => {
  const KEY = "gendai-lab-v1";
  const empty = () => ({ cards:{}, answered:0, correct:0, days:[] });
  let data;
  try { data = Object.assign(empty(), JSON.parse(localStorage.getItem(KEY))); } catch { data = empty(); }
  const save = () => localStorage.setItem(KEY, JSON.stringify(data));
  const today = () => new Date().toISOString().slice(0,10);

  return {
    get: () => data,
    save,
    today,
    // 回答を記録し、学習日を追加する
    record(isCorrect) {
      data.answered++; if (isCorrect) data.correct++;
      if (!data.days.includes(today())) data.days.push(today());
      save();
    },
    streak() {
      let n = 0; const d = new Date();
      while (data.days.includes(d.toISOString().slice(0,10))) { n++; d.setDate(d.getDate()-1); }
      return n;
    }
  };
})();

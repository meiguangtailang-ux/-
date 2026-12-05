// 成績の統計画面：全体の数字 / 30日のグラフ / 級ごとの習得 / モード別の正答率 / 苦手ランキング

const percent = (ok, n) => (n ? Math.round((ok / n) * 100) : 0);

// 正答率で色を変える（80%以上=緑、50%以上=黄、それ未満=赤）
const rateClass = (r) => (r >= 80 ? "good" : r >= 50 ? "mid" : "low");

function renderStats() {
  clearTimeout(state.timer);
  const t = Stats.totals();
  $("#statsSummary").innerHTML = [
    [t.n, "問 答えた"],
    [t.n ? `${percent(t.ok, t.n)}%` : "—", "正答率"],
    [t.days, "日 学習"],
    [t.goalDays, "日 目標達成"],
    [Stats.longest(), "日 最長連続"],
    [t.n ? `${percent(t.h, t.n)}%` : "—", "ヒント使用"],
  ].map(([v, l]) => `<div><b>${v}</b><small>${l}</small></div>`).join("");
  renderStatsChart();
  renderStatsGrades(t);
  renderStatsModes(t);
  renderStatsWeak();
  show("statsView");
}

// 直近30日：棒の高さ＝回答数、色＝その日の正答率
function renderStatsChart() {
  const days = Stats.days(30);
  const max = Math.max(5, ...days.map((d) => d.n));
  $("#statsChart").innerHTML = days.map((d, i) => {
    const r = percent(d.ok, d.n);
    const label = i % 5 === 4 || i === 29 ? `${d.date.getMonth() + 1}/${d.date.getDate()}` : "";
    return `<div class="sc-col" title="${d.date.getMonth() + 1}/${d.date.getDate()}：${d.n}問・正答率${r}%">
      <i class="${d.n ? rateClass(r) : ""}" style="height:${d.n ? Math.max(6, (d.n / max) * 100) : 2}%"></i><span>${label}</span></div>`;
  }).join("");
}

// 級ごと：単語・文法・ライティングの「覚えた数 / 全部」と、その級の正答率
function renderStatsGrades(t) {
  const tabs = [["word", "単語"], ["grammar", "文法"], ["writing", "ライティング"]];
  $("#statsGrades").innerHTML = GRADES.map((g) => {
    const [n, ok] = t.g[g] || [0, 0];
    const rows = tabs.map(([tab, name]) => {
      const list = itemsFor(tab, g);
      if (!list.length) return "";
      const done = list.filter((it) => Storage.isMastered(itemKey(it))).length;
      return `<div class="bar-row"><span>${name}</span><div class="bar"><i style="width:${percent(done, list.length)}%"></i></div><small>${done}/${list.length}</small></div>`;
    }).join("");
    return `<div class="sg" style="--c:${GRADE_COLORS[g]}">
      <div class="sg-head"><b>${g}</b><small>${n ? `${n}問・正答率 ${percent(ok, n)}%` : "まだ記録なし"}</small></div>${rows}</div>`;
  }).join("");
}

// モード別の正答率
function renderStatsModes(t) {
  const rows = Object.entries(MODES).filter(([k]) => t.m[k]).map(([k, m]) => {
    const [n, ok] = t.m[k];
    const r = percent(ok, n);
    return `<div class="bar-row"><span>${m.name}</span><div class="bar ${rateClass(r)}"><i style="width:${r}%"></i></div><small>${r}%（${n}問）</small></div>`;
  });
  $("#statsModes").innerHTML = rows.length ? rows.join("") : `<p class="desc">問題を解くと、ここにモードごとの正答率が出ます</p>`;
}

// 記録キー → 問題（単語・文法・ライティング）
function itemIndex() {
  const all = [...Object.values(WORD_LIST).flat(), ...GRAMMAR, ...WRITING, ...OPINION];
  return new Map(all.map((it) => [itemKey(it), it]));
}

// 苦手：まちがえたことがあり、まだ覚えていないもの（苦手度の高い順）
function weakItems() {
  const index = itemIndex();
  return Object.entries(Storage.all())
    .filter(([k, r]) => r.ng > 0 && index.has(k) && !Storage.isMastered(k))
    .sort(([a, ra], [b, rb]) => Storage.weakness(b) - Storage.weakness(a) || rb.ng - ra.ng)
    .map(([k, r]) => ({ item: index.get(k), r }));
}

function renderStatsWeak() {
  const weak = weakItems();
  const words = weak.filter((w) => !w.item.type);
  $("#statsWeakBtn").hidden = words.length === 0;
  $("#statsWeakBtn").textContent = `🔁 苦手な単語を4択で練習（${words.length}語）`;
  $("#statsWeak").innerHTML = weak.length ? weak.slice(0, 15).map(({ item, r }) => {
    const main = item.type === "opinion" ? item.question : item.type === "write" ? item.ja : item.en;
    const sub = item.type === "write" ? item.en : item.type === "opinion" ? "意見を書く" : item.ja;
    return `<div class="miss"><button class="speak-mini" data-say="${escapeHtml(item.en)}">🔊</button>
      <div><b>${escapeHtml(main)}</b><small>${escapeHtml(item.grade)}・${escapeHtml(sub)}</small></div>
      <span class="wk-count">✕${r.ng} ○${r.ok}${r.h ? ` 💡${r.h}` : ""}</span></div>`;
  }).join("") : `<p class="desc">まちがえた問題はまだありません 🎉</p>`;
}

// 苦手な単語だけを4択（英→日）で練習
function practiceWeakWords() {
  const words = weakItems().filter((w) => !w.item.type).map((w) => w.item);
  if (!words.length) return;
  state.mode = "quiz";
  beginQueue(words.slice(0, Number($("#count").value)));
}

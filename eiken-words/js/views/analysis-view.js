// 文法の苦手分析：文法・ライティングの記録を「分野」と「文法ポイント」ごとに集計し、
// まちがえた答え・正解・解説を並べて、まちがえる原因を見つけられるようにする

const anaState = { grade: "all" };

// 文法ポイントごとの集計：{ point, cat, grades, n, ok, ng, h, items }
function pointStats() {
  const map = new Map();
  for (const q of [...GRAMMAR, ...WRITING]) {
    if (anaState.grade !== "all" && q.grade !== anaState.grade) continue;
    const s = map.get(q.point) || { point: q.point, cat: grammarCategory(q.point), grades: new Set(), n: 0, ok: 0, ng: 0, h: 0, items: [] };
    const r = Storage.get(itemKey(q));
    s.grades.add(q.grade);
    s.items.push(q);
    s.ok += r.ok; s.ng += r.ng; s.h += r.h || 0;
    s.n += r.ok + r.ng + (r.h || 0);
    map.set(q.point, s);
  }
  return [...map.values()];
}

// 分野ごとにまとめる
function categoryStats(points) {
  return GRAMMAR_CATEGORIES.map((c) => {
    const ps = points.filter((p) => p.cat === c);
    const sum = (k) => ps.reduce((a, p) => a + p[k], 0);
    return { cat: c, n: sum("n"), ok: sum("ok") + sum("h"), ng: sum("ng"), points: ps };
  }).filter((c) => c.points.length);
}

const correctRate = (s) => percent(s.ok + (s.h || 0), s.n);

function renderAnalysis() {
  clearTimeout(state.timer);
  $("#anaGrades").innerHTML = ["all", ...GRADES].map((g) =>
    `<button class="point ${anaState.grade === g ? "active" : ""}" data-g="${g}">${g === "all" ? "全部" : g}</button>`).join("");
  const points = pointStats();
  const cats = categoryStats(points);
  renderAnaSummary(points, cats);
  renderAnaCats(cats);
  renderAnaPoints(points);
  show("analysisView");
}

// いちばんの弱点をひとことで
function renderAnaSummary(points, cats) {
  const answered = cats.filter((c) => c.n);
  if (!answered.length) {
    $("#anaSummary").innerHTML = `<p>文法・ライティングの問題を解くと、ここに「どこでまちがえやすいか」が出ます。</p>`;
    return;
  }
  const n = answered.reduce((a, c) => a + c.n, 0);
  const ng = answered.reduce((a, c) => a + c.ng, 0);
  const weakCats = answered.filter((c) => c.ng).sort((a, b) => percent(a.ok, a.n) - percent(b.ok, b.n));
  const weakPoints = points.filter((p) => p.ng).sort((a, b) => b.ng - a.ng || correctRate(a) - correctRate(b)).slice(0, 3);
  $("#anaSummary").innerHTML = weakCats.length
    ? `<p>いちばんまちがえやすい分野は <b>${weakCats[0].cat.icon} ${escapeHtml(weakCats[0].cat.name)}</b>（正答率 ${percent(weakCats[0].ok, weakCats[0].n)}%）。</p>
       <p>特に ${weakPoints.map((p) => `<span class="tag">${escapeHtml(p.point)}</span>`).join(" ")} でまちがえています。</p>
       <p class="desc small">これまで ${n}問中 ${ng}問まちがえました。下の一覧をタップすると、まちがえた答えと解説を見比べられます。</p>`
    : `<p>🎉 まちがえた文法はまだありません（${n}問）。</p>`;
}

// 分野別の正答率（低い順。まだ解いていない分野は最後）
function renderAnaCats(cats) {
  const sorted = [...cats].sort((a, b) => (!a.n) - (!b.n) || percent(a.ok, a.n) - percent(b.ok, b.n));
  $("#anaCats").innerHTML = sorted.map((c) => {
    if (!c.n) return `<div class="bar-row muted-row"><span>${c.cat.icon} ${escapeHtml(c.cat.name)}</span><div class="bar"></div><small>まだ</small></div>`;
    const r = percent(c.ok, c.n);
    return `<div class="bar-row"><span>${c.cat.icon} ${escapeHtml(c.cat.name)}</span><div class="bar ${rateClass(r)}"><i style="width:${r}%"></i></div><small>${r}%（✕${c.ng}）</small></div>`;
  }).join("");
}

// 文法ポイント別：まちがいが多い順。開くと、まちがえた答え・正解・解説・練習ボタン
function renderAnaPoints(points) {
  const list = points.filter((p) => p.n).sort((a, b) => b.ng - a.ng || correctRate(a) - correctRate(b));
  $("#anaPoints").innerHTML = list.length ? list.map((p) => {
    const r = correctRate(p);
    return `<details class="ana-point">
      <summary>
        <span class="ana-name">${escapeHtml(p.point)}<small>${p.cat.icon} ${escapeHtml(p.cat.name)}・${[...p.grades].join(" ")}</small></span>
        <span class="ana-rate ${rateClass(r)}">${r}%</span>
        <span class="wk-count">✕${p.ng} ○${p.ok}${p.h ? ` 💡${p.h}` : ""}</span>
      </summary>
      <div class="ana-body">${pointMistakesHtml(p)}${practiceButtonsHtml(p)}</div>
    </details>`;
  }).join("") : `<p class="desc">まだ記録がありません</p>`;
}

function pointMistakesHtml(p) {
  const byId = new Map(p.items.map((q) => [q.id, q]));
  const logs = Mistakes.forIds([...byId.keys()]).slice(0, 5);
  if (!logs.length) return `<p class="desc small">まちがえた答えの記録はまだありません（記録はこの機能を入れたあとから残ります）</p>`;
  const explain = new Set();
  return `<div class="points-label">まちがえた答え（新しい順）</div>` + logs.map((m) => {
    const q = byId.get(m.id);
    const showExplain = !explain.has(q.id);
    explain.add(q.id);
    return `<div class="ana-miss">
      <div class="ana-q">${q.type === "fill" ? escapeHtml(q.q).replace("( )", "（　　）") : escapeHtml(q.ja)}</div>
      <div><span class="ex-label">あなたの答え</span> <span class="w-ng">${escapeHtml(m.given)}</span></div>
      <div><span class="ex-label">正解</span> <span class="w-ok">${escapeHtml(q.type === "fill" ? q.a : q.en)}</span></div>
      ${showExplain && q.type === "write" ? `<details class="ex-alts"><summary>🧱 組み立て（途中式）を見る</summary>${buildStepsHtml(q)}</details>` : ""}
      ${showExplain ? `<p class="ex-text">💡 ${escapeHtml(q.explain)}</p>` : ""}
    </div>`;
  }).join("");
}

// その文法ポイントだけを練習するボタン（級×モードごと）
function practiceButtonsHtml(p) {
  const combos = new Map();
  for (const q of p.items) {
    const modes = q.type === "write" ? ["writeStep", "write"] : [q.type];
    for (const mode of modes) {
      const k = `${q.grade}|${mode}`;
      combos.set(k, (combos.get(k) || 0) + 1);
    }
  }
  return `<div class="ana-practice">` + [...combos].map(([k, n]) => {
    const [g, mode] = k.split("|");
    return `<button class="sub-btn" data-practice="${escapeHtml(k)}" data-point="${escapeHtml(p.point)}">▶ ${g} ${MODES[mode].name}（${n}問）</button>`;
  }).join("") + `</div>`;
}

// 文法ポイントを決めて練習（覚えた問題も含めて、苦手な順に出す）
function practicePoint(grade, mode, point) {
  Object.assign(state, { grade, mode, point, tab: MODES[mode].tab });
  const list = shuffle(MODES[mode].items(grade).filter((q) => q.point === point))
    .sort((a, b) => Storage.weakness(itemKey(b)) - Storage.weakness(itemKey(a)));
  beginQueue(list.slice(0, Number($("#count").value)));
}

function bindAnalysis() {
  $$(".open-analysis").forEach((b) => (b.onclick = renderAnalysis));
  $("#anaGrades").addEventListener("click", (e) => {
    const b = e.target.closest("[data-g]");
    if (b) { anaState.grade = b.dataset.g; renderAnalysis(); }
  });
  $("#anaPoints").addEventListener("click", (e) => {
    const b = e.target.closest("[data-practice]");
    if (!b) return;
    const [grade, mode] = b.dataset.practice.split("|");
    practicePoint(grade, mode, b.dataset.point);
  });
}

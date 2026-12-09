// 学習マップ：真ん中が級、枝が「単語・文法・ライティング」、枝の先（葉）が分野やまとまり
// 葉の色＝覚えた割合（まだ → 挑戦中 → 半分 → もう少し → 制覇★）。葉を押すと詳しい数字と「ここを練習」が出る

const WORD_CHUNK = 200; // 単語は200語ずつのまとまりにする
const mapState = { leaf: null };

// 問題の集まりの数字（覚えた数・答えた問題・正答率）
function leafStats(items) {
  let done = 0, seen = 0, ok = 0, ng = 0;
  for (const it of items) {
    const r = Storage.get(itemKey(it));
    if (Storage.isMastered(itemKey(it))) done++;
    if (r.ok + r.ng + (r.h || 0) > 0) seen++;
    ok += r.ok; ng += r.ng;
  }
  const n = items.length;
  const pct = n ? Math.round((done / n) * 100) : 0;
  const level = !seen ? 0 : pct >= 100 ? 4 : pct >= 70 ? 3 : pct >= 30 ? 2 : 1;
  return { n, done, seen, pct, level, rate: ok + ng ? Math.round((ok / (ok + ng)) * 100) : null };
}

// 級のマップの形（枝と葉）
function mapModel(grade) {
  const words = WORD_LIST[grade] || [];
  const grammar = GRAMMAR.filter((q) => q.grade === grade);
  const branches = [];
  if (words.length) {
    const leaves = [];
    for (let i = 0; i < words.length; i += WORD_CHUNK) {
      const end = Math.min(i + WORD_CHUNK, words.length);
      leaves.push({ id: `w${i}`, name: `${i + 1}–${end}`, full: `単語 ${i + 1}〜${end}語目`, items: words.slice(i, end), kind: "word" });
    }
    branches.push({ id: "word", name: "単語", leaves });
  }
  const cats = GRAMMAR_CATEGORIES.map((c) => ({ c, items: grammar.filter((q) => grammarCategory(q.point) === c) })).filter((x) => x.items.length);
  if (cats.length) {
    branches.push({ id: "grammar", name: "文法", leaves: cats.map(({ c, items }) =>
      ({ id: `g-${c.name}`, name: c.name, full: `文法：${c.name}`, items, kind: "grammar" })) });
  }
  const writing = [
    { id: "write", name: "和文英訳", full: "和文英訳", items: WRITING.filter((q) => q.grade === grade), kind: "write" },
    { id: "opinion", name: "意見を書く", full: "意見を書く（英作文）", items: OPINION.filter((q) => q.grade === grade), kind: "opinion" },
  ].filter((l) => l.items.length);
  if (writing.length) branches.push({ id: "writing", name: "書く", leaves: writing });

  for (const b of branches) {
    for (const l of b.leaves) l.st = leafStats(l.items);
    b.st = leafStats(b.leaves.flatMap((l) => l.items));
  }
  return { grade, branches, st: leafStats(branches.flatMap((b) => b.leaves.flatMap((l) => l.items))) };
}

function renderMap() {
  clearTimeout(state.timer);
  document.documentElement.style.setProperty("--accent", GRADE_COLORS[state.grade]);
  const model = mapModel(state.grade);
  const all = model.branches.flatMap((b) => b.leaves);
  // 選んでいる葉がなければ、おすすめ（始めたけれど覚えた割合が一番低い葉）
  if (!all.some((l) => l.id === mapState.leaf)) {
    const started = all.filter((l) => l.st.seen && l.st.pct < 100).sort((a, b) => a.st.pct - b.st.pct);
    mapState.leaf = (started[0] || all.find((l) => l.st.pct < 100) || all[0])?.id || null;
  }
  const grades = [...GRADES, ...(WORD_LIST[MY_GRADE] ? [MY_GRADE] : [])];
  $("#mapGrades").innerHTML = grades.map((g) =>
    `<button class="point ${g === state.grade ? "active" : ""}" data-grade="${g}">${g}</button>`).join("");
  $("#mapTree").innerHTML = `<svg class="mm-lines" aria-hidden="true"></svg>
    <div class="mm-root" style="--p:${model.st.pct}"><b>${escapeHtml(model.grade)}</b><span>${model.st.pct}%</span></div>
    <div class="mm-col">${model.branches.map((b) => `
      <div class="mm-branch" data-b="${b.id}">
        <div class="mm-bnode"><b>${b.name}</b><span>${b.st.pct}%</span></div>
        <div class="mm-leaves">${b.leaves.map((l) => `
          <button class="mm-leaf lv${l.st.level} ${l.id === mapState.leaf ? "sel" : ""}" data-leaf="${escapeHtml(l.id)}">
            <span class="mm-name">${l.st.level === 4 ? "★ " : ""}${escapeHtml(l.name)}</span>
            <span class="mm-bar"><i style="width:${l.st.pct}%"></i></span>
            <span class="mm-pct">${l.st.pct}%</span>
          </button>`).join("")}</div>
      </div>`).join("")}</div>`;
  renderMapDetail(all.find((l) => l.id === mapState.leaf));
  show("mapView");
  drawMapLines();
}

// 根 → 枝 → 葉 を曲線でつなぐ（画面の幅が変わったら引き直す）
function drawMapLines() {
  const tree = $("#mapTree");
  const svg = $(".mm-lines", tree);
  if (!svg || tree.closest("[hidden]")) return;
  const box = tree.getBoundingClientRect();
  const pt = (el, side) => {
    const r = el.getBoundingClientRect();
    return [(side === "r" ? r.right : r.left) - box.left, r.top + r.height / 2 - box.top];
  };
  const curve = ([x1, y1], [x2, y2]) => {
    const m = (x1 + x2) / 2;
    return `M${x1},${y1} C${m},${y1} ${m},${y2} ${x2},${y2}`;
  };
  const root = pt($(".mm-root", tree), "r");
  let d = "";
  $$(".mm-branch", tree).forEach((b) => {
    const node = $(".mm-bnode", b);
    d += `<path class="mm-trunk" d="${curve(root, pt(node, "l"))}"/>`;
    const from = pt(node, "r");
    $$(".mm-leaf", b).forEach((leaf) => (d += `<path d="${curve(from, pt(leaf, "l"))}"/>`));
  });
  svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  svg.innerHTML = d;
}
const mapResize = new ResizeObserver(() => drawMapLines());

// 葉の詳しい数字と「ここを練習」
function renderMapDetail(leaf) {
  const el = $("#mapDetail");
  if (!leaf) { el.innerHTML = `<p class="desc">この級の問題はまだありません</p>`; return; }
  const s = leaf.st;
  const label = ["まだ始めていない", "挑戦中", "半分くらい", "もう少しで制覇", "制覇！"][s.level];
  const weak = leaf.items.filter((it) => Storage.get(itemKey(it)).ng > 0 && !Storage.isMastered(itemKey(it)))
    .sort((a, b) => Storage.weakness(itemKey(b)) - Storage.weakness(itemKey(a))).slice(0, 3);
  el.innerHTML = `
    <div class="md-head"><b>${escapeHtml(leaf.full)}</b><span class="md-lv lv${s.level}">${label}</span></div>
    <div class="md-nums">
      <div><b>${s.done}<small>/${s.n}</small></b><small>覚えた</small></div>
      <div><b>${s.seen}</b><small>解いた</small></div>
      <div><b>${s.rate === null ? "—" : s.rate + "%"}</b><small>正答率</small></div>
    </div>
    ${weak.length ? `<div class="points-label">ここの苦手</div>${weak.map((it) =>
      `<div class="md-weak">${escapeHtml(it.type === "opinion" ? it.question : it.en)}<small>${escapeHtml(it.ja || "")}</small></div>`).join("")}` : ""}
    <button id="mapPractice" class="main-btn wide" data-leaf="${escapeHtml(leaf.id)}">▶ ここを練習する</button>`;
}

// 葉の問題で練習を始める（覚えていない・苦手な問題から）
function practiceLeaf(id) {
  const leaf = mapModel(state.grade).branches.flatMap((b) => b.leaves).find((l) => l.id === id);
  if (!leaf) return;
  if (leaf.kind === "write") return start(leaf.items.every((q) => Stage.cleared(q)) ? "write" : "writeStep");
  if (leaf.kind === "opinion") return start(leaf.items.every((q) => Stage.cleared(q)) ? "opinion" : "opinionStep");
  const rest = leaf.items.filter((it) => !Storage.isMastered(itemKey(it)));
  const list = shuffle(rest.length ? rest : leaf.items)
    .sort((a, b) => Storage.weakness(itemKey(b)) - Storage.weakness(itemKey(a)))
    .slice(0, Number($("#count").value));
  const seen = (it) => Storage.get(itemKey(it)).ok + Storage.get(itemKey(it)).ng > 0;
  startMixed(list.map((item) => ({ item, mode: dailyMode(item, seen(item) ? "復習" : "新しい") })), {
    label: `🗺️ ${leaf.name}`,
    again: () => practiceLeaf(id),
  });
}

function bindMap() {
  $("#openMap").onclick = renderMap;
  mapResize.observe($("#mapTree"));
  $("#mapGrades").addEventListener("click", (e) => {
    const b = e.target.closest("[data-grade]");
    if (b) { state.grade = b.dataset.grade; state.point = null; mapState.leaf = null; saveSettings(); renderMap(); }
  });
  $("#mapTree").addEventListener("click", (e) => {
    const b = e.target.closest(".mm-leaf");
    if (!b) return;
    mapState.leaf = b.dataset.leaf;
    $$(".mm-leaf").forEach((x) => x.classList.toggle("sel", x === b));
    renderMapDetail(mapModel(state.grade).branches.flatMap((x) => x.leaves).find((l) => l.id === b.dataset.leaf));
  });
  $("#mapDetail").addEventListener("click", (e) => {
    const b = e.target.closest("#mapPractice");
    if (b) practiceLeaf(b.dataset.leaf);
  });
}

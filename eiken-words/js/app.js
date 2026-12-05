// 画面全体の流れ：ホーム → 出題 → 結果

const state = {
  grade: "5級",
  tab: "word",        // word / grammar / writing
  point: null,        // 文法を1つに絞るとき
  mode: null,
  queue: [], index: 0, score: 0, misses: [],
  total: 0,           // 最初の問題数（「最後にもう一回」で増えた分は数えない）
  tried: false,       // 今の問題にもう答えたか（記録は1回目だけ）
  missed: false,      // 今の問題で1回でもまちがえたか
};

// モードごとの「出題する問題」と「表示する関数」
const MODES = {
  card:   { tab: "word",    render: () => renderCard() },
  spell:  { tab: "word",    render: () => renderSpell() },
  quiz:   { tab: "word",    render: () => renderQuiz() },
  quizJa: { tab: "word",    render: () => renderQuiz() },
  order:  { tab: "grammar", render: () => renderOrder() },
  fill:   { tab: "grammar", render: () => renderFill() },
  write:  { tab: "writing", render: () => renderWrite() },
};

// タブ・級ごとの問題一覧
function itemsFor(tab, grade, mode) {
  if (tab === "word") return WORD_LIST[grade] || [];
  if (tab === "grammar") return GRAMMAR.filter((q) => q.grade === grade && (!mode || q.type === mode));
  return WRITING.filter((q) => q.grade === grade);
}

// ---------- ホーム ----------
function renderHome() {
  document.documentElement.style.setProperty("--accent", GRADE_COLORS[state.grade]);
  renderGrades();
  renderTabs();
  renderPoints();
  show("home");
}

function renderGrades() {
  const grades = [...GRADES, ...(WORD_LIST[MY_GRADE] ? [MY_GRADE] : [])];
  $("#grades").innerHTML = grades.map((g) => {
    const list = state.tab === "word" || g === MY_GRADE ? itemsFor("word", g) : itemsFor(state.tab, g);
    const done = list.filter((it) => Storage.isMastered(itemKey(it))).length;
    const pct = list.length ? Math.round((done / list.length) * 100) : 0;
    return `<button class="grade ${g === state.grade ? "active" : ""}" data-grade="${g}" style="--c:${GRADE_COLORS[g]}">
      <span class="g-name">${g}</span>
      <span class="g-bar"><i style="width:${pct}%"></i></span>
      <span class="g-num">${done}/${list.length}</span>
    </button>`;
  }).join("");
}

function renderTabs() {
  // マイ単語は単語タブだけ
  if (state.grade === MY_GRADE && state.tab !== "word") state.tab = "word";
  $$(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === state.tab));
  $$(".panel").forEach((p) => (p.hidden = p.dataset.panel !== state.tab));
  $("#customCount").textContent = CustomWords.count() ? `（追加済み ${CustomWords.count()}語）` : "";
}

// 文法・ライティングの「使う文法」チップ（タップで絞り込み）
function renderPoints() {
  for (const [tab, el] of [["grammar", "#grammarPoints"], ["writing", "#writingPoints"]]) {
    const points = [...new Set(itemsFor(tab, state.grade).map((q) => q.point))];
    $(el).innerHTML = points.length
      ? `<div class="points-label">この級の文法（タップで絞り込み）</div>` + points.map((p) =>
        `<button class="point ${state.point === p ? "active" : ""}" data-point="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join("")
      : `<p class="desc">この級の問題はまだありません</p>`;
  }
}

// ---------- 出題 ----------
function start(mode) {
  state.mode = mode;
  const tab = MODES[mode].tab;
  let list = itemsFor(tab, state.grade, tab === "grammar" ? mode : null);
  if (tab !== "word" && state.point) list = list.filter((q) => q.point === state.point);
  if ($("#onlyWeak").checked) list = list.filter((it) => !Storage.isMastered(itemKey(it)));
  if (list.length === 0) {
    alert(state.point ? "この文法の問題はもうありません（または全部覚えました）🎉" : "この級はすべて覚えました！🎉");
    return;
  }
  list = shuffle(list);
  if ($("#weakFirst").checked) list.sort((a, b) => Storage.weakness(itemKey(b)) - Storage.weakness(itemKey(a)));
  beginQueue(list.slice(0, Number($("#count").value)));
}

function beginQueue(queue) {
  Object.assign(state, { queue, total: queue.length, index: 0, score: 0, misses: [], tried: false, missed: false });
  MODES[state.mode].render();
}

const current = () => state.queue[state.index];

function setProgress(viewId) {
  const view = $("#" + viewId);
  $(".q-num", view).textContent = `${state.index + 1} / ${state.queue.length}`;
  $(".q-grade", view).textContent = isReview() ? "🔁 もう一回" : current().grade;
  $(".q-bar i", view).style.width = `${(state.index / state.queue.length) * 100}%`;
}

// 「最後にもう一回」で後ろに足された問題か
const isReview = () => state.index >= state.total;

// まちがえたときの動き：now = その場でやり直す / later = 最後にもう一回 / off = やり直さない
const retryMode = () => $("#retryMode").value;

// 答えを判定して記録する（記録・点数は1回目の答えだけ）
// 戻り値 true = この問題は終わり（次へ進める） / false = その場でやり直す
function judge(item, correct) {
  if (!state.tried) {
    state.tried = true;
    Storage.record(itemKey(item), correct);
    if (!isReview()) correct ? state.score++ : state.misses.push(item);
    if (!correct && retryMode() === "later") state.queue.push(item);
  }
  if (!correct) state.missed = true;
  return correct || retryMode() !== "now";
}

function next() {
  state.index++;
  state.tried = false;
  state.missed = false;
  if (state.index < state.queue.length) MODES[state.mode].render();
  else renderResult();
}

// ---------- 結果 ----------
function renderResult() {
  const total = state.total;
  const pct = Math.round((state.score / total) * 100);
  $("#resultScore").textContent = `${state.score} / ${total}`;
  $("#resultMsg").textContent = pct === 100 ? "パーフェクト！🎉" : pct >= 80 ? "すごい！あと少し 💪" : pct >= 50 ? "いい調子！くり返そう 📚" : "まちがえた所を復習しよう 🔁";
  $("#resultMisses").innerHTML = state.misses.length
    ? `<div class="points-label">まちがえた問題</div>` + state.misses.map((m) =>
      `<div class="miss"><button class="speak-mini" data-say="${escapeHtml(m.en)}">🔊</button>
        <div><b>${escapeHtml(m.en)}</b><small>${escapeHtml(m.ja)}</small></div></div>`).join("")
    : "";
  $("#retryMisses").hidden = state.misses.length === 0;
  show("result");
}

// まちがえた問題だけもう一度
function retryMisses() {
  beginQueue(shuffle(state.misses));
}

// ---------- 単語の追加 ----------
function openImport() {
  $("#importGrade").innerHTML = [MY_GRADE, ...GRADES].map((g) =>
    `<option ${g === state.grade ? "selected" : ""}>${g}</option>`).join("");
  $("#importText").value = "";
  $("#importMsg").textContent = "";
  show("importView");
}

function doImport() {
  const n = CustomWords.add($("#importText").value, $("#importGrade").value);
  $("#importMsg").textContent = n ? `✅ ${n}語を追加しました` : "追加できる単語がありませんでした（形式や重複を確認してね）";
  if (n) $("#importText").value = "";
}

function readImportFile(file) {
  const reader = new FileReader();
  reader.onload = () => { $("#importText").value = reader.result; };
  reader.readAsText(file);
}

// ---------- イベント ----------
function bindEvents() {
  // ホーム
  $("#grades").addEventListener("click", (e) => {
    const b = e.target.closest(".grade");
    if (b) { state.grade = b.dataset.grade; state.point = null; renderHome(); }
  });
  $$(".tab").forEach((t) => t.addEventListener("click", () => {
    state.tab = t.dataset.tab; state.point = null; renderHome();
  }));
  $$(".mode").forEach((b) => b.addEventListener("click", () => start(b.dataset.mode)));
  $$(".points").forEach((el) => el.addEventListener("click", (e) => {
    const b = e.target.closest(".point");
    if (b) { state.point = state.point === b.dataset.point ? null : b.dataset.point; renderPoints(); }
  }));
  $("#reset").onclick = () => { if (confirm("学習記録をリセットしますか？")) { Storage.reset(); renderHome(); } };

  // 単語
  $("#card").onclick = () => $("#card").classList.toggle("flipped");
  $("#speakBtn").onclick = () => speak(current().en);
  $("#knowBtn").onclick = () => answerCard(true);
  $("#dontKnowBtn").onclick = () => answerCard(false);
  $("#choices").addEventListener("click", (e) => { const b = e.target.closest(".choice"); if (b) answerQuiz(b); });
  $("#spellForm").onsubmit = answerSpell;
  $("#spellHintBtn").onclick = () => { state.hintLevel++; updateSpellHint(); };

  // 文法
  $("#orderPool").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (b) pickOrder(+b.dataset.k); });
  $("#orderSlots").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (b) unpickOrder(+b.dataset.k); });
  $("#orderReset").onclick = () => { if (!state.order.done) { state.order.picked = []; drawOrder(); } };
  $("#orderCheck").onclick = checkOrder;
  $("#fillChoices").addEventListener("click", (e) => { const b = e.target.closest(".choice"); if (b) answerFill(b); });

  // ライティング
  $("#writeHintBtn").onclick = showWriteHint;
  $("#writeCheck").onclick = checkWrite;
  $("#writeSelfOk").onclick = () => selfJudgeWrite(true);
  $("#writeSelfNg").onclick = () => selfJudgeWrite(false);
  $("#writeRetry").onclick = retryWrite;

  // 共通
  $$(".next-btn").forEach((b) => (b.onclick = next));
  $$(".home").forEach((b) => (b.onclick = renderHome));
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".speak-mini");
    if (b) { e.stopPropagation(); speak(b.dataset.say); }
  });
  $("#again").onclick = () => start(state.mode);
  $("#retryMisses").onclick = retryMisses;

  // 単語の追加
  $("#openImport").onclick = openImport;
  $("#importBtn").onclick = doImport;
  $("#importFile").onchange = (e) => e.target.files[0] && readImportFile(e.target.files[0]);
  $("#importClear").onclick = () => {
    if (confirm("追加した単語をすべて削除しますか？")) { CustomWords.clear(); location.reload(); }
  };
}

CustomWords.apply();
bindEvents();
renderHome();

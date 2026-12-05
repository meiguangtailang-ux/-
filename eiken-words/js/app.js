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
  timer: null,        // 答えたあと自動で次へ進むタイマー
};

// モードごとの「タブ」「問題の一覧」「表示する関数」
const MODES = {
  card:    { tab: "word",    items: (g) => WORD_LIST[g] || [],                    render: () => renderCard() },
  spell:   { tab: "word",    items: (g) => WORD_LIST[g] || [],                    render: () => renderSpell() },
  quiz:    { tab: "word",    items: (g) => WORD_LIST[g] || [],                    render: () => renderQuiz() },
  quizJa:  { tab: "word",    items: (g) => WORD_LIST[g] || [],                    render: () => renderQuiz() },
  order:   { tab: "grammar", items: (g) => GRAMMAR.filter((q) => q.grade === g && q.type === "order"), render: () => renderOrder() },
  fill:    { tab: "grammar", items: (g) => GRAMMAR.filter((q) => q.grade === g && q.type === "fill"),  render: () => renderFill() },
  write:   { tab: "writing", items: (g) => WRITING.filter((q) => q.grade === g), render: () => renderWrite() },
  opinion: { tab: "writing", items: (g) => OPINION.filter((q) => q.grade === g), render: () => renderOpinion() },
};

// タブ・級ごとの問題すべて（進み具合の表示用）
function itemsFor(tab, grade) {
  return [...new Set(Object.values(MODES).filter((m) => m.tab === tab).flatMap((m) => m.items(grade)))];
}

// ---------- 設定（次に開いたときも同じにする） ----------
const SETTINGS_KEY = "eiken-settings";
const SETTING_IDS = ["onlyWeak", "weakFirst", "retryMode", "count"];

function loadSettings() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch {}
  for (const id of SETTING_IDS) {
    if (!(id in s)) continue;
    const el = $("#" + id);
    el.type === "checkbox" ? (el.checked = s[id]) : (el.value = s[id]);
  }
  if (s.grade && (GRADES.includes(s.grade) || WORD_LIST[s.grade])) state.grade = s.grade;
  if (s.tab) state.tab = s.tab;
}

function saveSettings() {
  const s = { grade: state.grade, tab: state.tab };
  for (const id of SETTING_IDS) {
    const el = $("#" + id);
    s[id] = el.type === "checkbox" ? el.checked : el.value;
  }
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch {}
}

// ---------- ホーム ----------
function renderHome() {
  clearTimeout(state.timer);  // 「もどる」で出題中のタイマーを止める
  document.documentElement.style.setProperty("--accent", GRADE_COLORS[state.grade]);
  renderDashboard();
  renderGrades();
  renderTabs();
  renderPoints();
  saveSettings();
  show("home");
}

// 今日の学習・連続日数・1週間のグラフ
function renderDashboard() {
  const today = Stats.today();
  const streak = Stats.streak();
  const week = Stats.week();
  const max = Math.max(5, ...week.map((d) => d.n));
  $("#streak").textContent = `🔥 ${streak}日`;
  $("#streak").classList.toggle("on", streak > 0);
  $("#todayCount").textContent = today.n;
  $("#todayRate").textContent = today.n ? `${Math.round((today.ok / today.n) * 100)}%` : "—";
  $("#streakDays").textContent = streak;
  $("#weekChart").innerHTML = week.map((d, i) =>
    `<div class="wk ${i === 6 ? "today" : ""}"><i style="height:${Math.max(4, (d.n / max) * 100)}%" title="${d.n}問"></i><span>${d.label}</span></div>`
  ).join("");
}

function renderGrades() {
  const grades = [...GRADES, ...(WORD_LIST[MY_GRADE] ? [MY_GRADE] : [])];
  $("#grades").innerHTML = grades.map((g) => {
    const list = itemsFor(g === MY_GRADE ? "word" : state.tab, g);
    const done = list.filter((it) => Storage.isMastered(itemKey(it))).length;
    const pct = list.length ? Math.round((done / list.length) * 100) : 0;
    return `<button class="grade ${g === state.grade ? "active" : ""}" data-grade="${g}" style="--c:${GRADE_COLORS[g]}">
      <span class="g-name">${g}</span>
      <span class="g-ring" style="--p:${pct}"><span>${pct}%</span></span>
      <span class="g-num">${done}<small>/${list.length}</small></span>
    </button>`;
  }).join("");
}

function renderTabs() {
  // マイ単語は単語タブだけ
  if (state.grade === MY_GRADE && state.tab !== "word") state.tab = "word";
  $$(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === state.tab));
  $$(".panel").forEach((p) => (p.hidden = p.dataset.panel !== state.tab));
  $("#customCount").textContent = CustomWords.count() ? `（追加済み ${CustomWords.count()}語）` : "";
  // 問題数の表示と、問題がないモードは押せなくする
  $$(".mode").forEach((b) => {
    const n = MODES[b.dataset.mode].items(state.grade).length;
    b.disabled = n === 0;
    $(".m-count", b).textContent = n ? `${n}${MODES[b.dataset.mode].tab === "word" ? "語" : "問"}` : "3級から";
  });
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
  let list = MODES[mode].items(state.grade);
  if (MODES[mode].tab !== "word" && state.point) list = list.filter((q) => q.point === state.point);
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
    Stats.add(correct);
    if (!isReview()) correct ? state.score++ : state.misses.push(item);
    if (!correct && retryMode() === "later") state.queue.push(item);
  }
  if (!correct) state.missed = true;
  return correct || retryMode() !== "now";
}

// 少し待ってから次の問題へ（ホームに戻ったら取り消される）
function nextLater(ms) {
  clearTimeout(state.timer);
  state.timer = setTimeout(next, ms);
}

function next() {
  clearTimeout(state.timer);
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
  $("#resultRing").style.setProperty("--p", pct);
  $("#resultScore").textContent = `${state.score} / ${total}`;
  $("#resultPct").textContent = `${pct}%`;
  $("#resultMsg").textContent = pct === 100 ? "パーフェクト！🎉" : pct >= 80 ? "すごい！あと少し 💪" : pct >= 50 ? "いい調子！くり返そう 📚" : "まちがえた所を復習しよう 🔁";
  $("#resultMisses").innerHTML = state.misses.length
    ? `<div class="points-label">まちがえた問題</div>` + state.misses.map((m) =>
      `<div class="miss"><button class="speak-mini" data-say="${escapeHtml(m.en)}">🔊</button>
        <div><b>${escapeHtml(m.type === "opinion" ? m.question : m.en)}</b><small>${escapeHtml(m.ja)}</small></div></div>`).join("")
    : "";
  $("#retryMisses").hidden = state.misses.length === 0;
  if (pct === 100) celebrate();
  show("result");
}

// 満点のときの紙ふぶき
function celebrate() {
  const box = $("#confetti");
  box.innerHTML = [...Array(40)].map(() => {
    const c = Object.values(GRADE_COLORS)[Math.floor(Math.random() * 6)];
    return `<i style="left:${Math.random() * 100}%;background:${c};animation-delay:${Math.random() * .6}s;transform:rotate(${Math.random() * 360}deg)"></i>`;
  }).join("");
  setTimeout(() => (box.innerHTML = ""), 3000);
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

// ---------- アプリとして使う（PWA） ----------
let installPrompt = null;

function setupPwa() {
  // service worker は http(s) で開いたときだけ（ファイルを直接開いたときは使えない）
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installPrompt = e;
    $("#installBtn").hidden = false;
  });
  $("#installBtn").onclick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    $("#installBtn").hidden = true;
  };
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
  SETTING_IDS.forEach((id) => $("#" + id).addEventListener("change", saveSettings));
  $("#reset").onclick = () => {
    if (confirm("学習記録（覚えた単語・連続日数）をリセットしますか？")) { Storage.reset(); Stats.reset(); renderHome(); }
  };

  // 単語
  $("#card").onclick = (e) => { if (!e.target.closest(".speak-mini")) $("#card").classList.toggle("flipped"); };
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

  // ライティング（和文英訳）
  $("#writeHintBtn").onclick = showWriteHint;
  $("#writeCheck").onclick = checkWrite;
  $("#writeSelfOk").onclick = () => selfJudgeWrite(true);
  $("#writeSelfNg").onclick = () => selfJudgeWrite(false);
  $("#writeRetry").onclick = retryWrite;

  // ライティング（意見を書く）
  $("#opInput").addEventListener("input", updateOpinionCount);
  $("#opJaBtn").onclick = () => ($("#opJa").hidden = !$("#opJa").hidden);
  $("#opCheck").onclick = checkOpinion;
  $("#opSelfOk").onclick = () => selfJudgeOpinion(true);
  $("#opSelfNg").onclick = () => selfJudgeOpinion(false);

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
loadSettings();
bindEvents();
setupPwa();
renderHome();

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
  wrongs: 0,          // 今の問題で何回まちがえたか（2回で自動ヒント）
  finished: false,    // 今の問題が終わったか
  hintStep: 0,        // 今の問題で何段階目までヒントを出したか
  hinted: false,      // 今の問題でヒントを使ったか（正解しても「覚えた」に数えない）
  hintCount: 0,       // このセットでヒントを使った問題の数
  timer: null,        // 答えたあと自動で次へ進むタイマー
  mixed: null,        // いろいろなモードをまぜて出すとき（今日の50問・学習マップ）{ label, modeOf, onNext, again }
};

// モードごとの「名前」「タブ」「画面」「問題の一覧」「表示する関数」「ヒント（💡を押すたびに出す順）」
// practice: true のモードは練習用（正解しても「覚えた」に数えない）
// practiceMode：試験モードから見た練習モード（練習クリアの問題を先に出し、まちがえたら練習にもどす）
const MODES = {
  card:    { name: "単語カード", tab: "word", view: "cardView", items: (g) => WORD_LIST[g] || [], render: () => renderCard() },
  spell:   { name: "つづり", tab: "word", view: "spellView", items: (g) => WORD_LIST[g] || [], render: () => renderSpell(), hints: (w) => spellHints(w) },
  quiz:    { name: "4択 英→日", tab: "word", view: "quizView", items: (g) => WORD_LIST[g] || [], render: () => renderQuiz(), hints: (w) => quizHints(w) },
  quizJa:  { name: "4択 日→英", tab: "word", view: "quizView", items: (g) => WORD_LIST[g] || [], render: () => renderQuiz(), hints: (w) => quizHints(w) },
  order:   { name: "並べ替え", tab: "grammar", view: "orderView", items: (g) => GRAMMAR.filter((q) => q.grade === g && q.type === "order"), render: () => renderOrder(), hints: (q) => orderHints(q) },
  fill:    { name: "穴埋め", tab: "grammar", view: "fillView", items: (g) => GRAMMAR.filter((q) => q.grade === g && q.type === "fill"), render: () => renderFill(), hints: (q) => fillHints(q) },
  writeStep: { name: "和文英訳（練習）", tab: "writing", view: "writeStepView", practice: true, items: (g) => WRITING.filter((q) => q.grade === g && WRITING_STEPS[q.en]), render: () => renderWriteStep() },
  write:   { name: "和文英訳（試験）", practiceMode: "writeStep", tab: "writing", view: "writeView", items: (g) => WRITING.filter((q) => q.grade === g), render: () => renderWrite(), hints: (q) => writeHints(q) },
  opinionStep: { name: "意見を書く（練習）", tab: "writing", view: "opStepView", practice: true, items: (g) => OPINION.filter((q) => q.grade === g && OPINION_ROLES[q.question]), render: () => renderOpinionStep() },
  opinion: { name: "意見を書く（試験）", practiceMode: "opinionStep", tab: "writing", view: "opinionView", items: (g) => OPINION.filter((q) => q.grade === g), render: () => renderOpinion() },
};

// タブ・級ごとの問題すべて（進み具合の表示用）
function itemsFor(tab, grade) {
  return [...new Set(Object.values(MODES).filter((m) => m.tab === tab).flatMap((m) => m.items(grade)))];
}

// ---------- 設定（次に開いたときも同じにする） ----------
const SETTINGS_KEY = "eiken-settings";
const SETTING_IDS = ["onlyWeak", "weakFirst", "retryMode", "count", "dailyGoal", "stepSize", "dailyMix"];
const dailyGoal = () => Number($("#dailyGoal").value);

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
  renderDaily();
  renderGrades();
  renderTabs();
  renderPoints();
  saveSettings();
  show("home");
}

// 今日の目標・連続日数・1週間のグラフ（目標を達成した日は ⭐）
function renderDashboard() {
  const today = Stats.today();
  const goal = dailyGoal();
  const streak = Stats.streak();
  const week = Stats.week();
  const max = Math.max(goal, ...week.map((d) => d.n));
  $("#streak").textContent = `🔥 ${streak}日`;
  $("#streak").classList.toggle("on", streak > 0);
  $("#todayCount").textContent = today.n;
  $("#todayRate").textContent = today.n ? `${Math.round((today.ok / today.n) * 100)}%` : "—";
  $("#streakDays").textContent = streak;
  const done = Stats.achieved(today) && today.n > 0;
  $("#goalText").textContent = done ? `🎉 今日の目標 達成！（${today.n}問）` : `今日の目標まで あと ${goal - today.n}問`;
  $("#goalBar").style.width = `${Math.min(100, (today.n / goal) * 100)}%`;
  $("#goalBox").classList.toggle("done", done);
  $("#weekChart").innerHTML = week.map((d, i) =>
    `<div class="wk ${i === 6 ? "today" : ""} ${d.done && d.n ? "done" : ""}"><i style="height:${Math.max(4, (d.n / max) * 100)}%" title="${d.n}問"></i><span>${d.done && d.n ? "⭐" : d.label}</span></div>`
  ).join("");
}

// 目標を達成した瞬間のお祝い
function goalReached() {
  celebrate();
  toast(`🎉 今日の目標 ${dailyGoal()}問 達成！ 🔥${Stats.streak()}日`);
}

function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.hidden = false;
  setTimeout(() => (t.hidden = true), 2600);
}

// ---------- 今日の50問 ----------
const dailyMix = () => $("#dailyMix").value;

function renderDaily() {
  const set = Daily.get(state.grade, dailyMix());
  const total = set.list.length;
  const count = {};
  for (const [, , part] of set.list) count[part] = (count[part] || 0) + 1;
  $("#dailyGrade").textContent = `${state.grade}・${DAILY_MIXES[set.mix]?.label || ""}`;
  $("#dailyParts").innerHTML = DAILY_PARTS.filter((p) => count[p]).map((p) =>
    `<span class="dp dp-${DAILY_PARTS.indexOf(p)}">${p} ${count[p]}</span>`).join("");
  $("#dailyBar").style.width = `${total ? (set.pos / total) * 100 : 0}%`;
  const done = total && set.pos >= total;
  $("#dailyText").textContent = !total ? "この級の問題はまだありません" : done ? `🎉 ${total}問クリア！` : `${set.pos} / ${total}問`;
  $("#dailyBox").classList.toggle("done", !!done);
  $("#dailyStart").disabled = !total;
  $("#dailyStart").textContent = done ? "もう一度" : set.pos ? "続きから" : "始める";
  // Claude が追加した新しい問題（この級の、いちばん新しい日の分）
  const added = NEW_QUESTIONS.filter((q) => q.grade === state.grade);
  const last = added.map((q) => q.added).sort().at(-1);
  $("#dailyNew").textContent = last ? `✨ 新しい問題 +${added.filter((q) => q.added === last).length}（${Number(last.slice(5, 7))}/${Number(last.slice(8))} 追加・全部で${added.length}問）` : "";
}

function startDaily() {
  const grade = state.grade, mix = dailyMix();
  const all = Daily.entries(grade, mix);
  const set = Daily.get(grade, mix);
  const from = set.pos >= set.list.length ? 0 : set.pos; // 終わっていたら最初から（記録は進めない）
  const entries = all.slice(from);
  if (!entries.length) return;
  startMixed(entries, {
    label: "📅 今日の50問",
    offset: from,
    onNext: (i) => {
      if (from === 0 && set.pos >= set.list.length) return; // 2周目
      if (Daily.setPos(grade, from + i)) { celebrate(); toast(`📅 今日の${set.list.length}問 クリア！`); }
    },
    again: startDaily,
  });
}

// いろいろなモードをまぜて出す（entries: [{ item, mode }]）
function startMixed(entries, { label, offset = 0, onNext = null, again = null } = {}) {
  const modeOf = new Map(entries.map((e) => [e.item, e.mode]));
  beginQueue(entries.map((e) => e.item), { label, offset, modeOf, onNext, again });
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
    const m = MODES[b.dataset.mode];
    const items = m.items(state.grade);
    const n = items.length;
    b.disabled = n === 0;
    $(".m-count", b).textContent = !n ? "3級から" : stageLabel(m, items) || `${n}${m.tab === "word" ? "語" : "問"}`;
  });
}

// 練習・試験モードの問題数（練習：のこり / 試験：練習クリア）
function stageLabel(m, items) {
  const c = Stage.count(items);
  if (m.practice) return c ? `のこり ${items.length - c} / ${items.length}問` : "";
  if (m.practiceMode) return c ? `${items.length}問・練習クリア ${c}` : "";
  return "";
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
  // 練習モード：練習クリアの問題は出さない（全部クリアなら全部から）
  if (MODES[mode].practice) {
    const rest = list.filter((q) => !Stage.cleared(q));
    if (!rest.length) alert("練習はぜんぶクリア！🎉 試験モードで書いてみよう（もう一度、全部から練習します）");
    else list = rest;
  }
  list = shuffle(list);
  if ($("#weakFirst").checked) list.sort((a, b) => Storage.weakness(itemKey(b)) - Storage.weakness(itemKey(a)));
  // 試験モード：練習クリアの問題を先に出す
  if (MODES[mode].practiceMode) list.sort((a, b) => Stage.cleared(b) - Stage.cleared(a));
  beginQueue(list.slice(0, Number($("#count").value)));
}

function beginQueue(queue, mixed = null) {
  Object.assign(state, { queue, total: queue.length, index: 0, score: 0, misses: [], hintCount: 0, mixed });
  resetQuestion();
  renderCurrent();
}

// 今の問題を表示する（まぜて出すときは、問題ごとにモードを切りかえる）
function renderCurrent() {
  if (state.mixed) state.mode = state.mixed.modeOf.get(current()) || state.mode;
  MODES[state.mode].render();
  updateHintBtn();
}

// 1問ごとに戻す状態
function resetQuestion() {
  Object.assign(state, { tried: false, missed: false, wrongs: 0, finished: false, hintStep: 0, hinted: false });
}

const current = () => state.queue[state.index];

function setProgress(viewId) {
  const view = $("#" + viewId);
  const off = state.mixed?.offset || 0; // 今日の50問を続きから解くとき、解き終えた数
  $(".q-num", view).textContent = `${off + state.index + 1} / ${off + state.queue.length}`;
  $(".q-grade", view).textContent = isReview() ? "🔁 もう一回" : state.mixed?.label || current().grade;
  $(".q-bar i", view).style.width = `${((off + state.index) / (off + state.queue.length)) * 100}%`;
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
    const hinted = state.hinted || !!MODES[state.mode].practice;
    Storage.record(itemKey(item), correct, hinted);
    if (Stats.add(correct, { mode: state.mode, grade: item.grade, hinted, goal: dailyGoal() })) goalReached();
    if (!isReview()) correct ? state.score++ : state.misses.push(item);
    if (!correct && retryMode() === "later") state.queue.push(item);
    // 試験でまちがえたら練習にもどす
    if (!correct && MODES[state.mode].practiceMode) Stage.unclear(item);
  }
  const done = correct || retryMode() !== "now";
  if (!correct) {
    state.missed = true;
    state.wrongs++;
    // 2回まちがえたら、ボタンを押さなくても次のヒントを出す（画面の更新が終わってから）
    if (!done && state.wrongs >= 2) setTimeout(() => useHint(true), 0);
  }
  state.finished = done;
  updateHintBtn();
  return done;
}

// ---------- ヒント（全モード共通） ----------
// 各モードの hints(問題) が「💡を押すたびに出すヒント」の関数を順番に返す
function hintSteps() {
  const f = MODES[state.mode].hints;
  return f ? f(current()) : [];
}

// 💡ボタン：残りの数を表示。ヒントが残っていない・問題が終わったら隠す
function updateHintBtn() {
  const btn = $(`#${MODES[state.mode].view} .hint-btn`);
  if (!btn) return;
  const left = hintSteps().length - state.hintStep;
  btn.hidden = state.finished || left <= 0;
  $(".n", btn).textContent = left;
}

function useHint(auto = false) {
  if (state.finished) return;
  const steps = hintSteps();
  if (state.hintStep >= steps.length) return;
  steps[state.hintStep++]();
  markHinted();
  updateHintBtn();
  if (auto) {
    const msg = $(`#${MODES[state.mode].view} .feedback`);
    if (msg) msg.textContent += "　💡ヒントを出したよ";
  }
}

// ヒントを使ったことを記録（音声ヒントなど、段階のないヒントもここを通る）
function markHinted() {
  if (!state.hinted) state.hintCount++;
  state.hinted = true;
}

// ヒントの表示欄に1行足す（html はこちらで組み立てた安全なものだけ渡す）
function addHintLine(el, html) {
  el.insertAdjacentHTML("beforeend", `<div class="hint-line">${html}</div>`);
  el.hidden = false;
}

// 少し待ってから次の問題へ（ホームに戻ったら取り消される）
function nextLater(ms) {
  clearTimeout(state.timer);
  state.timer = setTimeout(next, ms);
}

function next() {
  clearTimeout(state.timer);
  state.index++;
  if (state.index <= state.total) state.mixed?.onNext?.(state.index);
  resetQuestion();
  if (state.index < state.queue.length) renderCurrent();
  else renderResult();
}

// ---------- 結果 ----------
function renderResult() {
  const total = state.total;
  const pct = Math.round((state.score / total) * 100);
  $("#resultRing").style.setProperty("--p", pct);
  $("#resultScore").textContent = `${state.score} / ${total}`;
  $("#resultPct").textContent = `${pct}%`;
  $("#resultHints").textContent = state.hintCount
    ? `💡 ヒントを使った問題：${state.hintCount}問（「覚えた」には数えず、また出てきます）`
    : "💡 ヒントなしでがんばった！";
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
  beginQueue(shuffle(state.misses), state.mixed && { ...state.mixed, offset: 0, onNext: null });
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
  $("#dailyGoal").addEventListener("change", renderDashboard);
  $("#dailyMix").addEventListener("change", renderDaily);
  $("#dailyStart").onclick = startDaily;
  $("#openStats").onclick = renderStats;
  bindMap();
  bindAnalysis();
  $("#statsWeakBtn").onclick = practiceWeakWords;
  $("#reset").onclick = () => {
    if (confirm("学習記録（覚えた単語・連続日数・まちがいの記録）をリセットしますか？")) {
      Storage.reset(); Stats.reset(); Mistakes.reset(); Stage.reset(); Daily.reset(); renderHome();
    }
  };

  // 単語
  $("#card").onclick = (e) => { if (!e.target.closest(".speak-mini")) $("#card").classList.toggle("flipped"); };
  $("#speakBtn").onclick = () => speak(current().en);
  $("#knowBtn").onclick = () => answerCard(true);
  $("#dontKnowBtn").onclick = () => answerCard(false);
  $("#choices").addEventListener("click", (e) => { const b = e.target.closest(".choice"); if (b) answerQuiz(b); });
  $("#spellForm").onsubmit = answerSpell;
  $("#spellSay").onclick = () => { markHinted(); speak(current().en); };
  $("#spellSlow").onclick = () => { markHinted(); speak(current().en, 0.5); };
  $("#spellTiles").addEventListener("click", (e) => { const b = e.target.closest(".tile"); if (b) pickSpellTile(b); });
  $("#spellInput").addEventListener("input", drawSpellTiles);

  // 文法
  $("#orderPool").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (b) pickOrder(+b.dataset.k); });
  $("#orderSlots").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (b) unpickOrder(+b.dataset.k); });
  $("#orderReset").onclick = () => { if (!state.order.done) { state.order.picked = []; drawOrder(); } };
  $("#orderCheck").onclick = checkOrder;
  $("#fillChoices").addEventListener("click", (e) => { const b = e.target.closest(".choice"); if (b) answerFill(b); });

  // ライティング（和文英訳）
  $("#writeCheck").onclick = checkWrite;
  $("#writeSelfOk").onclick = () => selfJudgeWrite(true);
  $("#writeSelfNg").onclick = () => selfJudgeWrite(false);
  $("#writeRetry").onclick = retryWrite;
  $("#wsForm").onsubmit = checkWriteStep;
  $("#wsHint").onclick = () => { if (!state.finished) { wsHelp(); $("#wsInput").focus(); } };
  $("#stepSize").addEventListener("change", changeStepSize);

  // ライティング（意見を書く）
  $("#opInput").addEventListener("input", updateOpinionCount);
  $("#opJaBtn").onclick = () => ($("#opJa").hidden = !$("#opJa").hidden);
  $("#opCheck").onclick = checkOpinion;
  $("#opSelfOk").onclick = () => selfJudgeOpinion(true);
  $("#opSelfNg").onclick = () => selfJudgeOpinion(false);
  $("#osForm").onsubmit = checkOpinionStep;
  $("#osHint").onclick = () => { if (!state.finished) { osHelp(); $("#osInput").focus(); } };
  $("#osJaBtn").onclick = () => ($("#osJa").hidden = !$("#osJa").hidden);
  // Enter で確かめる（Shift+Enter は改行）
  $("#osInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("#osForm").requestSubmit(); }
  });

  // 共通
  $$(".hint-btn").forEach((b) => (b.onclick = () => useHint()));
  $$(".next-btn").forEach((b) => (b.onclick = next));
  $$(".home").forEach((b) => (b.onclick = renderHome));
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".speak-mini");
    if (b) { e.stopPropagation(); speak(b.dataset.say); }
  });
  $("#again").onclick = () => (state.mixed?.again ? state.mixed.again() : start(state.mode));
  $("#retryMisses").onclick = retryMisses;

  // バックアップ
  $("#openBackup").onclick = () => { $("#backupMsg").textContent = ""; show("backupView"); };
  $("#backupSave").onclick = () => {
    Backup.download();
    $("#backupMsg").textContent = "✅ 書き出しました（ダウンロードしたファイルを保存してね）";
  };
  $("#backupFile").onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const r = Backup.merge(reader.result);
      e.target.value = "";
      if (!r) { $("#backupMsg").textContent = "❌ このアプリのバックアップファイルではないようです"; return; }
      $("#backupMsg").textContent = `✅ 読み込みました（問題の記録 ${r.items}件・学習日 ${r.days}日・自分の単語 ${r.words}語）。画面を更新します…`;
      setTimeout(() => location.reload(), 1800);
    };
    reader.readAsText(file);
  };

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

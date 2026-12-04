// 画面制御
const $ = (sel) => document.querySelector(sel);
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

const state = { grade: "5級", mode: "card", queue: [], index: 0, score: 0 };

// ---------- 発音 ----------
function speak(text) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

// ---------- ホーム ----------
function renderHome() {
  const grades = Object.keys(WORD_LIST);
  $("#grades").innerHTML = grades.map((g) => {
    const list = WORD_LIST[g];
    const done = list.filter((w) => Storage.isMastered(w.en)).length;
    const pct = Math.round((done / list.length) * 100);
    return `<button class="grade ${g === state.grade ? "active" : ""}" data-grade="${g}">
      <span class="g-name">${g}</span>
      <span class="g-bar"><i style="width:${pct}%"></i></span>
      <span class="g-num">${done}/${list.length}</span>
    </button>`;
  }).join("");
  document.querySelectorAll(".grade").forEach((b) =>
    b.addEventListener("click", () => { state.grade = b.dataset.grade; renderHome(); })
  );
  show("home");
}

function start(mode) {
  state.mode = mode;
  let list = WORD_LIST[state.grade];
  if ($("#onlyWeak").checked) list = list.filter((w) => !Storage.isMastered(w.en));
  if (list.length === 0) { alert("この級はすべて覚えました！🎉"); return; }
  state.queue = shuffle(list).slice(0, Number($("#count").value));
  state.index = 0;
  state.score = 0;
  ({ card: renderCard, quiz: renderQuiz, spell: renderSpell })[mode]();
}

// ---------- 単語カード ----------
function renderCard() {
  const w = state.queue[state.index];
  $("#card").classList.remove("flipped");
  $("#cardFront").textContent = w.en;
  $("#cardBack").textContent = w.ja;
  $("#cardProgress").textContent = `${state.index + 1} / ${state.queue.length}`;
  speak(w.en);
  show("cardView");
}

function answerCard(known) {
  Storage.record(state.queue[state.index].en, known);
  if (known) state.score++;
  next(renderCard);
}

// ---------- 4択クイズ ----------
function renderQuiz() {
  const w = state.queue[state.index];
  const pool = WORD_LIST[state.grade].filter((x) => x.en !== w.en);
  const choices = shuffle([w, ...shuffle(pool).slice(0, 3)]);
  $("#quizWord").textContent = w.en;
  $("#quizProgress").textContent = `${state.index + 1} / ${state.queue.length}`;
  $("#choices").innerHTML = choices
    .map((c) => `<button class="choice" data-en="${c.en}">${c.ja}</button>`).join("");
  document.querySelectorAll(".choice").forEach((b) =>
    b.addEventListener("click", () => answerQuiz(b, w))
  );
  speak(w.en);
  show("quizView");
}

function answerQuiz(btn, w) {
  const correct = btn.dataset.en === w.en;
  document.querySelectorAll(".choice").forEach((b) => {
    b.disabled = true;
    if (b.dataset.en === w.en) b.classList.add("correct");
  });
  if (!correct) btn.classList.add("wrong");
  Storage.record(w.en, correct);
  if (correct) state.score++;
  setTimeout(() => next(renderQuiz), correct ? 600 : 1400);
}

// ---------- つづり ----------
function renderSpell() {
  const w = state.queue[state.index];
  state.hintLevel = 1;
  $("#spellMeaning").textContent = w.ja;
  $("#spellProgress").textContent = `${state.index + 1} / ${state.queue.length}`;
  $("#spellFeedback").textContent = "";
  $("#spellFeedback").className = "feedback";
  $("#spellInput").value = "";
  $("#spellInput").disabled = false;
  updateSpellHint();
  show("spellView");
  $("#spellInput").focus();
}

// ヒント：最初の文字＋文字数（💡を押すと1文字ずつ増える）
function updateSpellHint() {
  const en = state.queue[state.index].en;
  const n = Math.min(state.hintLevel, en.length);
  $("#spellHint").textContent = en.slice(0, n) + " _".repeat(en.length - n) + `（${en.length}文字）`;
}

function answerSpell(e) {
  e.preventDefault();
  if ($("#spellInput").disabled) return;
  const w = state.queue[state.index];
  const correct = $("#spellInput").value.trim().toLowerCase() === w.en.toLowerCase();
  $("#spellInput").disabled = true;
  $("#spellFeedback").textContent = correct ? "⭕ 正解！" : `❌ 正解は ${w.en}`;
  $("#spellFeedback").classList.add(correct ? "good" : "bad");
  Storage.record(w.en, correct);
  if (correct) state.score++;
  speak(w.en);
  setTimeout(() => next(renderSpell), correct ? 900 : 2000);
}

// ---------- 共通 ----------
function next(render) {
  state.index++;
  if (state.index < state.queue.length) render();
  else {
    $("#resultScore").textContent = `${state.score} / ${state.queue.length}`;
    show("result");
  }
}

function show(id) {
  document.querySelectorAll(".view").forEach((v) => v.hidden = v.id !== id);
}

// ---------- イベント ----------
$("#startCard").onclick = () => start("card");
$("#startQuiz").onclick = () => start("quiz");
$("#startSpell").onclick = () => start("spell");
$("#spellForm").onsubmit = answerSpell;
$("#spellHintBtn").onclick = () => { state.hintLevel++; updateSpellHint(); };
$("#card").onclick = () => $("#card").classList.toggle("flipped");
$("#speakBtn").onclick = (e) => { e.stopPropagation(); speak(state.queue[state.index].en); };
$("#knowBtn").onclick = () => answerCard(true);
$("#dontKnowBtn").onclick = () => answerCard(false);
$("#again").onclick = () => start(state.mode);
document.querySelectorAll(".home").forEach((b) => b.onclick = renderHome);
$("#reset").onclick = () => { if (confirm("記録をリセットしますか？")) { Storage.reset(); renderHome(); } };

renderHome();

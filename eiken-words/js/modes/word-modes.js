// 単語モード：カード / 4択（英→日・日→英） / つづり

// 例文（あれば）。見出し語の部分を太字にする
function exampleHtml(word) {
  const ex = EXAMPLES[word.en.toLowerCase()];
  if (!ex) return "";
  const stem = word.en.replace(/e$|y$/i, "");  // like→lik(ed), study→stud(ied) なども拾う
  const re = new RegExp(`\\b(${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\w*)`, "i");
  return `<div class="example">
    <button class="speak-mini" data-say="${escapeHtml(ex[0])}">🔊</button>
    <div><div class="ex-en">${escapeHtml(ex[0]).replace(re, "<b>$1</b>")}</div>
    <div class="ex-ja2">${escapeHtml(ex[1])}</div></div></div>`;
}

// ---------- 単語カード ----------
function renderCard() {
  const w = current();
  $("#card").classList.remove("flipped");
  $("#cardFront").textContent = w.en;
  $("#cardBack").innerHTML = `<div class="back-ja">${escapeHtml(w.ja)}</div>${exampleHtml(w)}`;
  setProgress("cardView");
  speak(w.en);
  show("cardView");
}

// カードはその場でやり直せないので、「まだ」の単語は（やり直す設定なら）最後にもう一回出す
function answerCard(known) {
  const w = current();
  const firstTime = !state.tried;
  judge(w, known);
  if (!known && firstTime && retryMode() === "now") state.queue.push(w);
  next();
}

// ---------- 4択（quiz: 英→日 / quizJa: 日→英） ----------
function renderQuiz() {
  const w = current();
  const jaToEn = state.mode === "quizJa";
  const pool = WORD_LIST[w.grade].filter((x) => x.en !== w.en && x.ja !== w.ja);
  const choices = shuffle([w, ...shuffle(pool).slice(0, 3)]);
  $("#quizWord").textContent = jaToEn ? w.ja : w.en;
  $("#quizWord").classList.toggle("meaning", jaToEn);
  $("#choices").innerHTML = choices.map((c) =>
    `<button class="choice" data-en="${escapeHtml(c.en)}">${escapeHtml(jaToEn ? c.en : c.ja)}</button>`
  ).join("");
  $("#quizMsg").textContent = "";
  $("#quizExample").innerHTML = "";
  setProgress("quizView");
  if (!jaToEn) speak(w.en);
  show("quizView");
}

function answerQuiz(btn) {
  if (btn.disabled) return;
  const w = current();
  const correct = btn.dataset.en === w.en;
  const done = judge(w, correct);

  if (!done) {
    // その場でやり直し：まちがえた選択肢だけ消して、もう一度選ぶ
    btn.classList.add("wrong");
    btn.disabled = true;
    $("#quizMsg").textContent = "❌ もう一回選んでみよう";
    return;
  }
  $$("#choices .choice").forEach((b) => {
    b.disabled = true;
    if (b.dataset.en === w.en) b.classList.add("correct");
  });
  if (!correct) btn.classList.add("wrong");
  $("#quizMsg").textContent = correct && state.missed ? "⭕ やり直して正解！" : "";
  $("#quizMsg").className = `feedback ${correct ? "good" : "bad"}`;
  if (state.mode === "quizJa") speak(w.en);
  $("#quizExample").innerHTML = exampleHtml(w);
  nextLater((correct ? 900 : 1500) + ($("#quizExample").innerHTML ? 900 : 0));
}

// ---------- つづり ----------
function renderSpell() {
  const w = current();
  state.hintLevel = 1;
  $("#spellMeaning").textContent = w.ja;
  $("#spellFeedback").textContent = "";
  $("#spellFeedback").className = "feedback";
  $("#spellExample").innerHTML = "";
  $("#spellInput").value = "";
  $("#spellInput").disabled = false;
  updateSpellHint();
  setProgress("spellView");
  show("spellView");
  $("#spellInput").focus();
}

// ヒント：最初の文字＋文字数（💡やまちがいで1文字ずつ増える）
function updateSpellHint() {
  const en = current().en;
  const n = Math.min(state.hintLevel, en.length);
  $("#spellHint").textContent = en.slice(0, n) + " _".repeat(en.length - n) + `（${en.length}文字）`;
}

function answerSpell(e) {
  e.preventDefault();
  if ($("#spellInput").disabled || !$("#spellInput").value.trim()) return;
  const w = current();
  const correct = $("#spellInput").value.trim().toLowerCase() === w.en.toLowerCase();
  const done = judge(w, correct);

  if (!done) {
    // その場でやり直し：ヒントを1文字ふやして、もう一度書く
    state.hintLevel++;
    updateSpellHint();
    const all = state.hintLevel >= w.en.length;
    $("#spellFeedback").textContent = all ? "❌ ヒントを見て書いてみよう" : "❌ もう一回！ヒントを1文字ふやしたよ";
    $("#spellFeedback").className = "feedback bad";
    $("#spellInput").value = "";
    $("#spellInput").focus();
    speak(w.en);
    return;
  }
  $("#spellInput").disabled = true;
  $("#spellFeedback").textContent = correct ? (state.missed ? "⭕ やり直して正解！" : "⭕ 正解！") : `❌ 正解は ${w.en}`;
  $("#spellFeedback").className = `feedback ${correct ? "good" : "bad"}`;
  $("#spellExample").innerHTML = exampleHtml(w);
  speak(w.en);
  nextLater((correct ? 1000 : 2000) + ($("#spellExample").innerHTML ? 900 : 0));
}

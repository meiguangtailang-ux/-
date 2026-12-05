// 単語モード：カード / 4択（英→日・日→英） / つづり

// 例文の中の見出し語（like→liked, study→studied なども拾う）
function wordRegex(word) {
  const stem = word.en.replace(/e$|y$/i, "");
  return new RegExp(`\\b(${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\w*)`, "i");
}

// 例文（あれば）。見出し語の部分を太字にする
function exampleHtml(word) {
  const ex = EXAMPLES[word.en.toLowerCase()];
  if (!ex) return "";
  return `<div class="example">
    <button class="speak-mini" data-say="${escapeHtml(ex[0])}">🔊</button>
    <div><div class="ex-en">${escapeHtml(ex[0]).replace(wordRegex(word), "<b>$1</b>")}</div>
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
  $("#quizHint").innerHTML = "";
  $("#quizExample").innerHTML = "";
  setProgress("quizView");
  if (!jaToEn) speak(w.en);
  show("quizView");
}

// 💡の順番：50:50 → 最初の1文字（日→英だけ） → 例文（ある単語だけ）
function quizHints(w) {
  const steps = [() => fiftyFifty("#choices", (b) => b.dataset.en === w.en)];
  if (state.mode === "quizJa") {
    steps.push(() => addHintLine($("#quizHint"), `💡「<b>${escapeHtml(w.en[0])}</b>」で始まる英単語`));
  }
  const ex = EXAMPLES[w.en.toLowerCase()];
  if (ex) {
    steps.push(() => {
      const sentence = state.mode === "quizJa"
        ? escapeHtml(ex[0]).replace(wordRegex(w), "（　　）")
        : escapeHtml(ex[0]).replace(wordRegex(w), "<b>$1</b>");
      addHintLine($("#quizHint"), `💡 例文：${sentence}`);
    });
  }
  return steps;
}

// まちがいの選択肢を2つ消す（選べるものは最低2つ残す）。穴埋めでも使う
function fiftyFifty(sel, isAnswer) {
  const open = [...$$(`${sel} .choice`)].filter((b) => !b.disabled);
  const wrong = shuffle(open.filter((b) => !isAnswer(b)));
  wrong.slice(0, Math.min(2, open.length - 2)).forEach((b) => {
    b.disabled = true;
    b.classList.add("gone");
  });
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
// 最初は「1文字目＋文字数」。💡で 母音 → 文字タイル → 1文字ずつ と増える。
// まちがえたら、合っている文字は緑・ちがう文字は赤で見せる
function renderSpell() {
  const w = current();
  state.spell = { shown: 1, vowels: false, tiles: null };
  $("#spellMeaning").textContent = w.ja;
  $("#spellFeedback").textContent = "";
  $("#spellFeedback").className = "feedback";
  $("#spellDiff").innerHTML = "";
  $("#spellExample").innerHTML = "";
  $("#spellInput").value = "";
  $("#spellInput").disabled = false;
  updateSpellHint();
  drawSpellTiles();
  setProgress("spellView");
  show("spellView");
  $("#spellInput").focus();
}

function spellHints(w) {
  const steps = [
    () => { state.spell.vowels = true; updateSpellHint(); },
    () => { state.spell.tiles = shuffle([...w.en.toLowerCase()].filter((c) => /[a-z]/.test(c))); drawSpellTiles(); },
  ];
  // 最後の1文字は自分で書けるように残す
  for (let i = 2; i < w.en.length; i++) steps.push(() => { state.spell.shown++; updateSpellHint(); });
  return steps;
}

function updateSpellHint() {
  const { shown, vowels } = state.spell;
  const en = current().en;
  $("#spellHint").textContent = [...en].map((c, i) =>
    i < shown || !/[a-z]/i.test(c) || (vowels && /[aeiou]/i.test(c)) ? c : "_").join(" ") + `（${en.length}文字）`;
}

// 文字タイル：タップで入力欄に足す。使った分は薄くする
function drawSpellTiles() {
  const tiles = state.spell && state.spell.tiles;
  $("#spellTiles").hidden = !tiles;
  if (!tiles) return;
  const left = [...$("#spellInput").value.toLowerCase()];
  $("#spellTiles").innerHTML = tiles.map((c) => {
    const k = left.indexOf(c);
    if (k >= 0) left.splice(k, 1);
    return `<button type="button" class="tile ${k >= 0 ? "used" : ""}" data-c="${c}">${c}</button>`;
  }).join("");
}

function pickSpellTile(btn) {
  if ($("#spellInput").disabled || btn.classList.contains("used")) return;
  $("#spellInput").value += btn.dataset.c;
  drawSpellTiles();
  $("#spellInput").focus();
}

// 自分の答えを1文字ずつ色分け（足りない文字は _）
function spellDiffHtml(input, answer) {
  const tiles = [...input].map((c, i) =>
    `<span class="tile ${(answer[i] || "").toLowerCase() === c.toLowerCase() ? "ok" : "ng"}">${escapeHtml(c)}</span>`);
  for (let i = input.length; i < answer.length; i++) tiles.push(`<span class="tile miss">_</span>`);
  return tiles.join("");
}

function answerSpell(e) {
  e.preventDefault();
  if ($("#spellInput").disabled || !$("#spellInput").value.trim()) return;
  const w = current();
  const input = $("#spellInput").value.trim();
  const correct = input.toLowerCase() === w.en.toLowerCase();
  const done = judge(w, correct);
  $("#spellDiff").innerHTML = correct ? "" : spellDiffHtml(input, w.en);

  if (!done) {
    // その場でやり直し：まちがえた文字を見て、もう一度書く（2回目からは自動でヒント）
    $("#spellFeedback").textContent = "❌ 赤い文字がちがうよ。もう一回！";
    $("#spellFeedback").className = "feedback bad";
    $("#spellInput").value = "";
    drawSpellTiles();
    $("#spellInput").focus();
    return;
  }
  $("#spellInput").disabled = true;
  $("#spellTiles").hidden = true;
  $("#spellFeedback").textContent = correct ? (state.missed ? "⭕ やり直して正解！" : "⭕ 正解！") : `❌ 正解は ${w.en}`;
  $("#spellFeedback").className = `feedback ${correct ? "good" : "bad"}`;
  $("#spellExample").innerHTML = exampleHtml(w);
  speak(w.en);
  nextLater((correct ? 1000 : 2200) + ($("#spellExample").innerHTML ? 900 : 0));
}

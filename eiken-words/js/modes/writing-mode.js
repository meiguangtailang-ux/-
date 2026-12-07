// ライティング（和文英訳）
// 模範解答・ほかの正解例と一致すれば自動で正解。違うときは見比べて自分で判定する。
// 「まちがい」のとき（その場でやり直す設定なら）模範解答をかくして、もう一回書く
// 💡は3段階：使う単語 → 書き出し → 空欄つきの答え
// こたえ合わせのあと、解説に「組み立て（途中式）」を出す（データは js/data/writing-steps.js）

function renderWrite() {
  const q = current();
  $("#writeJa").textContent = q.ja;
  $("#writePoint").textContent = `📌 この問題で使う文法：${q.point}`;
  $("#writeHint").innerHTML = "";
  $("#writeHint").hidden = true;
  resetWriteInput();
  setProgress("writeView");
  show("writeView");
  $("#writeInput").focus();
}

function resetWriteInput() {
  $("#writeInput").value = "";
  $("#writeInput").disabled = false;
  $("#writeCheck").hidden = false;
  $("#writeExplain").hidden = true;
  $("#writeSelf").hidden = true;
  $("#writeRetry").hidden = true;
  $("#writeNext").hidden = true;
}

function writeHints(q) {
  const end = (q.en.match(/[.?!]$/) || [""])[0];
  const words = q.en.slice(0, q.en.length - end.length).split(" ");
  const head = words.slice(0, Math.min(3, Math.ceil(words.length / 3))).join(" ");
  return [
    () => addHintLine($("#writeHint"), `🧩 使う単語：${shuffle(words).map((w) => `<span class="tile">${escapeHtml(w)}</span>`).join("")}`
      + (q.hint ? `<div class="hint-sub">📝 ${escapeHtml(q.hint)}</div>` : "")),
    () => addHintLine($("#writeHint"), `✏️ 書き出し：<b>${escapeHtml(head)}</b> …`),
    () => addHintLine($("#writeHint"), `🔍 ${escapeHtml(words.map((w, i) => (i % 2 ? "＿＿" : w)).join(" ") + end)}`),
  ];
}

// 組み立て（途中式）：日本語のどこを → どの英語にするか・なぜ・そこまでの英文
function buildStepsHtml(q) {
  const steps = WRITING_STEPS[q.en];
  if (!steps) return "";
  const end = (q.en.match(/[.?!]$/) || [""])[0];
  const rows = steps.map(([ja, en, why], i) => {
    const done = steps.slice(0, i).map((s) => s[1]).join(" ");
    const last = i === steps.length - 1;
    return `<li>
      <div class="b-map"><span class="b-ja">${escapeHtml(ja)}</span><span class="b-arrow">→</span><b class="b-en">${escapeHtml(en)}</b></div>
      ${why ? `<div class="b-why">${escapeHtml(why)}</div>` : ""}
      <div class="b-so">${done ? `<span class="b-done">${escapeHtml(done)}</span> ` : ""}<mark>${escapeHtml(en)}</mark>${last ? escapeHtml(end) : " …"}</div>
    </li>`;
  }).join("");
  return `<div class="build"><div class="ex-label">🧱 組み立て（途中式）</div><ol class="build-steps">${rows}</ol></div>`;
}

// 自分の答えと一番近い正解例を探す
function closestAnswer(input, answers) {
  const mine = normalize(input).split(" ");
  let best = answers[0], bestScore = -1;
  for (const a of answers) {
    const words = new Set(normalize(a).split(" "));
    const score = mine.filter((w) => words.has(w)).length;
    if (score > bestScore) { best = a; bestScore = score; }
  }
  return best;
}

// 自分の答えを、正解例にある語は緑・ない語は赤で表示
function diffHtml(input, answer) {
  const words = new Set(normalize(answer).split(" "));
  return input.trim().split(/\s+/).map((w) => {
    const ok = normalize(w).split(" ").every((x) => words.has(x));
    return `<span class="${ok ? "w-ok" : "w-ng"}">${escapeHtml(w)}</span>`;
  }).join(" ");
}

// 正解例にあって、自分の答えにない語
function missingHtml(input, answer) {
  const mine = new Set(normalize(input).split(" "));
  const miss = [...new Set(normalize(answer).split(" "))].filter((w) => !mine.has(w));
  return miss.length
    ? `<div class="ex-label">足りない語</div><div class="ex-mine">${miss.map((w) => `<span class="tile miss-word">${escapeHtml(w)}</span>`).join("")}</div>`
    : "";
}

function checkWrite() {
  const q = current();
  const input = $("#writeInput").value.trim();
  if (!input) return;
  const answers = [q.en, ...q.alts];
  const correct = answers.some((a) => normalize(a) === normalize(input));
  $("#writeInput").disabled = true;
  $("#writeCheck").hidden = true;
  $("#writeView .hint-btn").hidden = true;

  const near = closestAnswer(input, answers);
  const mine = `<div class="ex-label">あなたの答え</div><div class="ex-mine">${diffHtml(input, near)}</div>
    ${correct ? "" : missingHtml(input, near)}
    <div class="ex-label">模範解答</div>`;
  renderExplain($("#writeExplain"), q, correct, mine);
  $("#writeExplain .ex-text").insertAdjacentHTML("beforebegin", `${buildStepsHtml(q)}<div class="ex-label">まとめ</div>`);
  if (q.alts.length) {
    $("#writeExplain").insertAdjacentHTML("beforeend",
      `<details class="ex-alts"><summary>ほかの正解例</summary>${q.alts.map((a) => `<div>${escapeHtml(a)}</div>`).join("")}</details>`);
  }
  speak(q.en);

  if (correct) {
    judge(q, true);
    $("#writeNext").hidden = false;
  } else {
    // 言い方は1つではないので、見比べて自分で判定する
    const v = $("#writeExplain .verdict");
    v.textContent = "🤔 模範解答と比べてみよう";
    v.className = "verdict think";
    $("#writeSelf").hidden = false;
  }
}

function selfJudgeWrite(correct) {
  if (!correct) Mistakes.add(current(), $("#writeInput").value);
  const done = judge(current(), correct);
  $("#writeSelf").hidden = true;
  if (done) $("#writeNext").hidden = false;
  else $("#writeRetry").hidden = false;
}

// 模範解答をかくして、もう一回書く
function retryWrite() {
  resetWriteInput();
  addHintLine($("#writeHint"), "✍️ 模範解答を思い出して、もう一回書いてみよう");
  updateHintBtn();
  $("#writeInput").focus();
}

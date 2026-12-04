// ライティング（和文英訳）
// 模範解答・ほかの正解例と一致すれば自動で正解。違うときは見比べて自分で判定する

function renderWrite() {
  const q = current();
  $("#writeJa").textContent = q.ja;
  $("#writePoint").textContent = `📌 この問題で使う文法：${q.point}`;
  $("#writeHint").textContent = "";
  $("#writeHintBtn").hidden = false;
  $("#writeInput").value = "";
  $("#writeInput").disabled = false;
  $("#writeCheck").hidden = false;
  $("#writeExplain").hidden = true;
  $("#writeSelf").hidden = true;
  $("#writeNext").hidden = true;
  setProgress("writeView");
  show("writeView");
  $("#writeInput").focus();
}

function showWriteHint() {
  $("#writeHint").textContent = `ヒント：${current().hint}`;
  $("#writeHintBtn").hidden = true;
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

function checkWrite() {
  const q = current();
  const input = $("#writeInput").value.trim();
  if (!input) return;
  const answers = [q.en, ...q.alts];
  const correct = answers.some((a) => normalize(a) === normalize(input));
  $("#writeInput").disabled = true;
  $("#writeCheck").hidden = true;
  $("#writeHintBtn").hidden = true;

  const near = closestAnswer(input, answers);
  const mine = `<div class="ex-label">あなたの答え</div><div class="ex-mine">${diffHtml(input, near)}</div>
    <div class="ex-label">模範解答</div>`;
  renderExplain($("#writeExplain"), q, correct, mine);
  if (q.alts.length) {
    $("#writeExplain").insertAdjacentHTML("beforeend",
      `<details class="ex-alts"><summary>ほかの正解例</summary>${q.alts.map((a) => `<div>${escapeHtml(a)}</div>`).join("")}</details>`);
  }
  speak(q.en);

  if (correct) {
    recordAnswer(q, true);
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
  recordAnswer(current(), correct);
  $("#writeSelf").hidden = true;
  $("#writeNext").hidden = false;
}

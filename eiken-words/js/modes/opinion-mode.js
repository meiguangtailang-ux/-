// 意見を書く問題（英検の英作文形式）
// 語数を数えながら書く → 模範解答と見比べ、チェックリストで自己判定する

function renderOpinion() {
  const q = current();
  const rule = OPINION_RULES[q.grade];
  $("#opQuestion").textContent = q.question;
  $("#opJa").textContent = q.ja;
  $("#opJa").hidden = true;
  $("#opGuide").innerHTML = `
    <div><b>語数のめやす：</b>${rule.min}〜${rule.max}語</div>
    <div><b>書き方の型：</b>${escapeHtml(rule.guide)}</div>
    <div class="op-phrases">${q.phrases.map((p) => `<span class="phrase">${escapeHtml(p)}</span>`).join("")}</div>`;
  $("#opInput").value = "";
  resetOpinionInput();
  updateOpinionCount();
  setProgress("opinionView");
  show("opinionView");
}

function resetOpinionInput() {
  $("#opInput").disabled = false;
  $("#opCheck").hidden = false;
  $("#opExplain").hidden = true;
  $("#opSelf").hidden = true;
  $("#opNext").hidden = true;
}

// 入力中の語数を表示（範囲内なら緑）
function updateOpinionCount() {
  const rule = OPINION_RULES[current().grade];
  const n = countWords($("#opInput").value);
  const inRange = n >= rule.min && n <= rule.max;
  $("#opCount").textContent = `${n}語 ／ めやす ${rule.min}〜${rule.max}語`;
  $("#opCount").className = `op-count ${n === 0 ? "" : inRange ? "good" : "bad"}`;
}

function checkOpinion() {
  const q = current();
  const rule = OPINION_RULES[q.grade];
  const input = $("#opInput").value.trim();
  if (!input) return;
  const n = countWords(input);
  const inRange = n >= rule.min && n <= rule.max;
  $("#opInput").disabled = true;
  $("#opCheck").hidden = true;

  const checks = [
    ["質問に答えて、自分の意見をはっきり書いた", false],
    ["理由を2つ書いた（First, … Second, …）", false],
    [`語数がめやすの範囲（${n}語）`, inRange],
    ["スペルや文法（三単現の s・時制など）を見直した", false],
  ];
  $("#opExplain").innerHTML = `
    <div class="verdict think">🤔 自分の答えをチェックしよう</div>
    <div class="checklist">${checks.map(([label, auto], i) => `
      <label class="check-item"><input type="checkbox" ${auto ? "checked" : ""} ${i === 2 ? "disabled" : ""}> ${escapeHtml(label)}</label>`).join("")}
    </div>
    <div class="ex-label">模範解答（${countWords(q.model)}語）</div>
    <div class="ex-answer"><button class="speak-mini" data-say="${escapeHtml(q.model)}">🔊</button><span class="op-model">${escapeHtml(q.model)}</span></div>
    <div class="ex-ja">${escapeHtml(q.modelJa)}</div>
    <div class="ex-point"><span class="tag">📌 使える表現</span></div>
    <div class="op-phrases">${q.phrases.map((p) => `<span class="phrase">${escapeHtml(p)}</span>`).join("")}</div>`;
  $("#opExplain").hidden = false;
  $("#opSelf").hidden = false;
}

function selfJudgeOpinion(correct) {
  const done = judge(current(), correct);
  $("#opSelf").hidden = true;
  if (done) { $("#opNext").hidden = false; return; }
  // その場でやり直し：模範解答をかくして、自分の文を書き直す
  resetOpinionInput();
  $("#opInput").focus();
}

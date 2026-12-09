// 意見を書く（練習）：意見 → 理由1 → 説明 → 理由2 → 説明 → まとめ の順に1文ずつ書く
// 役割と見本は js/data/opinion-roles.js。自分の考えで書いてよく、見本は答え合わせ用
//   書いた文は形（大文字・ピリオド・First, などの書き出し）を自動で確かめ、見本と見比べる
//   💡：使える表現 → 見本の形（頭文字） → 見本の英文
//   見本の英文を見ずに最後まで書けたら「練習クリア」（次から試験モードに出る）

function renderOpinionStep() {
  const q = current();
  state.os = { i: 0, help: 0, helps: [], revealed: new Set(), mine: [] };
  $("#osQuestion").textContent = q.question;
  $("#osJa").textContent = q.ja;
  $("#osJa").hidden = true;
  $("#osInput").value = "";
  $("#osForm").hidden = false;
  $("#osCheck").hidden = true;
  $("#osDone").hidden = true;
  $("#osNext").hidden = true;
  drawOpinionStep();
  setProgress("opStepView");
  show("opStepView");
  $("#osInput").focus();
}

const osSentences = () => opinionSentences(current());

function drawOpinionStep() {
  const q = current();
  const sents = osSentences();
  const { i, helps, revealed, mine } = state.os;
  $("#osSteps").innerHTML = sents.map(([role, , ja], k) => {
    const info = OPINION_ROLE_INFO[role];
    if (k < i) {
      return `<li class="ws-done">
        <div class="b-map"><span class="b-ja">${info.label}</span><span class="ws-mark">${revealed.has(k) ? "👀" : "✔"}</span></div>
        <div class="b-so">${escapeHtml(mine[k])}</div></li>`;
    }
    if (k === i) {
      return `<li class="ws-now">
        <div class="b-map"><span class="b-ja">${info.label}</span><span class="b-arrow">：</span><span>${escapeHtml(info.todo)}</span></div>
        <div class="b-why">日本語の例（この内容でなくてもOK）：${escapeHtml(ja)}</div>
        ${helps.map((h) => `<div class="hint-line">${h}</div>`).join("")}</li>`;
    }
    return `<li class="ws-later"><div class="b-map"><span class="b-ja">${info.label}</span><span class="b-arrow">：</span><span>${escapeHtml(info.todo)}</span></div></li>`;
  }).join("");
  drawOpinionEssay(q, mine);

  const left = i < sents.length ? osHelps().length - state.os.help : 0;
  $("#osHint").hidden = left <= 0;
  $(".n", $("#osHint")).textContent = left;
}

// ここまでに書いた英文と語数（めやすの範囲なら緑）
function drawOpinionEssay(q, mine) {
  const rule = OPINION_RULES[q.grade];
  const n = countWords(mine.join(" "));
  const cls = n >= rule.min && n <= rule.max ? "good" : n > rule.max ? "bad" : "";
  $("#osEssay").innerHTML = `<span class="ex-label">ここまでの英文</span>
    <div class="os-essay">${mine.length ? escapeHtml(mine.join(" ")) : "<span class=\"b-done\">（まだなし）</span>"}</div>
    <div class="op-count ${cls}">${n}語 ／ めやす ${rule.min}〜${rule.max}語</div>`;
}

function osHelps() {
  const [role, en] = osSentences()[state.os.i];
  const shape = en.split(" ").map((w) => w.replace(/[A-Za-z]/g, (c, k) => (k === 0 ? c : "_"))).join(" ");
  return [
    () => `🧩 使える表現：${OPINION_ROLE_INFO[role].phrases.map((p) => `<span class="phrase">${escapeHtml(p)}</span>`).join(" ")}`,
    () => `🔤 見本の形：<b class="ws-shape">${escapeHtml(shape)}</b>`,
    () => { state.os.revealed.add(state.os.i); return `👀 見本：<b>${escapeHtml(en)}</b>`; },
  ];
}

function osHelp() {
  const helps = osHelps();
  if (state.os.help >= helps.length) return;
  state.os.helps.push(helps[state.os.help++]());
  markHinted();
  drawOpinionStep();
}

// 書いた1文の形を確かめる（内容は自由なので、形だけ）
const ROLE_STARTS = {
  R1: [/^(first|firstly|first of all|one reason)\b/i, "1つ目の理由は First, で始めよう"],
  R2: [/^(second|secondly|also|another reason)\b/i, "2つ目の理由は Second, で始めよう"],
  C: [/^(for these reasons|for this reason|therefore|that is why|in conclusion)\b/i, "まとめは For these reasons, などで始めよう"],
};

function sentenceChecks(role, text) {
  const notes = [];
  if (!/^[A-Z]/.test(text)) notes.push("文の最初は大文字にしよう");
  if (!/[.!?]$/.test(text)) notes.push("文の最後に . をつけよう");
  const start = ROLE_STARTS[role];
  if (start && !start[0].test(text)) notes.push(start[1]);
  if (countWords(text) < 4) notes.push("もう少しくわしく書けるかも（4語以上）");
  return notes;
}

function checkOpinionStep(e) {
  e.preventDefault();
  const text = $("#osInput").value.trim().replace(/\s+/g, " ");
  if (!text || state.finished) return;
  const [role, en, ja] = osSentences()[state.os.i];
  const notes = sentenceChecks(role, text);
  $("#osCheck").innerHTML = `
    <div class="verdict ${notes.length ? "think" : "good"}">${notes.length ? "🤔 ここを直すともっとよくなる" : "⭕ 形はOK！"}</div>
    ${notes.map((n) => `<div class="os-note">⚠️ ${escapeHtml(n)}</div>`).join("")}
    <div class="ex-label">見本の文（${OPINION_ROLE_INFO[role].label}）</div>
    <div class="ex-answer"><button class="speak-mini" data-say="${escapeHtml(en)}">🔊</button><span>${escapeHtml(en)}</span></div>
    <div class="ex-ja">${escapeHtml(ja)}</div>
    <div class="btns">
      <button type="button" id="osRewrite" class="main-btn ng">✍️ 書き直す</button>
      <button type="button" id="osAccept" class="main-btn ok">次の文へ →</button>
    </div>`;
  $("#osCheck").hidden = false;
  $("#osRewrite").onclick = () => { $("#osCheck").hidden = true; $("#osInput").focus(); };
  $("#osAccept").onclick = acceptOpinionSentence;
}

// 書いた文を本文に足して次の役割へ
function acceptOpinionSentence() {
  const text = $("#osInput").value.trim().replace(/\s+/g, " ");
  if (!text) { $("#osCheck").hidden = true; return; }
  state.os.mine.push(text);
  Object.assign(state.os, { i: state.os.i + 1, help: 0, helps: [] });
  $("#osInput").value = "";
  $("#osCheck").hidden = true;
  if (state.os.i < osSentences().length) {
    drawOpinionStep();
    $("#osInput").focus();
  } else {
    finishOpinionStep();
  }
}

function finishOpinionStep() {
  const q = current();
  const rule = OPINION_RULES[q.grade];
  const essay = state.os.mine.join(" ");
  const n = countWords(essay);
  const inRange = n >= rule.min && n <= rule.max;
  const seen = state.os.revealed.size;
  const cleared = seen === 0;
  if (cleared) Stage.clear(q);
  judge(q, cleared);
  state.finished = true;
  drawOpinionStep();
  $("#osEssay").innerHTML = "";
  $("#osForm").hidden = true;
  $("#osDone").innerHTML = `
    <div class="verdict ${cleared ? "good" : "think"}">${cleared
      ? "⭕ 見本を見ずに最後まで書けた！次からは「意見を書く（試験）」に出ます"
      : `🔁 ${seen}文で見本を見たよ。もう一回練習してみよう`}</div>
    <div class="ex-label">あなたの英文</div>
    <div class="os-essay">${escapeHtml(essay)}</div>
    <div class="op-count ${inRange ? "good" : "bad"}">${n}語 ／ めやす ${rule.min}〜${rule.max}語${inRange ? "" : (n < rule.min ? "（少し足りない）" : "（多すぎ）")}</div>
    <div class="ex-label">模範解答（${countWords(q.model)}語）</div>
    <div class="ex-answer"><button class="speak-mini" data-say="${escapeHtml(q.model)}">🔊</button><span class="op-model">${escapeHtml(q.model)}</span></div>
    <div class="ex-ja">${escapeHtml(q.modelJa)}</div>
    <div class="ex-point"><span class="tag">📌 使える表現</span></div>
    <div class="op-phrases">${q.phrases.map((p) => `<span class="phrase">${escapeHtml(p)}</span>`).join("")}</div>`;
  $("#osDone").hidden = false;
  $("#osNext").hidden = false;
}

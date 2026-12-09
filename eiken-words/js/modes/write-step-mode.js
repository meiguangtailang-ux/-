// 和文英訳（練習）：組み立て（js/data/writing-steps.js）の順に、1かたまりずつ英語を書く
// 試験モード（writing-mode.js）は全文を一気に書く。こちらは書く順番をこちらで指定する
//   まちがえる・💡を押すたびに：考え方 → 形（頭文字） → 答え の順に助けを出す
//   答えを見たかたまりも、自分で書き写してから次へ進む
//   練習なので「覚えた」には数えない（judge で practice のモードはヒントあつかい）
//   答えを見ずに最後まで書けたら「練習クリア」（次から試験モードに出る。js/core/stage.js）
//   段の大きさ：細かく（組み立てのまま）／大きく（2〜3段にまとめる）

function renderWriteStep() {
  const q = current();
  state.ws = { i: 0, help: 0, helps: [], revealed: new Set() };
  $("#wsJa").textContent = q.ja;
  $("#wsPoint").textContent = `📌 この問題で使う文法：${q.point}`;
  $("#wsForm").hidden = false;
  $("#wsDone").hidden = true;
  $("#wsNext").hidden = true;
  setWsFeedback("", "");
  drawWriteStep();
  setProgress("writeStepView");
  show("writeStepView");
  $("#wsInput").focus();
}

const wsSteps = () => groupSteps(WRITING_STEPS[current().en], $("#stepSize").value);

// 「大きく」：となりの段をまとめて2〜3段にする
//   区切り方を全部ためし、「語数がそろう」「カンマの後ろで区切る」ほど良いものを選ぶ
//   If / When などで始まる段は、カンマ（, ）まで1つにまとめる
//   つなぎの語（when / that など）や主語（I / he など）の直後では区切らない
const LEAD_WORDS = /^(If|When|Without|Thanks to|The more|After|Because)\b/;
const NO_CUT_AFTER = /(\b(when|because|that|after|where|why|who|as if)|^(I|you|he|she|we|they|it))$/i;
function groupSteps(steps, size) {
  if (size !== "big" || steps.length <= 2) return steps;
  const k = steps.length <= 3 ? 2 : 3;
  const words = steps.map((s) => s[1].split(" ").length);
  const target = words.reduce((a, b) => a + b, 0) / k;
  const sizeOf = (from, to) => words.slice(from, to).reduce((a, b) => a + b, 0);
  const score = (cuts) => {
    const edges = [0, ...cuts, steps.length];
    let sc = 0;
    for (let g = 0; g < k; g++) sc -= (sizeOf(edges[g], edges[g + 1]) - target) ** 2;
    for (const c of cuts) {
      if (steps[c - 1][1].endsWith(",")) sc += 4;
      if (NO_CUT_AFTER.test(steps[c - 1][1])) sc -= 4;
    }
    for (let g = 0; g < k; g++) {
      const first = steps[edges[g]][1], lastEn = steps[edges[g + 1] - 1][1];
      const commaLater = steps.slice(edges[g]).some((st) => st[1].endsWith(","));
      if (LEAD_WORDS.test(first) && commaLater && !lastEn.endsWith(",")) sc -= 6;
    }
    return sc;
  };
  // 区切る位置（k-1 か所）の組み合わせ
  const combos = k === 2
    ? steps.slice(1).map((_, a) => [a + 1])
    : steps.slice(1).flatMap((_, a) => steps.slice(a + 2).map((__, b) => [a + 1, a + 2 + b])).filter(([, c]) => c < steps.length);
  const best = combos.reduce((x, y) => (score(y) > score(x) ? y : x));
  const edges = [0, ...best, steps.length];
  return edges.slice(0, -1).map((from, g) => {
    const part = steps.slice(from, edges[g + 1]);
    return [part.map((s) => s[0]).join(" ＋ "), part.map((s) => s[1]).join(" "), part.map((s) => s[2]).join(" ／ ")];
  });
}

// 段の大きさを変えたら、今の問題を最初から
function changeStepSize() {
  if (state.mode === "writeStep" && !state.finished && !$("#writeStepView").hidden) renderWriteStep();
}

// 組み立ての一覧：終わった段・今の段・これからの段（順番が見えるように全部出す）
function drawWriteStep() {
  const steps = wsSteps();
  const { i, helps, revealed } = state.ws;
  $("#wsSteps").innerHTML = steps.map(([ja, en, why], k) => {
    if (k < i) {
      return `<li class="ws-done">
        <div class="b-map"><span class="b-ja">${escapeHtml(ja)}</span><span class="b-arrow">→</span><b class="b-en">${escapeHtml(en)}</b>
          <span class="ws-mark">${revealed.has(k) ? "👀" : "✔"}</span></div>
        <div class="b-why">${escapeHtml(why)}</div></li>`;
    }
    if (k === i) {
      return `<li class="ws-now">
        <div class="b-map"><span class="b-ja">${escapeHtml(ja)}</span><span class="b-arrow">→</span><span class="ws-q">？</span></div>
        ${helps.map((h) => `<div class="hint-line">${h}</div>`).join("")}</li>`;
    }
    return `<li class="ws-later"><div class="b-map"><span class="b-ja">${escapeHtml(ja)}</span><span class="b-arrow">→</span><span>…</span></div></li>`;
  }).join("");

  // ここまでにできた英文
  const done = steps.slice(0, i).map((s) => s[1]).join(" ");
  $("#wsSo").innerHTML = `<span class="ex-label">ここまでの英文</span><div class="b-so">${done ? escapeHtml(done) : "<span class=\"b-done\">（まだなし）</span>"} <mark>＿＿</mark> …</div>`;

  const left = i < steps.length ? wsHelps().length - state.ws.help : 0;
  $("#wsHint").hidden = left <= 0;
  $(".n", $("#wsHint")).textContent = left;
}

// 今の段の助け（順番に出す）
function wsHelps() {
  const [, en, why] = wsSteps()[state.ws.i];
  const shape = en.split(" ").map((w) => w.replace(/[A-Za-z]/g, (c, k) => (k === 0 ? c : "_"))).join(" ");
  return [
    () => `🧭 考え方：${escapeHtml(why)}`,
    () => `🔤 形：<b class="ws-shape">${escapeHtml(shape)}</b>（${en.split(" ").length}語）`,
    () => { state.ws.revealed.add(state.ws.i); return `👀 答え：<b>${escapeHtml(en)}</b>　← 書き写して進もう`; },
  ];
}

function wsHelp() {
  const helps = wsHelps();
  if (state.ws.help >= helps.length) return;
  state.ws.helps.push(helps[state.ws.help++]());
  markHinted();
  drawWriteStep();
}

function setWsFeedback(text, cls) {
  const el = $("#wsFeedback");
  el.innerHTML = text;
  el.className = `feedback ${cls}`;
}

function checkWriteStep(e) {
  e.preventDefault();
  const input = $("#wsInput").value.trim();
  if (!input || state.finished) return;
  const steps = wsSteps();
  const [, en] = steps[state.ws.i];
  if (normalize(input) !== normalize(en)) {
    setWsFeedback(`❌ ちがうよ：${diffHtml(input, en)}`, "bad");
    wsHelp();                      // まちがえたら次の助けを出す（最後は答え）
    $("#wsInput").select();
    return;
  }
  // 正解：次の段へ
  Object.assign(state.ws, { i: state.ws.i + 1, help: 0, helps: [] });
  $("#wsInput").value = "";
  if (state.ws.i < steps.length) {
    setWsFeedback("⭕ いいね！次のかたまりへ", "good");
    drawWriteStep();
    $("#wsInput").focus();
  } else {
    finishWriteStep();
  }
}

// 全部組み立てたら：答えを見たかたまりがなければ正解
function finishWriteStep() {
  const q = current();
  const seen = state.ws.revealed.size;
  const correct = seen === 0;
  if (correct) Stage.clear(q);
  judge(q, correct);
  state.finished = true;
  drawWriteStep();
  $("#wsSo").innerHTML = "";
  $("#wsForm").hidden = true;
  setWsFeedback("", "");
  $("#wsDone").innerHTML = `
    <div class="verdict ${correct ? "good" : "think"}">${correct ? "⭕ 自分の力で組み立てられた！次からは「和文英訳（試験）」に出ます" : `🔁 ${seen}か所で答えを見たよ。もう一回やってみよう`}</div>
    <div class="ex-answer"><button class="speak-mini" data-say="${escapeHtml(q.en)}">🔊</button><span>${escapeHtml(q.en)}</span></div>
    <div class="ex-ja">${escapeHtml(q.ja)}</div>
    <div class="ex-label">まとめ</div>
    <p class="ex-text">${escapeHtml(q.explain)}</p>
    ${q.alts.length ? `<details class="ex-alts"><summary>ほかの正解例</summary>${q.alts.map((a) => `<div>${escapeHtml(a)}</div>`).join("")}</details>` : ""}
    ${$("#stepSize").value === "fine" && correct ? `<p class="desc small">💪 慣れてきたら、上の「段の大きさ」を「大きく」にしてみよう</p>` : ""}`;
  $("#wsDone").hidden = false;
  $("#wsNext").hidden = false;
  speak(q.en);
}

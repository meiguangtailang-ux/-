// 文法モード：並べ替え / 穴埋め

// 解説ボックス（文法・ライティング共通）
function renderExplain(el, item, correct, beforeAnswerHtml = "") {
  const verdict = !correct ? "❌ ざんねん" : state.missed ? "⭕ やり直して正解！" : "⭕ 正解！";
  el.innerHTML = `
    <div class="verdict ${correct ? "good" : "bad"}">${verdict}</div>
    ${beforeAnswerHtml}
    <div class="ex-answer">
      <button class="speak-mini" data-say="${escapeHtml(item.en)}">🔊</button>
      <span>${escapeHtml(item.en)}</span>
    </div>
    <div class="ex-ja">${escapeHtml(item.ja)}</div>
    <div class="ex-point"><span class="tag">📌 ${escapeHtml(item.point)}</span></div>
    <p class="ex-text">${escapeHtml(item.explain)}</p>`;
  el.hidden = false;
}

// ---------- 並べ替え ----------
function renderOrder() {
  const q = current();
  const end = (q.en.match(/[.?!]$/) || [""])[0];
  const words = q.en.slice(0, q.en.length - end.length).split(" ");
  // 1語目の大文字はヒントになるので小文字にする（I は除く）
  const tokens = words.map((t, i) => (i === 0 && t !== "I" ? t[0].toLowerCase() + t.slice(1) : t));
  state.order = { words, end, tokens: shuffle(tokens.map((t, i) => ({ t, i }))), picked: [], done: false };

  $("#orderJa").textContent = q.ja;
  $("#orderPoint").textContent = `📌 ${q.point}`;
  $("#orderMsg").textContent = "";
  $("#orderExplain").hidden = true;
  $("#orderNext").hidden = true;
  $("#orderCheck").hidden = false;
  drawOrder();
  setProgress("orderView");
  show("orderView");
}

function drawOrder() {
  const o = state.order;
  $("#orderSlots").innerHTML = o.picked.length
    ? o.picked.map((tok, k) => `<button class="chip picked" data-k="${k}">${escapeHtml(tok.t)}</button>`).join("")
      + `<span class="end-mark">${o.end}</span>`
    : `<span class="placeholder">下の単語をタップして文を作ろう</span>`;
  $("#orderPool").innerHTML = o.tokens.map((tok, k) =>
    `<button class="chip" data-k="${k}" ${o.picked.includes(tok) ? "disabled" : ""}>${escapeHtml(tok.t)}</button>`
  ).join("");
  $("#orderCheck").disabled = o.picked.length !== o.tokens.length;
}

function pickOrder(k) {
  const o = state.order;
  if (o.done || o.picked.includes(o.tokens[k])) return;
  o.picked.push(o.tokens[k]);
  $("#orderMsg").textContent = "";
  drawOrder();
}

function unpickOrder(k) {
  if (state.order.done) return;
  state.order.picked.splice(k, 1);
  drawOrder();
}

function checkOrder() {
  const o = state.order;
  const q = current();
  const correct = o.picked.map((t) => t.t).join(" ").toLowerCase() === o.words.join(" ").toLowerCase();
  const isRight = (k) => o.picked[k].t.toLowerCase() === o.words[k].toLowerCase();
  o.done = true;
  // 1語ずつ正しい位置かどうかを色分け
  $$("#orderSlots .chip").forEach((c, k) => c.classList.add(isRight(k) ? "ok" : "ng"));
  const done = judge(q, correct);

  if (!done) {
    // その場でやり直し：最初にまちがえた所から後ろを外して、続きを並べ直す
    $("#orderMsg").textContent = "❌ 赤いところから並べ直そう";
    $("#orderCheck").disabled = true;
    setTimeout(() => {
      const firstNg = o.picked.findIndex((_, k) => !isRight(k));
      o.picked = o.picked.slice(0, firstNg);
      o.done = false;
      drawOrder();
    }, 1200);
    return;
  }
  $("#orderMsg").textContent = "";
  renderExplain($("#orderExplain"), q, correct);
  speak(q.en);
  $("#orderCheck").hidden = true;
  $("#orderNext").hidden = false;
}

// ---------- 穴埋め ----------
function renderFill() {
  const q = current();
  $("#fillQ").innerHTML = escapeHtml(q.q).replace("( )", `<span class="blank">（　　）</span>`);
  $("#fillChoices").innerHTML = shuffle(q.choices).map((c) =>
    `<button class="choice" data-c="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");
  $("#fillMsg").textContent = "";
  $("#fillExplain").hidden = true;
  $("#fillNext").hidden = true;
  setProgress("fillView");
  show("fillView");
}

function answerFill(btn) {
  if (btn.disabled) return;
  const q = current();
  const correct = btn.dataset.c === q.a;
  const done = judge(q, correct);

  if (!done) {
    // その場でやり直し：まちがえた選択肢だけ消して、もう一度選ぶ
    btn.classList.add("wrong");
    btn.disabled = true;
    $("#fillMsg").textContent = "❌ もう一回選んでみよう";
    return;
  }
  $$("#fillChoices .choice").forEach((b) => {
    b.disabled = true;
    if (b.dataset.c === q.a) b.classList.add("correct");
  });
  if (!correct) btn.classList.add("wrong");
  $("#fillMsg").textContent = "";
  $("#fillQ").innerHTML = escapeHtml(q.q).replace("( )", `<span class="blank filled">${escapeHtml(q.a)}</span>`);
  renderExplain($("#fillExplain"), q, correct);
  speak(q.en);
  $("#fillNext").hidden = false;
}

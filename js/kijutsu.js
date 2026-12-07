// 二次試験型：記述し、採点要素で自己採点。模範解答と見比べる。
window.KijutsuView = (() => {
  let ti = 0;
  const el = () => document.getElementById("kijutsu");

  function render() {
    const text = EXAM_TEXTS[ti % EXAM_TEXTS.length];
    const q = text.kijutsu[0];
    el().innerHTML = `
      <div class="card">
        <p class="muted">二次試験型　${text.title}</p>
        ${ExamText.html(text)}
        <p><b>問　${q.q}</b></p>
        <textarea id="kj-answer" rows="4" placeholder="ここに解答を書く"></textarea>
        <p class="muted" id="kj-count">0 / ${q.limit} 字</p>
        <div class="row"><button class="btn primary" id="kj-check">採点する</button></div>
        <div id="kj-result"></div>
      </div>`;
    const ta = el().querySelector("#kj-answer");
    ta.oninput = () => {
      const len = ta.value.replace(/\s/g, "").length;
      const c = el().querySelector("#kj-count");
      c.textContent = `${len} / ${q.limit} 字`;
      c.className = len > q.limit ? "ng" : "muted";
    };
    el().querySelector("#kj-check").onclick = () => grade(q);
  }

  function grade(q) {
    const total = q.points.reduce((s, p) => s + p.score, 0);
    el().querySelector("#kj-check").disabled = true;
    el().querySelector("#kj-result").innerHTML = `
      <h3>採点の要素（自分の解答に入っていればチェック）</h3>
      ${q.points.map((p, n) => `<label class="point"><input type="checkbox" data-n="${n}"> ${p.t}（${p.score}点）</label>`).join("")}
      <p><b id="kj-score">0 / ${total} 点</b></p>
      <p class="muted">模範解答</p><p class="model">${q.model}</p>
      <div class="row"><button class="btn primary" id="kj-done">記録して次へ</button></div>`;
    const boxes = [...el().querySelectorAll(".point input")];
    const score = () => boxes.reduce((s, b) => s + (b.checked ? q.points[b.dataset.n].score : 0), 0);
    boxes.forEach(b => b.onchange = () => el().querySelector("#kj-score").textContent = `${score()} / ${total} 点`);
    el().querySelector("#kj-done").onclick = () => {
      Store.record(score() === total);
      ti++; render();
    };
  }
  return { render };
})();

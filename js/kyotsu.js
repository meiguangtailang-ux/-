// 共通テスト型：本文を読み、5択から選ぶ。答え合わせで全選択肢の正誤理由を表示。
window.KyotsuView = (() => {
  let ti = 0, qi = 0;
  const el = () => document.getElementById("kyotsu");
  const marks = "①②③④⑤";

  function render() {
    const text = EXAM_TEXTS[ti % EXAM_TEXTS.length];
    const q = text.kyotsu[qi];
    el().innerHTML = `
      <div class="card">
        <p class="muted">共通テスト型　${text.title}　問${qi + 1} / ${text.kyotsu.length}</p>
        ${ExamText.html(text)}
        <p><b>問　${q.q}</b></p>
        <div class="choices">${q.choices.map((c, n) =>
          `<button class="choice" data-n="${n}">${marks[n]} ${c.t}</button>`).join("")}</div>
        <div id="ky-result"></div>
      </div>`;
    el().querySelectorAll(".choice").forEach(b => b.onclick = () => answer(text, q, Number(b.dataset.n)));
  }

  function answer(text, q, n) {
    const ok = !!q.choices[n].ok;
    Store.record(ok);
    el().querySelectorAll(".choice").forEach((b, i) => {
      b.disabled = true;
      const c = q.choices[i];
      b.classList.add(c.ok ? "correct" : i === n ? "wrong" : "dim");
      b.insertAdjacentHTML("beforeend", `<span class="why">${c.ok ? "◎" : "✕"} ${c.why}</span>`);
    });
    const last = qi === text.kyotsu.length - 1;
    el().querySelector("#ky-result").innerHTML = `
      <p><b class="${ok ? "ok" : "ng"}">${ok ? "正解" : "不正解"}</b></p>
      <div class="row"><button class="btn primary" id="ky-next">${last ? "次の文章" : "次の問題"}</button></div>`;
    el().querySelector("#ky-next").onclick = () => {
      if (last) { qi = 0; ti++; } else qi++;
      render();
    };
  }
  return { render };
})();

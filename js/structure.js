// 構造読解：各文の役割を選び、筆者の論の骨組みと照らし合わせる。
window.StructureView = (() => {
  let i = 0;
  const el = () => document.getElementById("structure");

  function render() {
    const text = STRUCTURE_TEXTS[i % STRUCTURE_TEXTS.length];
    const opts = ["<option value=''>役割を選ぶ</option>", ...ROLES.map(r => `<option>${r}</option>`)].join("");
    el().innerHTML = `
      <div class="card">
        <h2>${text.title}</h2>
        <p class="legend">主張＝筆者の言いたいこと／根拠＝その理由／具体例＝説明のための例／対比＝比べるために出した反対側</p>
        ${text.sentences.map((s, n) => `<div class="sentence" data-n="${n}">${s.t}<select>${opts}</select></div>`).join("")}
        <div class="row"><button class="btn primary" id="st-check">答え合わせ</button></div>
        <p id="st-result"></p>
      </div>`;
    el().querySelector("#st-check").onclick = () => check(text);
  }

  function check(text) {
    let score = 0;
    el().querySelectorAll(".sentence").forEach(div => {
      const s = text.sentences[div.dataset.n];
      const ok = div.querySelector("select").value === s.r;
      if (ok) score++;
      Store.record(ok);
      div.className = "sentence " + (ok ? "correct" : "wrong");
      if (!ok) div.insertAdjacentHTML("beforeend", ` <span class="ng">→ ${s.r}</span>`);
    });
    const main = text.sentences.filter(s => s.r === "主張").map(s => s.t).join("");
    el().querySelector("#st-check").disabled = true;
    el().querySelector("#st-result").innerHTML = `
      <b>${score} / ${text.sentences.length} 正解</b>
      <p class="muted">筆者の主張だけをつなぐと：</p><p>${main}</p>
      <div class="row"><button class="btn primary" id="st-next">次の文章</button></div>`;
    el().querySelector("#st-next").onclick = () => { i++; render(); };
  }
  return { render };
})();

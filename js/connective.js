// 接続語ドリル：2文の関係を読んで空欄に入る接続語を選ぶ。
window.ConnectiveView = (() => {
  let i = 0;
  const el = () => document.getElementById("connective");

  function render() {
    const q = CONNECTIVE_DRILLS[i % CONNECTIVE_DRILLS.length];
    el().innerHTML = `
      <div class="card">
        <p class="muted">第 ${i % CONNECTIVE_DRILLS.length + 1} 問 / ${CONNECTIVE_DRILLS.length}</p>
        <p>${q.a}<span class="blank" id="cn-blank">？</span>、${q.b}</p>
        <div class="row">${CONNECTIVES.map(c => `<button class="btn" data-c="${c}">${c}</button>`).join("")}</div>
        <p id="cn-result"></p>
      </div>`;
    el().querySelectorAll("[data-c]").forEach(b => b.onclick = () => answer(q, b.dataset.c));
  }

  function answer(q, choice) {
    const ok = choice === q.ans;
    Store.record(ok);
    el().querySelector("#cn-blank").textContent = q.ans;
    el().querySelectorAll("[data-c]").forEach(b => b.disabled = true);
    el().querySelector("#cn-result").innerHTML =
      `<b class="${ok ? "ok" : "ng"}">${ok ? "正解" : "不正解（あなた：" + choice + "）"}</b><br>${q.why}
       <div class="row"><button class="btn primary" id="cn-next">次の問題</button></div>`;
    el().querySelector("#cn-next").onclick = () => { i++; render(); };
  }
  return { render };
})();

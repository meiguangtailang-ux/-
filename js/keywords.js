// キーワード学習：期限が来たカードから出題し、自己評価で次回を決める。
window.KeywordsView = (() => {
  const el = () => document.getElementById("keywords");
  const dueList = () => KEYWORDS.filter(k => SRS.isDue(Store.get().cards[k.id]));

  function render() {
    const due = dueList();
    if (!due.length) {
      el().innerHTML = `<div class="card"><p>今日の復習はすべて完了です。</p><p class="muted">次のカードは時間がたつと自動で出てきます。</p></div>`;
      return;
    }
    const k = due[0];
    el().innerHTML = `
      <div class="card flash">
        <p class="muted">残り ${due.length} 枚</p>
        <div class="word">${k.word}</div>
        <div class="reading">${k.reading}</div>
        <div id="kw-back" hidden>
          <p>${k.mean}</p>
          ${k.pair ? `<p class="muted">対義語：${k.pair}</p>` : ""}
          <div class="row">
            <button class="btn" data-g="0">わからない</button>
            <button class="btn" data-g="1">あやしい</button>
            <button class="btn primary" data-g="2">わかる</button>
          </div>
        </div>
        <div class="row" id="kw-front"><button class="btn primary">意味を見る</button></div>
      </div>`;
    el().querySelector("#kw-front button").onclick = () => {
      el().querySelector("#kw-back").hidden = false;
      el().querySelector("#kw-front").hidden = true;
    };
    el().querySelectorAll("[data-g]").forEach(b => b.onclick = () => {
      const g = Number(b.dataset.g);
      const cards = Store.get().cards;
      cards[k.id] = SRS.next(cards[k.id], g);
      Store.record(g === 2);
      render();
    });
  }
  return { render, dueCount: () => dueList().length };
})();

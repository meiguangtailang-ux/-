// タブ切り替えとホーム画面。
(() => {
  const views = { keywords: KeywordsView, connective: ConnectiveView, structure: StructureView, kyotsu: KyotsuView, kijutsu: KijutsuView };

  function renderHome() {
    const d = Store.get();
    const rate = d.answered ? Math.round(d.correct / d.answered * 100) : 0;
    document.getElementById("home").innerHTML = `
      <div class="card stats">
        <div class="stat"><b>${KeywordsView.dueCount()}</b><span>今日の復習カード</span></div>
        <div class="stat"><b>${rate}%</b><span>正答率（${d.answered}問）</span></div>
        <div class="stat"><b>${Store.streak()}日</b><span>連続学習</span></div>
      </div>
      <div class="card">
        <h2>大学入試・現代文の対策</h2>
        <p class="muted">共通テストも二次試験も、評論は「言葉」「つながり」「主張」の3つで読み解けます。</p>
        <h3>おすすめの順番</h3>
        <ol>
          <li><b>キーワード</b>で評論の言葉をそろえる</li>
          <li><b>接続語ドリル</b>で文と文のつながりを読む</li>
          <li><b>構造読解</b>で筆者の主張を見抜く</li>
          <li><b>共通テスト型</b>・<b>二次・記述</b>で本番形式に挑む</li>
        </ol>
      </div>`;
  }

  function show(tab) {
    document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    document.querySelectorAll(".panel").forEach(p => p.classList.toggle("active", p.id === tab));
    tab === "home" ? renderHome() : views[tab].render();
  }

  document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => show(b.dataset.tab));
  show("home");
})();

// 間隔反復：覚えた度合いで次の出題日を決める（簡易SM-2）。
window.SRS = {
  DAY: 86400000,
  isDue(card) { return !card || card.due <= Date.now(); },
  // grade: 0=わからない 1=あやしい 2=わかる
  next(card, grade) {
    card = card || { interval:0, ease:2.5, due:0 };
    if (grade === 0) { card.interval = 0; card.ease = Math.max(1.3, card.ease - 0.2); }
    else if (grade === 1) { card.interval = Math.max(1, card.interval * 1.2); }
    else { card.interval = card.interval ? card.interval * card.ease : 1; card.ease += 0.1; }
    card.due = Date.now() + (card.interval ? card.interval * this.DAY : 60000);
    return card;
  }
};

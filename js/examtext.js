// 入試演習の本文表示（共通テスト型・二次試験型で共用）。
window.ExamText = {
  html(text) {
    return `<div class="exam-text">${text.body.map((p, i) =>
      `<p><span class="para">${i + 1}</span>${p}</p>`).join("")}</div>`;
  }
};

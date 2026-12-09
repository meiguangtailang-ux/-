// 共通で使う小さな道具
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => root.querySelectorAll(sel);

// 偏りのないシャッフル（Fisher–Yates）
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

// 端末の日付を「日の番号」にする（日の差を数えるため。夏時間でもずれないよう丸める）
function dayNumber(d = new Date()) {
  return Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5);
}

// 級と色
const GRADES = ["5級", "4級", "3級", "準2級", "2級"];
const MY_GRADE = "マイ単語";
const GRADE_COLORS = {
  "5級": "#16a34a", "4級": "#0891b2", "3級": "#2563eb",
  "準2級": "#7c3aed", "2級": "#ea580c", [MY_GRADE]: "#db2777",
};

// 英語の発音（rate を小さくするとゆっくり）
function speak(text, rate = 0.9) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = rate;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

// 画面の切り替え
function show(id) {
  $$(".view").forEach((v) => (v.hidden = v.id !== id));
  window.scrollTo(0, 0);
}

// 英文を比べやすい形にそろえる（大文字小文字・記号・短縮形の違いを無視）
const CONTRACTIONS = {
  "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are",
  "it's": "it is", "that's": "that is", "he's": "he is", "she's": "she is",
  "there's": "there is", "don't": "do not", "doesn't": "does not", "didn't": "did not",
  "can't": "cannot", "isn't": "is not", "aren't": "are not", "wasn't": "was not",
  "weren't": "were not", "won't": "will not", "haven't": "have not", "hasn't": "has not",
  "hadn't": "had not", "i'll": "i will", "you'll": "you will", "we'll": "we will",
  "they'll": "they will", "i've": "i have", "we've": "we have", "i'd": "i would",
  "wouldn't": "would not", "couldn't": "could not", "shouldn't": "should not",
};
function normalize(s) {
  return s.toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?;:"]/g, " ")
    .split(/\s+/).filter(Boolean).map((w) => CONTRACTIONS[w] || w)
    .join(" ").replace(/\bcan not\b/g, "cannot");
}

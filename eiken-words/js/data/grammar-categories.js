// 文法ポイントを大きな「分野」にまとめる（上から順に、最初に当てはまった分野）
// まちがいの原因を「どの分野が弱いか」で見るために使う
const GRAMMAR_CATEGORIES = [
  { name: "仮定法", icon: "💭", test: /仮定法/ },
  { name: "関係詞", icon: "🔗", test: /関係/ },
  { name: "助動詞", icon: "🛠️", test: /助動詞|have to|must|shall|can/ },
  { name: "不定詞・動名詞", icon: "➡️", test: /不定詞|動名詞|to …|\+ to|enough to|目的を表す|want 人/ },
  { name: "受け身・分詞", icon: "🔄", test: /受け身|分詞|知覚動詞|使役動詞|付帯状況/ },
  { name: "完了形", icon: "⏳", test: /完了/ },
  { name: "比較", icon: "📏", test: /比較|最上級|as ～ as/ },
  { name: "時制・動詞の形", icon: "🕒", test: /be動詞|三単現|進行形|過去形|未来|一般動詞/ },
  { name: "疑問文・命令文", icon: "❓", test: /疑問|命令文|Let's/ },
  { name: "接続詞・構文", icon: "🧱", test: /接続詞|so ～ that|譲歩|強調|倒置|形式主語|無生物主語|make A B|call A B|It is/ },
  { name: "前置詞・代名詞など", icon: "📍", test: /./ },
];

function grammarCategory(point) {
  return GRAMMAR_CATEGORIES.find((c) => c.test.test(point));
}

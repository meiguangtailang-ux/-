// 意見を書く問題（練習）：模範解答の1文ずつの役割
// キー：OPINION_DATA の question / 値：模範解答の文の順に役割の記号（空白区切り）
// 模範解答（model）と訳（modelJa）は1文ずつ対応している
const OPINION_ROLE_INFO = {
  O:  { label: "意見", todo: "質問に答えて、自分の考えを1文で言う", phrases: ["I think (that) …", "I like A better than B.", "I agree / disagree with this opinion.", "Yes, I do. / No, I don't."] },
  P:  { label: "前置き", todo: "理由がいくつあるかを言う", phrases: ["I have two reasons."] },
  R1: { label: "理由1", todo: "1つ目の理由を First, で始める", phrases: ["First, …", "First of all, …"] },
  E1: { label: "理由1の説明", todo: "理由1をくわしく（具体例・その結果）", phrases: ["For example, …", "…, so …", "As a result, …", "Also, …"] },
  R2: { label: "理由2", todo: "2つ目の理由を Second, で始める", phrases: ["Second, …", "Also, …"] },
  E2: { label: "理由2の説明", todo: "理由2をくわしく（具体例・その結果）", phrases: ["For example, …", "…, so …", "As a result, …"] },
  C:  { label: "まとめ", todo: "最初の意見をもう一度言って終わる", phrases: ["For these reasons, I think …", "Therefore, …"] },
};

const OPINION_ROLES = {
  // 3級
  "Which do you like better, summer or winter?": "O R1 R2",
  "What do you want to do this weekend?": "O P R1 R2",
  "Do you like to eat at home or at restaurants?": "O R1 R2",
  "What is your favorite subject at school?": "O R1 R2",
  "Which do you like better, reading books or watching movies?": "O R1 R2",
  "Do you want to live in a big city in the future?": "O R1 R2",
  // 準2級
  "Do you think it is good for students to have part-time jobs?": "O R1 E1 R2 E2 C",
  "Do you think people should read paper books instead of e-books?": "O R1 E1 R2 E2 C",
  "Do you think more people will use bicycles in the future?": "O R1 E1 R2 E2 C",
  "Is it a good idea for schools to have longer summer vacations?": "O R1 E1 R2 E2",
  "Do you think it is better for people to live in the countryside than in cities?": "O R1 E1 R2 E2 C",
  "Should students learn how to cook at school?": "O R1 R2 E2 C",
  // 2級
  "Some people say that more companies should allow their workers to work from home. Do you agree with this opinion?": "O R1 E1 E1 R2 E2 C",
  "Do you think that Japan should accept more people from other countries to work?": "O R1 E1 R2 E2 E2 C",
  "Do you think people will use cash less in the future?": "O R1 E1 E1 R2 E2 C",
  "Should high school students be required to do volunteer work?": "O R1 E1 E1 R2 E2 C",
  "Do you think that people will travel to space for vacations in the future?": "O R1 E1 R2 E2 E2 C",
  "Some people say that students should use tablets instead of paper textbooks. Do you agree with this opinion?": "O R1 E1 E1 R2 E2 C",
};

// 模範解答を [役割, 英文, 日本語] の文に分ける（役割のない問題は null）
function opinionSentences(q) {
  const roles = OPINION_ROLES[q.question];
  if (!roles) return null;
  const en = q.model.match(/[^.!?]+[.!?]/g).map((s) => s.trim());
  const ja = q.modelJa.split(/(?<=。)/).map((s) => s.trim()).filter(Boolean);
  return roles.split(" ").map((r, i) => [r, en[i], ja[i]]);
}

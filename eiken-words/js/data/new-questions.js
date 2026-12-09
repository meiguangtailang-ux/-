// 毎日 Claude が追加する新しい問題（追加のしかたは tools/DAILY_QUESTIONS.md）
// grammar.js / writing.js と同じ形で、added（追加した日）と id を持つ。
// 読み込むと GRAMMAR に合流する（id は "n-日付-番号" で、既存の問題と重ならない）
const NEW_QUESTIONS = [
  // ---------- 2026-12-09 ----------
  { id: "n-2026-12-09-01", added: "2026-12-09", grade: "5級", type: "fill", q: "( ) I open the window?", choices: ["Can", "Am", "Do", "Is"], a: "Can", ja: "窓を開けてもいいですか。", point: "助動詞 can（許可）", explain: "Can I ～? で「～してもいいですか」と許可をたずねる。" },
  { id: "n-2026-12-09-02", added: "2026-12-09", grade: "5級", type: "fill", q: "My birthday is ( ) May.", choices: ["in", "on", "at", "to"], a: "in", ja: "私の誕生日は5月です。", point: "前置詞（月）", explain: "月の前は in。日付（May 5）の前は on、時刻の前は at。" },
  { id: "n-2026-12-09-03", added: "2026-12-09", grade: "5級", type: "fill", q: "This pen is ( ).", choices: ["mine", "my", "me", "I"], a: "mine", ja: "このペンは私のものです。", point: "代名詞（所有）", explain: "「私のもの」は mine。my は後ろに名詞が必要（my pen）。" },
  { id: "n-2026-12-09-04", added: "2026-12-09", grade: "5級", type: "fill", q: "We go to school ( ) bus.", choices: ["by", "in", "on", "with"], a: "by", ja: "私たちはバスで学校に行きます。", point: "前置詞（手段）", explain: "乗り物で行くときは by + 乗り物（a や the はつけない）。" },
  { id: "n-2026-12-09-05", added: "2026-12-09", grade: "5級", type: "fill", q: "( ) is your favorite color? — Blue.", choices: ["What", "Who", "Where", "How"], a: "What", ja: "あなたの好きな色は何ですか。— 青です。", point: "疑問詞 what", explain: "「何」をたずねるので What。答えが色（Blue）になっている。" },
  { id: "n-2026-12-09-06", added: "2026-12-09", grade: "5級", type: "order", en: "Can you swim fast?", ja: "あなたは速く泳げますか。", point: "助動詞 can の疑問文", explain: "Can + 主語 + 動詞の原形 ～? の語順。" },
  { id: "n-2026-12-09-07", added: "2026-12-09", grade: "5級", type: "order", en: "The cat is under the table.", ja: "ネコはテーブルの下にいます。", point: "前置詞（場所）", explain: "under は「～の下に」。主語 + is + 場所 の順。" },
  { id: "n-2026-12-09-08", added: "2026-12-09", grade: "5級", type: "order", en: "How many books do you have?", ja: "あなたは本を何冊持っていますか。", point: "疑問詞 how many", explain: "How many + 名詞の複数形 + do you ～? で数をたずねる。" },
  { id: "n-2026-12-09-09", added: "2026-12-09", grade: "5級", type: "order", en: "Please help me with my homework.", ja: "宿題を手伝ってください。", point: "命令文（please）", explain: "Please + 動詞の原形 で始める。help 人 with ～ で「人の～を手伝う」。" },
  { id: "n-2026-12-09-10", added: "2026-12-09", grade: "5級", type: "order", en: "My father does not drink coffee.", ja: "父はコーヒーを飲みません。", point: "一般動詞の否定文（三単現）", explain: "主語が3人称単数なので does not + 動詞の原形。drinks にしない。" },

  { id: "n-2026-12-09-11", added: "2026-12-09", grade: "4級", type: "fill", q: "I was reading a book ( ) my mother came home.", choices: ["when", "if", "because", "but"], a: "when", ja: "母が帰宅したとき、私は本を読んでいました。", point: "接続詞 when", explain: "「～したとき」は when。過去進行形（was reading）と組み合わせてよく使う。" },
  { id: "n-2026-12-09-12", added: "2026-12-09", grade: "4級", type: "fill", q: "I was late for school ( ) I missed the bus.", choices: ["because", "so", "but", "or"], a: "because", ja: "バスに乗り遅れたので、私は学校に遅刻しました。", point: "接続詞 because", explain: "後ろが理由（バスに乗り遅れた）なので because。so は結果の前に置く。" },
  { id: "n-2026-12-09-13", added: "2026-12-09", grade: "4級", type: "fill", q: "The museum is ( ) the bank and the post office.", choices: ["between", "among", "from", "along"], a: "between", ja: "博物館は銀行と郵便局の間にあります。", point: "前置詞 between", explain: "between A and B で「AとBの間に」。3つ以上の間は among。" },
  { id: "n-2026-12-09-14", added: "2026-12-09", grade: "4級", type: "fill", q: "You ( ) not run in the hallway.", choices: ["must", "have", "are", "do"], a: "must", ja: "廊下を走ってはいけません。", point: "助動詞 must not（禁止）", explain: "must not + 動詞の原形 で「～してはいけない」。" },
  { id: "n-2026-12-09-15", added: "2026-12-09", grade: "4級", type: "fill", q: "If it is sunny tomorrow, we ( ) go to the beach.", choices: ["will", "are", "were", "did"], a: "will", ja: "明日晴れたら、私たちは海に行きます。", point: "接続詞 if（条件）", explain: "if の中は現在形（is）、もう一方は未来の will を使う。" },
  { id: "n-2026-12-09-16", added: "2026-12-09", grade: "4級", type: "order", en: "I think that he is right.", ja: "私は彼が正しいと思います。", point: "接続詞 that", explain: "I think that + 主語 + 動詞 で「～だと思う」。that は省略もできる。" },
  { id: "n-2026-12-09-17", added: "2026-12-09", grade: "4級", type: "order", en: "Shall we go shopping after school?", ja: "放課後に買い物に行きませんか。", point: "助動詞 shall（誘い）", explain: "Shall we ～? で「（いっしょに）～しませんか」。" },
  { id: "n-2026-12-09-18", added: "2026-12-09", grade: "4級", type: "order", en: "I have to finish this report by Friday.", ja: "金曜日までにこのレポートを終えなければならない。", point: "have to", explain: "have to + 動詞の原形 で「～しなければならない」。by は「～までに（期限）」。" },
  { id: "n-2026-12-09-19", added: "2026-12-09", grade: "4級", type: "order", en: "Mike is taller than his father.", ja: "マイクはお父さんより背が高い。", point: "比較級", explain: "形容詞 + er + than ～ で「～より…」。" },
  { id: "n-2026-12-09-20", added: "2026-12-09", grade: "4級", type: "order", en: "There are two big parks in our town.", ja: "私たちの町には大きな公園が2つあります。", point: "There are 構文・前置詞 in", explain: "複数のものがあるときは There are。場所は in + 町 を最後に置く。" },

  { id: "n-2026-12-09-21", added: "2026-12-09", grade: "3級", type: "fill", q: "This bag is not as heavy ( ) that one.", choices: ["as", "than", "so", "like"], a: "as", ja: "このかばんはあのかばんほど重くない。", point: "as ～ as の否定", explain: "not as ～ as … で「…ほど～ではない」。" },
  { id: "n-2026-12-09-22", added: "2026-12-09", grade: "3級", type: "fill", q: "Which do you like ( ), summer or winter?", choices: ["better", "good", "best", "well"], a: "better", ja: "夏と冬では、どちらのほうが好きですか。", point: "比較（like better）", explain: "2つを比べて「どちらがより好き」は like ～ better。3つ以上なら best。" },
  { id: "n-2026-12-09-23", added: "2026-12-09", grade: "3級", type: "fill", q: "Please tell me ( ) you were late.", choices: ["why", "what", "which", "who"], a: "why", ja: "なぜ遅れたのか教えてください。", point: "間接疑問文（why）", explain: "理由をたずねるので why。文の中の疑問文は why + 主語 + 動詞 の順。" },
  { id: "n-2026-12-09-24", added: "2026-12-09", grade: "3級", type: "fill", q: "He was so tired ( ) he went to bed early.", choices: ["that", "and", "because", "when"], a: "that", ja: "彼はとても疲れていたので早く寝た。", point: "so ～ that 構文", explain: "so + 形容詞 + that … で「とても～なので…」。" },
  { id: "n-2026-12-09-25", added: "2026-12-09", grade: "3級", type: "fill", q: "I have known her ( ) ten years.", choices: ["for", "since", "during", "from"], a: "for", ja: "私は彼女と10年来の知り合いです。", point: "現在完了（継続）for", explain: "期間（ten years）の前は for。始まった時点の前は since。" },
  { id: "n-2026-12-09-26", added: "2026-12-09", grade: "3級", type: "order", en: "This is the most popular song in Japan.", ja: "これは日本でいちばん人気のある歌です。", point: "最上級（the most）", explain: "長い形容詞は the most + 形容詞。「～の中で」は in + 場所。" },
  { id: "n-2026-12-09-27", added: "2026-12-09", grade: "3級", type: "order", en: "Could you tell me how to get to the station?", ja: "駅への行き方を教えていただけますか。", point: "疑問詞 + to 不定詞", explain: "how to + 動詞の原形 で「～のしかた」。Could you ～? はていねいな依頼。" },
  { id: "n-2026-12-09-28", added: "2026-12-09", grade: "3級", type: "order", en: "I will call you if I have time.", ja: "時間があったら電話します。", point: "接続詞 if", explain: "if の中は未来のことでも現在形（have）を使う。" },
  { id: "n-2026-12-09-29", added: "2026-12-09", grade: "3級", type: "order", en: "Tom runs faster than anyone else in his class.", ja: "トムはクラスのだれよりも速く走る。", point: "比較級 + than anyone else", explain: "比較級 + than anyone else で「ほかのだれよりも」＝最上級と同じ意味。" },
  { id: "n-2026-12-09-30", added: "2026-12-09", grade: "3級", type: "order", en: "Both Ken and Yumi are in the music club.", ja: "ケンとユミの両方が音楽部に入っている。", point: "接続詞 both A and B", explain: "both A and B は「AとBの両方」。主語は複数なので are。" },

  { id: "n-2026-12-09-31", added: "2026-12-09", grade: "準2級", type: "fill", q: "You ( ) have told me earlier.", choices: ["should", "must", "will", "can"], a: "should", ja: "もっと早く言ってくれればよかったのに。", point: "助動詞 should have + 過去分詞", explain: "should have + 過去分詞 で「～すべきだったのに（しなかった）」。" },
  { id: "n-2026-12-09-32", added: "2026-12-09", grade: "準2級", type: "fill", q: "He ( ) be at home. The lights are on.", choices: ["must", "can't", "should", "need"], a: "must", ja: "彼は家にいるにちがいない。明かりがついている。", point: "助動詞 must（推量）", explain: "must be で「～にちがいない」という強い推量。can't be は「～のはずがない」。" },
  { id: "n-2026-12-09-33", added: "2026-12-09", grade: "準2級", type: "fill", q: "I'm looking forward to ( ) you again.", choices: ["seeing", "see", "saw", "be seen"], a: "seeing", ja: "またあなたに会えるのを楽しみにしています。", point: "動名詞（look forward to ～ing）", explain: "look forward to の to は前置詞なので、後ろは動名詞（seeing）。" },
  { id: "n-2026-12-09-34", added: "2026-12-09", grade: "準2級", type: "fill", q: "( ) it was raining, they played soccer.", choices: ["Although", "Because", "Unless", "Since"], a: "Although", ja: "雨が降っていたけれど、彼らはサッカーをした。", point: "接続詞 although（譲歩）", explain: "前後が反対の内容なので「～だけれども」の Although。" },
  { id: "n-2026-12-09-35", added: "2026-12-09", grade: "準2級", type: "fill", q: "I stopped ( ) a picture of the beautiful sunset.", choices: ["to take", "taking", "take", "taken"], a: "to take", ja: "私は美しい夕日の写真を撮るために立ち止まった。", point: "不定詞（目的）stop to ～", explain: "stop to ～ は「～するために止まる」。stop ～ing は「～するのをやめる」。" },
  { id: "n-2026-12-09-36", added: "2026-12-09", grade: "準2級", type: "order", en: "Do you know what time the concert starts?", ja: "コンサートが何時に始まるか知っていますか。", point: "間接疑問文", explain: "what time のあとは 主語 + 動詞（the concert starts）の順。" },
  { id: "n-2026-12-09-37", added: "2026-12-09", grade: "準2級", type: "order", en: "You don't have to bring your lunch tomorrow.", ja: "明日はお弁当を持ってくる必要はありません。", point: "助動詞 don't have to", explain: "don't have to で「～する必要はない」。must not（禁止）とのちがいに注意。" },
  { id: "n-2026-12-09-38", added: "2026-12-09", grade: "準2級", type: "order", en: "It was kind of you to help me.", ja: "手伝ってくれるなんて、あなたは親切ですね。", point: "形式主語 It is ～ of 人 to …", explain: "人の性質（kind）を言うときは for ではなく of 人 を使う。" },
  { id: "n-2026-12-09-39", added: "2026-12-09", grade: "準2級", type: "order", en: "I'm not sure whether he will come or not.", ja: "彼が来るかどうか、私はわからない。", point: "接続詞 whether", explain: "whether ～ or not で「～かどうか」。" },
  { id: "n-2026-12-09-40", added: "2026-12-09", grade: "準2級", type: "order", en: "She decided to study abroad next year.", ja: "彼女は来年留学することに決めた。", point: "不定詞（decide to）", explain: "decide は後ろに to 不定詞をとる（decide studying は誤り）。" },

  { id: "n-2026-12-09-41", added: "2026-12-09", grade: "2級", type: "fill", q: "That is the reason ( ) I quit the job.", choices: ["why", "where", "which", "what"], a: "why", ja: "それが私が仕事を辞めた理由です。", point: "関係副詞 why", explain: "先行詞が reason で、後ろが完全な文なので関係副詞 why。" },
  { id: "n-2026-12-09-42", added: "2026-12-09", grade: "2級", type: "fill", q: "I have a friend ( ) father is a pilot.", choices: ["whose", "who", "which", "that"], a: "whose", ja: "私にはお父さんがパイロットの友だちがいる。", point: "関係代名詞 whose", explain: "「その人の～」と所有を表すときは whose + 名詞。" },
  { id: "n-2026-12-09-43", added: "2026-12-09", grade: "2級", type: "fill", q: "She is used to ( ) up early.", choices: ["getting", "get", "got", "be got"], a: "getting", ja: "彼女は早起きに慣れている。", point: "動名詞（be used to ～ing）", explain: "be used to の to は前置詞なので動名詞。used to + 原形（以前は～した）と区別する。" },
  { id: "n-2026-12-09-44", added: "2026-12-09", grade: "2級", type: "fill", q: "The higher we climbed, the ( ) it became.", choices: ["colder", "cold", "coldest", "more cold"], a: "colder", ja: "高く登るほど、寒くなった。", point: "比較（the 比較級, the 比較級）", explain: "The + 比較級 ～, the + 比較級 … で「～すればするほど…」。cold の比較級は colder。" },
  { id: "n-2026-12-09-45", added: "2026-12-09", grade: "2級", type: "fill", q: "He may ( ) left his umbrella on the train.", choices: ["have", "has", "had", "having"], a: "have", ja: "彼は電車にかさを置き忘れたのかもしれない。", point: "助動詞 may have + 過去分詞", explain: "may have + 過去分詞 で「～したかもしれない」（過去の推量）。" },
  { id: "n-2026-12-09-46", added: "2026-12-09", grade: "2級", type: "order", en: "This is twice as large as my room.", ja: "これは私の部屋の2倍の広さだ。", point: "倍数表現（as ～ as）", explain: "twice / three times + as ～ as で「…の2倍（3倍）～」。" },
  { id: "n-2026-12-09-47", added: "2026-12-09", grade: "2級", type: "order", en: "I found it difficult to answer the question.", ja: "その質問に答えるのは難しいとわかった。", point: "形式目的語 it + to 不定詞", explain: "find it + 形容詞 + to ～ で「～するのは…だとわかる」。it は to 以下を指す。" },
  { id: "n-2026-12-09-48", added: "2026-12-09", grade: "2級", type: "order", en: "That is not what I wanted to say.", ja: "それは私が言いたかったことではない。", point: "関係代名詞 what", explain: "what = the thing(s) which。「～すること・もの」を表す。" },
  { id: "n-2026-12-09-49", added: "2026-12-09", grade: "2級", type: "order", en: "You had better not go out tonight.", ja: "今夜は外出しないほうがいい。", point: "助動詞 had better not", explain: "had better の否定は had better not + 動詞の原形（not の位置に注意）。" },
  { id: "n-2026-12-09-50", added: "2026-12-09", grade: "2級", type: "order", en: "He seems to have been ill last week.", ja: "彼は先週病気だったようだ。", point: "完了不定詞（seem to have + 過去分詞）", explain: "今「～らしい」と思う内容が過去のことなので to have + 過去分詞。" },
];

// 文法の一覧に合流させる（穴埋めは完成文を en に入れる）
for (const it of NEW_QUESTIONS) {
  GRAMMAR.push({ ...it, en: it.en || it.q.replace("( )", it.a) });
}

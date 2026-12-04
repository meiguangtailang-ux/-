// ライティング（和文英訳）データ
// en: 模範解答 / alts: ほかの正解例 / hint: ヒントになる語句
// point: 使う文法 / explain: 解説
const WRITING_DATA = {
  "5級": [
    { ja: "私は毎朝7時に起きます。", en: "I get up at seven every morning.", alts: ["I get up at 7 every morning.", "Every morning I get up at seven.", "I wake up at seven every morning."], hint: "get up / at seven / every morning", point: "一般動詞・前置詞（時）", explain: "時刻の前は at。every morning は文の最後に置くのが自然。" },
    { ja: "彼は犬を2匹飼っています。", en: "He has two dogs.", alts: ["He has 2 dogs."], hint: "has / two dogs", point: "三単現のs", explain: "主語が He なので have ではなく has。dog は複数なので dogs。" },
    { ja: "あなたはギターを弾けますか。", en: "Can you play the guitar?", alts: ["Can you play guitar?"], hint: "Can you / play the guitar", point: "助動詞 can", explain: "Can + 主語 + 動詞の原形 ～? 。楽器には the をつけるのが基本。" },
    { ja: "これはだれのかばんですか。", en: "Whose bag is this?", alts: [], hint: "Whose bag", point: "疑問詞", explain: "Whose + 名詞 で「だれの～」。そのあとは is this? の疑問文の語順。" },
    { ja: "私たちは今、公園でサッカーをしています。", en: "We are playing soccer in the park now.", alts: ["Now we are playing soccer in the park.", "We are playing soccer in the park."], hint: "are playing / in the park", point: "現在進行形", explain: "are + playing で「している」。場所 → 時（now）の順に並べる。" },
    { ja: "私の母は英語の先生です。", en: "My mother is an English teacher.", alts: ["My mom is an English teacher.", "My mother is a teacher of English."], hint: "is / an English teacher", point: "be動詞", explain: "English が母音で始まるので a ではなく an。" },
  ],
  "4級": [
    { ja: "私は昨日、図書館で本を読みました。", en: "I read a book in the library yesterday.", alts: ["I read a book at the library yesterday.", "Yesterday I read a book in the library.", "Yesterday I read a book at the library.", "I read books in the library yesterday."], hint: "read（過去形も read）/ library / yesterday", point: "過去形", explain: "read の過去形はつづりが同じ read（発音は「レッド」）。" },
    { ja: "明日は晴れるでしょう。", en: "It will be sunny tomorrow.", alts: ["Tomorrow it will be sunny.", "It will be fine tomorrow.", "It will be clear tomorrow."], hint: "It will be / sunny", point: "未来（will）", explain: "天気の文は It を主語にする。will のあとは原形 be。" },
    { ja: "私の夢は先生になることです。", en: "My dream is to be a teacher.", alts: ["My dream is to become a teacher."], hint: "My dream is / to be", point: "不定詞（名詞）", explain: "to + 動詞の原形で「～すること」。is のあとに置いて夢の中身を表す。" },
    { ja: "富士山は日本でいちばん高い山です。", en: "Mt. Fuji is the highest mountain in Japan.", alts: ["Mount Fuji is the highest mountain in Japan."], hint: "the highest / in Japan", point: "最上級", explain: "the + 形容詞 est で最上級。「～の中で」は場所・集団なら in。" },
    { ja: "私は音楽を聞くのが好きです。", en: "I like listening to music.", alts: ["I like to listen to music."], hint: "like / listening to", point: "動名詞・不定詞", explain: "like のあとは ing 形でも to 不定詞でもOK。listen のあとには to が必要。" },
    { ja: "雨が降っていたので、私は家にいました。", en: "I stayed home because it was raining.", alts: ["I stayed at home because it was raining.", "Because it was raining, I stayed home.", "Because it was raining, I stayed at home.", "It was raining, so I stayed home.", "It was raining, so I stayed at home."], hint: "stayed home / because", point: "接続詞", explain: "because + 理由。so を使って「雨だった、だから～」とも書ける。" },
  ],
  "3級": [
    { ja: "私は3年間ずっと英語を勉強しています。", en: "I have been studying English for three years.", alts: ["I have studied English for three years.", "I have been studying English for 3 years.", "I have studied English for 3 years."], hint: "have studied / for three years", point: "現在完了（継続）", explain: "過去から今まで続いていることは have + 過去分詞。期間は for。" },
    { ja: "この本は多くの若者に読まれています。", en: "This book is read by many young people.", alts: ["This book is read by a lot of young people."], hint: "is read by", point: "受け身", explain: "be動詞 + 過去分詞 + by ～ で「～によって…される」。" },
    { ja: "私はちょうど宿題を終えたところです。", en: "I have just finished my homework.", alts: ["I have just done my homework."], hint: "have just finished", point: "現在完了（完了）", explain: "just は have と過去分詞の間に置く。" },
    { ja: "公園で走っている少女は私の妹です。", en: "The girl running in the park is my sister.", alts: ["The girl who is running in the park is my sister.", "The girl that is running in the park is my sister."], hint: "The girl running in the park", point: "分詞（後置修飾）", explain: "running in the park が後ろから the girl を説明する。主語が長くなるので、動詞 is を見失わないように。" },
    { ja: "毎日運動することは大切です。", en: "It is important to exercise every day.", alts: ["Exercising every day is important.", "It is important to do exercise every day.", "It is important to get exercise every day.", "To exercise every day is important."], hint: "It is important to", point: "It is ～ to …", explain: "It を仮の主語にして、本当の主語 to ～ を後ろに回す。" },
    { ja: "私はこの機械の使い方を知りません。", en: "I don't know how to use this machine.", alts: ["I do not know how to use this machine."], hint: "how to use", point: "疑問詞 + to", explain: "how to + 動詞の原形で「～のしかた」。" },
  ],
  "準2級": [
    { ja: "もし時間があれば、あなたを手伝うのに。", en: "If I had time, I would help you.", alts: ["I would help you if I had time.", "If I had time, I could help you.", "I could help you if I had time.", "If I had some time, I would help you."], hint: "If I had / I would", point: "仮定法過去", explain: "今の事実（時間がない）と違う想像なので、If + 過去形, would + 原形。" },
    { ja: "私が昨日買った本はとてもおもしろい。", en: "The book I bought yesterday is very interesting.", alts: ["The book that I bought yesterday is very interesting.", "The book which I bought yesterday is very interesting."], hint: "The book (that) I bought", point: "関係代名詞（目的格）", explain: "the book のあとに I bought yesterday を続けて説明する。that / which は省略できる。" },
    { ja: "母は私に部屋を掃除させました。", en: "My mother made me clean my room.", alts: ["My mother made me clean the room.", "My mom made me clean my room.", "My mom made me clean the room."], hint: "made me clean", point: "使役動詞", explain: "make + 人 + 動詞の原形で「（無理に）～させる」。" },
    { ja: "私が駅に着いたとき、電車はすでに出発していた。", en: "When I got to the station, the train had already left.", alts: ["When I arrived at the station, the train had already left.", "The train had already left when I got to the station.", "The train had already left when I arrived at the station."], hint: "had already left", point: "過去完了", explain: "着いた（過去）より前に出発していたので had + 過去分詞。" },
    { ja: "健康のために、私は毎日歩いています。", en: "I walk every day for my health.", alts: ["I walk every day to stay healthy.", "I walk every day to keep healthy.", "For my health, I walk every day."], hint: "for my health / to stay healthy", point: "目的を表す表現", explain: "「～のために」は for + 名詞、または to + 動詞の原形で表せる。" },
    { ja: "その知らせを聞いて、私は驚いた。", en: "I was surprised to hear the news.", alts: ["I was surprised when I heard the news.", "The news surprised me."], hint: "was surprised to hear", point: "不定詞（感情の原因）", explain: "感情の形容詞 + to + 動詞の原形で「～して（感情）」。" },
  ],
  "2級": [
    { ja: "もしもっと早く起きていたら、電車に間に合っただろう。", en: "If I had gotten up earlier, I would have caught the train.", alts: ["If I had got up earlier, I would have caught the train.", "If I had woken up earlier, I would have caught the train.", "I would have caught the train if I had gotten up earlier.", "I would have caught the train if I had got up earlier."], hint: "If I had gotten up / would have caught", point: "仮定法過去完了", explain: "過去の事実と違う想像は If + had + 過去分詞, would have + 過去分詞。" },
    { ja: "スマートフォンのおかげで、私たちはいつでも情報を得ることができる。", en: "Thanks to smartphones, we can get information at any time.", alts: ["Thanks to smartphones, we can get information anytime.", "Smartphones allow us to get information at any time.", "Smartphones enable us to get information at any time.", "Smartphones allow us to get information anytime."], hint: "Thanks to / allow us to", point: "無生物主語・thanks to", explain: "Thanks to ～ で「～のおかげで」。物を主語にして allow / enable 人 to … とも書ける。" },
    { ja: "彼はまるで何でも知っているかのように話す。", en: "He talks as if he knew everything.", alts: ["He speaks as if he knew everything.", "He talks as though he knew everything."], hint: "as if he knew", point: "仮定法（as if）", explain: "as if + 過去形で「（実際は違うが）まるで～かのように」。" },
    { ja: "環境を守ることは私たち全員の責任だ。", en: "Protecting the environment is the responsibility of all of us.", alts: ["It is our responsibility to protect the environment.", "Protecting the environment is our responsibility.", "It is the responsibility of all of us to protect the environment.", "Protecting the environment is everyone's responsibility."], hint: "Protecting the environment / responsibility", point: "動名詞の主語", explain: "動名詞（ing 形）は文の主語になれる。It is ～ to … の形でもよい。" },
    { ja: "練習すればするほど、上手になる。", en: "The more you practice, the better you will become.", alts: ["The more you practice, the better you become.", "The more you practice, the better you get.", "The more you practice, the better you will get."], hint: "The more ～, the better …", point: "the 比較級, the 比較級", explain: "The + 比較級 + 主語 + 動詞, the + 比較級 + 主語 + 動詞。" },
    { ja: "その映画を見て初めて、私はその話の意味がわかった。", en: "It was not until I saw the movie that I understood the meaning of the story.", alts: ["Not until I saw the movie did I understand the meaning of the story.", "I did not understand the meaning of the story until I saw the movie."], hint: "It was not until ～ that …", point: "強調構文", explain: "It was not until ～ that … で「～して初めて…した」。" },
  ],
};

// 1つの配列にまとめ、IDをつける
const WRITING = Object.entries(WRITING_DATA).flatMap(([grade, items]) =>
  items.map((it, i) => ({ ...it, grade, type: "write", id: `w-${grade}-${i}` }))
);

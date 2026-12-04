// 文法問題データ
// fill : 穴埋め。q の「( )」に入る語を choices から選ぶ（a が正解）
// order: 並べ替え。en の単語をバラバラにして並べ直す
// point: 使う文法 / explain: 解説
const GRAMMAR_DATA = {
  "5級": {
    fill: [
      { q: "I ( ) a junior high school student.", choices: ["am", "is", "are", "be"], a: "am", ja: "私は中学生です。", point: "be動詞", explain: "主語が I のときの be動詞は am。he/she/it は is、you/we/they は are。" },
      { q: "Ken ( ) soccer every day.", choices: ["play", "plays", "playing", "is play"], a: "plays", ja: "ケンは毎日サッカーをします。", point: "三単現のs", explain: "主語が3人称単数（Ken）で現在の文なので、動詞に s をつけて plays。" },
      { q: "( ) do you live? — I live in Tokyo.", choices: ["Where", "What", "When", "Who"], a: "Where", ja: "あなたはどこに住んでいますか。— 東京です。", point: "疑問詞", explain: "答えが「場所（in Tokyo）」なので、場所をたずねる Where。" },
      { q: "My sister can ( ) the piano well.", choices: ["play", "plays", "playing", "to play"], a: "play", ja: "姉はピアノを上手に弾けます。", point: "助動詞 can", explain: "can のあとの動詞は、主語が何でも必ず原形（s をつけない）。" },
      { q: "They are ( ) TV now.", choices: ["watch", "watches", "watching", "watched"], a: "watching", ja: "彼らは今テレビを見ています。", point: "現在進行形", explain: "「今～している」は be動詞 + 動詞の ing 形。now が目印。" },
      { q: "( ) is this bag? — It's 3,000 yen.", choices: ["How much", "How many", "How old", "What time"], a: "How much", ja: "このかばんはいくらですか。— 3,000円です。", point: "疑問詞 how", explain: "値段をたずねるときは How much。数は How many、年齢は How old。" },
      { q: "We have lunch ( ) noon.", choices: ["at", "on", "in", "for"], a: "at", ja: "私たちは正午に昼食を食べます。", point: "前置詞（時）", explain: "時刻・時点には at、曜日・日付には on、月・季節・年には in。" },
      { q: "( ) you like dogs? — Yes, I do.", choices: ["Do", "Does", "Are", "Is"], a: "Do", ja: "あなたは犬が好きですか。— はい、好きです。", point: "一般動詞の疑問文", explain: "like は一般動詞なので Do で始める。主語が3人称単数なら Does。" },
      { q: "( ) careful. The road is wet.", choices: ["Be", "Are", "Is", "Do"], a: "Be", ja: "気をつけて。道がぬれています。", point: "命令文", explain: "命令文は動詞の原形で始める。be動詞の原形は Be。" },
      { q: "This is ( ) pen. It's not yours.", choices: ["my", "me", "I", "mine"], a: "my", ja: "これは私のペンです。あなたのではありません。", point: "代名詞", explain: "名詞（pen）の前には「～の」を表す my。mine は「私のもの」で後ろに名詞をつけない。" },
    ],
    order: [
      { en: "Do you like music?", ja: "あなたは音楽が好きですか。", point: "一般動詞の疑問文", explain: "Do + 主語 + 動詞の原形 ～? の語順。" },
      { en: "My brother is a tennis player.", ja: "私の兄はテニス選手です。", point: "be動詞", explain: "主語 + is + 名詞 で「～は…です」。" },
      { en: "She can swim very fast.", ja: "彼女はとても速く泳ぐことができます。", point: "助動詞 can", explain: "主語 + can + 動詞の原形。very fast は動詞のあとに置く。" },
      { en: "What time do you get up?", ja: "あなたは何時に起きますか。", point: "疑問詞", explain: "What time を文の最初に置き、そのあとは疑問文の語順（do you ～）。" },
      { en: "Please open the window.", ja: "窓を開けてください。", point: "命令文", explain: "Please + 動詞の原形 ～ でていねいな命令文。" },
      { en: "I am reading a book now.", ja: "私は今、本を読んでいます。", point: "現在進行形", explain: "am + reading（ing 形）で「読んでいる」。" },
      { en: "How many cats do you have?", ja: "あなたはネコを何匹飼っていますか。", point: "疑問詞 how", explain: "How many + 複数名詞 を最初に置き、そのあとは疑問文の語順。" },
      { en: "He does not eat breakfast.", ja: "彼は朝食を食べません。", point: "三単現のs", explain: "主語が3人称単数の否定文は does not + 動詞の原形（eats にしない）。" },
    ],
  },
  "4級": {
    fill: [
      { q: "I ( ) to Kyoto last summer.", choices: ["go", "went", "going", "goes"], a: "went", ja: "私は去年の夏、京都へ行きました。", point: "過去形", explain: "last summer があるので過去形。go の過去形は不規則に変化して went。" },
      { q: "It will ( ) rainy tomorrow.", choices: ["is", "be", "being", "was"], a: "be", ja: "明日は雨でしょう。", point: "未来（will）", explain: "will のあとは動詞の原形。is の原形は be。" },
      { q: "Tom is ( ) than his father.", choices: ["tall", "taller", "tallest", "more tall"], a: "taller", ja: "トムはお父さんより背が高い。", point: "比較級", explain: "than があるので比較級。tall は er をつけて taller。" },
      { q: "I enjoyed ( ) with my friends.", choices: ["talk", "to talk", "talking", "talked"], a: "talking", ja: "私は友だちと話すのを楽しみました。", point: "動名詞", explain: "enjoy のあとは ing 形（動名詞）。to talk は使えない。" },
      { q: "There ( ) many books on the desk.", choices: ["is", "are", "be", "was"], a: "are", ja: "机の上にたくさんの本があります。", point: "There is / are", explain: "後ろの名詞（many books）が複数なので are。" },
      { q: "You ( ) do your homework before dinner.", choices: ["must", "are", "does", "has"], a: "must", ja: "夕食の前に宿題をしなければいけません。", point: "助動詞 must", explain: "must + 動詞の原形で「～しなければならない」。" },
      { q: "I went to the store ( ) buy some milk.", choices: ["to", "for", "with", "at"], a: "to", ja: "私は牛乳を買うために店へ行きました。", point: "不定詞（目的）", explain: "to + 動詞の原形で「～するために」。" },
      { q: "I was ( ) a bath when you called me.", choices: ["take", "took", "taking", "takes"], a: "taking", ja: "あなたが電話してきたとき、私はお風呂に入っていました。", point: "過去進行形", explain: "was / were + ing 形で「（そのとき）～していた」。" },
      { q: "This flower is the most ( ) of all.", choices: ["beautiful", "beautifuler", "beautifulest", "more beautiful"], a: "beautiful", ja: "この花はすべての中でいちばん美しい。", point: "最上級", explain: "長い単語の最上級は the most + 原級。most のあとはそのままの形。" },
      { q: "Please call me ( ) you get home.", choices: ["when", "but", "or", "so"], a: "when", ja: "家に着いたら電話してください。", point: "接続詞", explain: "when は「～するとき」。文と文をつなぐ。" },
    ],
    order: [
      { en: "I am going to visit my grandmother.", ja: "私は祖母を訪ねるつもりです。", point: "未来（be going to）", explain: "be going to + 動詞の原形で「～するつもり」。" },
      { en: "This is the most interesting book.", ja: "これはいちばんおもしろい本です。", point: "最上級", explain: "the most + 形容詞 + 名詞 の順。" },
      { en: "He wants to be a doctor.", ja: "彼は医者になりたいと思っています。", point: "不定詞（名詞）", explain: "want to + 動詞の原形で「～したい」。" },
      { en: "I have to clean my room.", ja: "私は部屋をそうじしなければなりません。", point: "have to", explain: "have to + 動詞の原形で「～しなければならない」。" },
      { en: "I was busy because I had a test.", ja: "テストがあったので、私は忙しかった。", point: "接続詞", explain: "because + 理由の文。結果の文を先に書く。" },
      { en: "Were you watching TV at that time?", ja: "あなたはそのときテレビを見ていましたか。", point: "過去進行形", explain: "過去進行形の疑問文は Were / Was を主語の前に出す。" },
      { en: "There is a park near my house.", ja: "私の家の近くに公園があります。", point: "There is / are", explain: "There is + 単数名詞 + 場所 の順。" },
      { en: "My bag is bigger than yours.", ja: "私のかばんはあなたのより大きい。", point: "比較級", explain: "比較級 + than ～ で「～より…」。big は g を重ねて bigger。" },
    ],
  },
  "3級": {
    fill: [
      { q: "I have ( ) to Hokkaido twice.", choices: ["be", "been", "went", "going"], a: "been", ja: "私は北海道に2回行ったことがあります。", point: "現在完了（経験）", explain: "have been to ～ で「～へ行ったことがある」。twice が経験の目印。" },
      { q: "This temple was ( ) 500 years ago.", choices: ["build", "built", "building", "builds"], a: "built", ja: "この寺は500年前に建てられました。", point: "受け身", explain: "be動詞 + 過去分詞で「～される」。build の過去分詞は built。" },
      { q: "I have a friend ( ) lives in Canada.", choices: ["who", "which", "what", "where"], a: "who", ja: "私にはカナダに住んでいる友だちがいます。", point: "関係代名詞", explain: "前の名詞（a friend）が人なので who。物なら which。" },
      { q: "Do you know where ( )?", choices: ["he lives", "does he live", "he live", "lives he"], a: "he lives", ja: "彼がどこに住んでいるか知っていますか。", point: "間接疑問", explain: "文の中に入った疑問文は「疑問詞 + 主語 + 動詞」のふつうの語順。" },
      { q: "It is important ( ) us to study English.", choices: ["for", "of", "to", "with"], a: "for", ja: "私たちにとって英語を勉強することは大切です。", point: "It is ～ for A to …", explain: "It is ～ for 人 to + 動詞の原形で「（人）にとって…することは～だ」。" },
      { q: "The boy ( ) under the tree is my brother.", choices: ["sit", "sits", "sitting", "sat"], a: "sitting", ja: "木の下にすわっている男の子は私の弟です。", point: "分詞（後置修飾）", explain: "ing 形が後ろから名詞を説明して「～している…」。" },
      { q: "My mother wants me ( ) a doctor.", choices: ["become", "to become", "becoming", "became"], a: "to become", ja: "母は私に医者になってほしいと思っています。", point: "want 人 to …", explain: "want + 人 + to + 動詞の原形で「（人）に～してほしい」。" },
      { q: "I have lived here ( ) 2015.", choices: ["since", "for", "from", "during"], a: "since", ja: "私は2015年からここに住んでいます。", point: "現在完了（継続）", explain: "始まった時点には since、期間（3年間など）には for。" },
      { q: "The letter ( ) by Mary was long.", choices: ["write", "wrote", "written", "writing"], a: "written", ja: "メアリーが書いた手紙は長かった。", point: "分詞（後置修飾）", explain: "過去分詞が後ろから名詞を説明して「～された…」。" },
      { q: "I don't know what ( ) next.", choices: ["to do", "doing", "do", "did"], a: "to do", ja: "次に何をすればよいかわかりません。", point: "疑問詞 + to", explain: "what to do で「何をすればよいか」。how to なら「～のしかた」。" },
    ],
    order: [
      { en: "Have you ever seen a koala?", ja: "あなたは今までにコアラを見たことがありますか。", point: "現在完了（経験）", explain: "Have + 主語 + ever + 過去分詞 ～? で経験をたずねる。" },
      { en: "English is spoken in many countries.", ja: "英語は多くの国で話されています。", point: "受け身", explain: "is + spoken（過去分詞）で「話されている」。" },
      { en: "This is the picture I took in Nara.", ja: "これは私が奈良で撮った写真です。", point: "関係代名詞（省略）", explain: "the picture のあとに「主語 + 動詞」を続けて名詞を説明できる（that / which の省略）。" },
      { en: "Please tell me how to use this machine.", ja: "この機械の使い方を教えてください。", point: "疑問詞 + to", explain: "tell + 人 + how to ～ で「（人）に～のしかたを教える」。" },
      { en: "This bag is as big as that one.", ja: "このかばんはあのかばんと同じくらいの大きさです。", point: "as ～ as", explain: "as + 形容詞の原級 + as で「…と同じくらい～」。" },
      { en: "The news made me happy.", ja: "その知らせは私を幸せにしました。", point: "make A B", explain: "make + 人 + 形容詞で「（人）を～にする」。" },
      { en: "I have already finished my homework.", ja: "私はもう宿題を終えました。", point: "現在完了（完了）", explain: "have + already + 過去分詞で「もう～した」。" },
      { en: "Do you know who made this cake?", ja: "だれがこのケーキを作ったか知っていますか。", point: "間接疑問", explain: "who が主語なので who + 動詞 の順がそのまま入る。" },
    ],
  },
  "準2級": {
    fill: [
      { q: "If I ( ) rich, I would travel around the world.", choices: ["am", "were", "will be", "have been"], a: "were", ja: "もし私がお金持ちなら、世界中を旅するのに。", point: "仮定法過去", explain: "現在の事実と違う想像は If + 過去形, would + 原形。be動詞は主語に関係なく were がふつう。" },
      { q: "This is the town ( ) I was born.", choices: ["which", "where", "when", "what"], a: "where", ja: "ここは私が生まれた町です。", point: "関係副詞", explain: "場所（the town）を説明し、後ろの文が完全（I was born）なので where。" },
      { q: "My father let me ( ) his car.", choices: ["use", "to use", "using", "used"], a: "use", ja: "父は私に車を使わせてくれました。", point: "使役動詞", explain: "let + 人 + 動詞の原形で「（人）に～させてあげる」。to はつけない。" },
      { q: "When I arrived at the station, the train ( ) already left.", choices: ["has", "had", "have", "was"], a: "had", ja: "私が駅に着いたとき、電車はもう出発していた。", point: "過去完了", explain: "過去のある時点（arrived）までに完了していたことは had + 過去分詞。" },
      { q: "( ) you need is a good rest.", choices: ["What", "That", "Which", "It"], a: "What", ja: "あなたに必要なのは十分な休息です。", point: "関係代名詞 what", explain: "what は「～すること・もの」の意味で、それ自体が名詞のかたまりを作る。" },
      { q: "This box is too heavy for me ( ) carry.", choices: ["to", "for", "that", "so"], a: "to", ja: "この箱は重すぎて私には運べません。", point: "too ～ to …", explain: "too + 形容詞 + to + 動詞の原形で「～すぎて…できない」。" },
      { q: "I heard someone ( ) my name.", choices: ["call", "to call", "called", "calls"], a: "call", ja: "だれかが私の名前を呼ぶのが聞こえた。", point: "知覚動詞", explain: "hear / see + 人 + 動詞の原形（または ing 形）で「～が…するのが聞こえる/見える」。" },
      { q: "You should have ( ) the doctor earlier.", choices: ["see", "saw", "seen", "seeing"], a: "seen", ja: "もっと早く医者に診てもらうべきだったのに。", point: "助動詞 + have + 過去分詞", explain: "should have + 過去分詞で「～すべきだったのに（しなかった）」。" },
      { q: "It has been raining ( ) three days.", choices: ["for", "since", "during", "while"], a: "for", ja: "3日間ずっと雨が降り続いています。", point: "現在完了進行形", explain: "期間を表すときは for。three days は期間。" },
      { q: "I'm looking forward to ( ) you.", choices: ["see", "seeing", "saw", "be seen"], a: "seeing", ja: "あなたに会えるのを楽しみにしています。", point: "動名詞", explain: "look forward to の to は前置詞なので、後ろは ing 形。" },
    ],
    order: [
      { en: "I wish I could speak French.", ja: "フランス語を話せたらいいのに。", point: "仮定法（I wish）", explain: "I wish + 主語 + 過去形（could など）で、今かなわない願いを表す。" },
      { en: "She was so tired that she went to bed early.", ja: "彼女はとても疲れていたので早く寝ました。", point: "so ～ that …", explain: "so + 形容詞 + that + 文で「とても～なので…」。" },
      { en: "I had my bike repaired yesterday.", ja: "私は昨日、自転車を修理してもらいました。", point: "使役動詞", explain: "have + 物 + 過去分詞で「（物）を～してもらう」。" },
      { en: "This is the reason why I was late.", ja: "これが私が遅れた理由です。", point: "関係副詞", explain: "the reason why + 文で「～する理由」。" },
      { en: "It has been raining since this morning.", ja: "今朝からずっと雨が降っています。", point: "現在完了進行形", explain: "have / has been + ing 形で「（今まで）ずっと～し続けている」。" },
      { en: "Not knowing what to say, I kept silent.", ja: "何を言えばよいかわからなかったので、私は黙っていた。", point: "分詞構文", explain: "ing 形で文を始めて「～なので」。否定は not を ing の前に置く。" },
      { en: "This book is easy enough for children to read.", ja: "この本は子どもが読めるくらい簡単です。", point: "enough to …", explain: "形容詞 + enough + for 人 + to …で「（人）が…できるほど～」。" },
      { en: "I don't know what he wants.", ja: "彼が何をほしがっているかわかりません。", point: "間接疑問", explain: "what + 主語 + 動詞（he wants）のふつうの語順。" },
    ],
  },
  "2級": {
    fill: [
      { q: "If I had studied harder, I ( ) the exam.", choices: ["would pass", "would have passed", "will pass", "had passed"], a: "would have passed", ja: "もっと勉強していたら、試験に合格していただろう。", point: "仮定法過去完了", explain: "過去の事実と違う想像は If + had + 過去分詞, would have + 過去分詞。" },
      { q: "It was Ken ( ) broke the window.", choices: ["who", "which", "what", "whom"], a: "who", ja: "窓を割ったのはケンだった。", point: "強調構文", explain: "It was ～ that / who … で「…したのは～だ」。人なら who も使える。" },
      { q: "Never ( ) such a beautiful sunset.", choices: ["I have seen", "have I seen", "I saw", "did I saw"], a: "have I seen", ja: "こんなに美しい夕日は見たことがない。", point: "倒置", explain: "Never など否定の語を文頭に出すと、後ろが疑問文の語順になる。" },
      { q: "( ) hard you try, you can't finish it in a day.", choices: ["However", "Whatever", "Whenever", "Although"], a: "However", ja: "どんなにがんばっても、1日では終わらない。", point: "譲歩（however）", explain: "However + 形容詞・副詞 + 主語 + 動詞で「どんなに～しても」。" },
      { q: "He was sitting with his eyes ( ).", choices: ["close", "closing", "closed", "to close"], a: "closed", ja: "彼は目を閉じてすわっていた。", point: "付帯状況の with", explain: "with + 名詞 + 過去分詞で「～が…された状態で」。目は「閉じられる」ので closed。" },
      { q: "The ( ) you practice, the better you will become.", choices: ["much", "more", "most", "many"], a: "more", ja: "練習すればするほど、上手になる。", point: "the 比較級, the 比較級", explain: "The + 比較級 ～, the + 比較級 … で「～すればするほど…」。" },
      { q: "She talks as if she ( ) everything.", choices: ["knows", "knew", "has known", "will know"], a: "knew", ja: "彼女はまるで何でも知っているかのように話す。", point: "仮定法（as if）", explain: "as if + 過去形で「まるで～であるかのように」（実際はそうではない）。" },
      { q: "( ) your help, I could not have finished the work.", choices: ["Without", "With", "Unless", "Except"], a: "Without", ja: "あなたの助けがなければ、仕事を終えられなかった。", point: "仮定法（without）", explain: "Without ～ で「～がなければ」。If it had not been for ～ と同じ意味。" },
      { q: "I visited Kyoto, ( ) is famous for its old temples.", choices: ["which", "that", "where", "what"], a: "which", ja: "私は京都を訪れたが、そこは古い寺で有名だ。", point: "関係代名詞（非制限用法）", explain: "カンマのあとで補足説明するときは which（that は使えない）。後ろに主語がないので where ではない。" },
      { q: "It is high time you ( ) to bed.", choices: ["go", "went", "will go", "have gone"], a: "went", ja: "もう寝る時間ですよ。", point: "仮定法（It is time）", explain: "It is (high) time + 主語 + 過去形で「もう～してもよいころだ」。" },
    ],
    order: [
      { en: "I wish I had listened to his advice.", ja: "彼の助言を聞いておけばよかった。", point: "仮定法（I wish）", explain: "I wish + had + 過去分詞で、過去にしなかったことへの後悔。" },
      { en: "It was not until yesterday that I knew the truth.", ja: "昨日になって初めて私は真実を知った。", point: "強調構文", explain: "It was not until ～ that … で「～になって初めて…した」。" },
      { en: "Having finished my homework, I went out.", ja: "宿題を終えてから、私は出かけた。", point: "分詞構文", explain: "Having + 過去分詞で、主な文より前に起きたことを表す。" },
      { en: "He may well be angry with you.", ja: "彼があなたに怒るのももっともだ。", point: "助動詞の慣用表現", explain: "may well + 動詞の原形で「～するのももっともだ／たぶん～だろう」。" },
      { en: "She has two sons, who are both doctors.", ja: "彼女には息子が2人いて、2人とも医者だ。", point: "関係代名詞（非制限用法）", explain: "カンマ + who で前の名詞に説明を付け足す。" },
      { en: "No other student in my class is taller than Ken.", ja: "私のクラスでケンより背の高い生徒はいない。", point: "比較（最上級の意味）", explain: "No other + 単数名詞 ～ 比較級 than … で「…ほど～なものはない」＝最上級の意味。" },
      { en: "Little did I know that he was sick.", ja: "彼が病気だとは少しも知らなかった。", point: "倒置", explain: "Little を文頭に出すと did I know のように疑問文の語順になる。" },
      { en: "The problem is too difficult for me to solve.", ja: "その問題は難しすぎて私には解けない。", point: "too ～ to …", explain: "too + 形容詞 + for 人 + to …で「～すぎて（人）は…できない」。" },
    ],
  },
};

// 1つの配列にまとめ、IDをつける
const GRAMMAR = Object.entries(GRAMMAR_DATA).flatMap(([grade, types]) =>
  Object.entries(types).flatMap(([type, items]) =>
    items.map((it, i) => ({
      ...it, grade, type, id: `g-${grade}-${type}-${i}`,
      en: it.en || it.q.replace("( )", it.a), // 穴埋めは完成文を en に入れる
    }))
  )
);

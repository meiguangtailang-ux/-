// 意見を書く問題（英検の英作文形式）
// question: 英語の質問 / ja: 質問の訳 / min〜max: 目安の語数
// model: 模範解答 / modelJa: 模範解答の訳 / phrases: 使える表現
const OPINION_RULES = {
  "3級": { min: 25, max: 35, guide: "自分の意見 → 理由を2つ（First, … Second, …）" },
  "準2級": { min: 50, max: 60, guide: "意見 → 理由1（＋説明）→ 理由2（＋説明）→ まとめ" },
  "2級": { min: 80, max: 100, guide: "意見 → 理由1（＋具体例）→ 理由2（＋具体例）→ まとめ（For these reasons, …）" },
};

const OPINION_DATA = {
  "3級": [
    {
      question: "Which do you like better, summer or winter?",
      ja: "あなたは夏と冬のどちらが好きですか。",
      model: "I like summer better than winter. First, I can swim in the sea with my friends. Second, summer vacation is long, so I can travel with my family.",
      modelJa: "私は冬より夏のほうが好きです。第一に、友だちと海で泳ぐことができます。第二に、夏休みは長いので家族と旅行ができます。",
      phrases: ["I like A better than B.", "First, …", "Second, …", "so …（だから）"],
    },
    {
      question: "What do you want to do this weekend?",
      ja: "あなたは今週末に何をしたいですか。",
      model: "I want to go to the library this weekend. I have two reasons. First, I like reading books. Second, I want to study for my math test there.",
      modelJa: "私は今週末に図書館へ行きたいです。理由は2つあります。第一に、本を読むのが好きです。第二に、そこで数学のテストの勉強をしたいです。",
      phrases: ["I want to …", "I have two reasons.", "First, …", "Second, …"],
    },
    {
      question: "Do you like to eat at home or at restaurants?",
      ja: "あなたは家で食べるのとレストランで食べるのでは、どちらが好きですか。",
      model: "I like to eat at home. First, my mother is a very good cook, and her food is healthy. Second, I can relax and talk with my family at home.",
      modelJa: "私は家で食べるのが好きです。第一に、母はとても料理が上手で、母の料理は健康的です。第二に、家ではくつろいで家族と話すことができます。",
      phrases: ["I like to …", "First, …", "Second, …", "I can …"],
    },
    {
      question: "What is your favorite subject at school?",
      ja: "あなたの学校で好きな教科は何ですか。",
      model: "My favorite subject is English. First, I want to talk with people from other countries. Second, our English teacher is kind, and her classes are fun.",
      modelJa: "私の好きな教科は英語です。第一に、外国の人と話したいからです。第二に、英語の先生は親切で、授業が楽しいからです。",
      phrases: ["My favorite … is …", "First, …", "Second, …", "I want to …"],
    },
    {
      question: "Which do you like better, reading books or watching movies?",
      ja: "あなたは本を読むのと映画を見るのでは、どちらが好きですか。",
      model: "I like reading books better. First, I can read books anywhere, for example, on the train. Second, books often tell me more about the characters' feelings than movies.",
      modelJa: "私は本を読むほうが好きです。第一に、本は電車の中など、どこでも読めます。第二に、本は映画よりも登場人物の気持ちをくわしく教えてくれることが多いです。",
      phrases: ["I like A better.","for example, …","First, …","Second, …"],
    },
    {
      question: "Do you want to live in a big city in the future?",
      ja: "あなたは将来、大都市に住みたいですか。",
      model: "Yes, I do. First, there are many stores and restaurants in big cities. Second, trains and buses are very convenient, so I can go to many places easily.",
      modelJa: "はい、住みたいです。第一に、大都市にはたくさんの店やレストランがあります。第二に、電車やバスがとても便利なので、いろいろな場所へ簡単に行けます。",
      phrases: ["Yes, I do. / No, I don't.","First, …","Second, …","so …"],
    },
  ],
  "準2級": [
    {
      question: "Do you think it is good for students to have part-time jobs?",
      ja: "学生がアルバイトをするのはよいことだと思いますか。",
      model: "I think it is good for students to have part-time jobs. First, they can learn how to work with other people. This experience will help them in the future. Second, they can understand how hard it is to earn money. As a result, they will use money more carefully. For these reasons, I think it is a good idea.",
      modelJa: "学生がアルバイトをするのはよいことだと思います。第一に、ほかの人といっしょに働く方法を学べます。この経験は将来役に立つでしょう。第二に、お金をかせぐことがどれほど大変かがわかります。その結果、お金をもっと大切に使うようになるでしょう。これらの理由から、よいことだと思います。",
      phrases: ["I think (that) …", "First, …", "This will help them …", "Second, …", "As a result, …"],
    },
    {
      question: "Do you think people should read paper books instead of e-books?",
      ja: "人々は電子書籍ではなく紙の本を読むべきだと思いますか。",
      model: "I do not think so. First, e-books are easy to carry. People can keep hundreds of books on one small device and read them anywhere. Second, e-books are often cheaper than paper books. Also, people can buy them online at any time, so they save time and money. For these reasons, I think e-books are better.",
      modelJa: "私はそうは思いません。第一に、電子書籍は持ち運びが簡単です。小さな端末1つに何百冊も入れて、どこでも読むことができます。第二に、電子書籍は紙の本より安いことが多いです。また、いつでもオンラインで買えるので、時間とお金を節約できます。これらの理由から、電子書籍のほうがよいと思います。",
      phrases: ["I do not think so.", "First, …", "Second, …", "Also, …", "so …"],
    },
    {
      question: "Do you think more people will use bicycles in the future?",
      ja: "将来、もっと多くの人が自転車を使うようになると思いますか。",
      model: "Yes, I think so. First, riding a bicycle is good for our health. Many people want to exercise more, so they will choose bicycles for short trips. Second, bicycles do not produce any gas. People are becoming more interested in protecting the environment, so more people will use them. Bicycles will become more popular.",
      modelJa: "はい、そう思います。第一に、自転車に乗ることは健康によいです。多くの人がもっと運動したいと思っているので、短い移動には自転車を選ぶでしょう。第二に、自転車は排気ガスを出しません。人々は環境を守ることにますます関心を持つようになっているので、もっと多くの人が自転車を使うでしょう。自転車はもっと人気になるでしょう。",
      phrases: ["Yes, I think so.", "First, …", "Second, …", "be interested in …"],
    },
    {
      question: "Is it a good idea for schools to have longer summer vacations?",
      ja: "学校の夏休みをもっと長くするのはよい考えですか。",
      model: "I think it is a good idea. First, students can have more time for activities outside school. For example, they can do volunteer work or join summer camps. Second, it is very hot in summer these days. Staying home is safer for students than going to school in the heat.",
      modelJa: "よい考えだと思います。第一に、生徒は学校の外での活動にもっと時間を使えます。たとえば、ボランティアをしたりサマーキャンプに参加したりできます。第二に、最近の夏はとても暑いです。暑い中学校へ行くより、家にいるほうが生徒にとって安全です。",
      phrases: ["I think it is a good idea.", "For example, …", "these days", "A is safer than B."],
    },
    {
      question: "Do you think it is better for people to live in the countryside than in cities?",
      ja: "人々は都市より田舎に住むほうがよいと思いますか。",
      model: "Yes, I think so. First, the air and water are cleaner in the countryside. People can live a healthier life there. Second, houses are cheaper and bigger than in cities. Families can have more space for their children to play. For these reasons, I think living in the countryside is better.",
      modelJa: "はい、そう思います。第一に、田舎は空気や水がきれいです。人々はより健康的な生活を送れます。第二に、家が都市より安くて広いです。家族は子どもが遊ぶための広い場所を持てます。これらの理由から、田舎に住むほうがよいと思います。",
      phrases: ["Yes, I think so.","A is cleaner than B.","First, …","Second, …","For these reasons, …"],
    },
    {
      question: "Should students learn how to cook at school?",
      ja: "生徒は学校で料理のしかたを学ぶべきですか。",
      model: "I think students should learn how to cook at school. First, cooking is a skill they will need when they live alone in the future. Second, they can learn about healthy food while they cook. This knowledge will help them choose good meals every day. For these reasons, I think it is a good idea.",
      modelJa: "生徒は学校で料理のしかたを学ぶべきだと思います。第一に、料理は将来ひとり暮らしをするときに必要な技術です。第二に、料理をしながら健康的な食べ物について学べます。この知識は毎日よい食事を選ぶのに役立つでしょう。これらの理由から、よい考えだと思います。",
      phrases: ["I think … should …","a skill they will need","while …","This knowledge will help …"],
    },
  ],
  "2級": [
    {
      question: "Some people say that more companies should allow their workers to work from home. Do you agree with this opinion?",
      ja: "もっと多くの会社が従業員の在宅勤務を認めるべきだと言う人がいます。あなたはこの意見に賛成ですか。",
      model: "I agree with this opinion. First, working from home saves a lot of time. Workers do not have to spend hours on crowded trains every day, so they can use that time to rest or to be with their families. This also helps them reduce stress. Second, companies can reduce their costs. For example, they do not need large offices or have to pay for their workers' transportation. For these reasons, I believe more companies should allow their workers to work from home.",
      modelJa: "私はこの意見に賛成です。第一に、在宅勤務は多くの時間を節約します。従業員は毎日混んだ電車で何時間も過ごす必要がないので、その時間を休んだり家族と過ごしたりするのに使えます。これはストレスを減らすことにも役立ちます。第二に、会社は費用を減らせます。たとえば、大きなオフィスも必要なく、従業員の交通費を払う必要もありません。これらの理由から、もっと多くの会社が在宅勤務を認めるべきだと思います。",
      phrases: ["I agree with this opinion.", "First, …", "For example, …", "For these reasons, I believe …"],
    },
    {
      question: "Do you think that Japan should accept more people from other countries to work?",
      ja: "日本は働く外国人をもっと受け入れるべきだと思いますか。",
      model: "I think Japan should accept more workers from other countries. First, the number of young people in Japan is decreasing. Many companies, especially in farming and nursing care, cannot find enough workers, so foreign workers can help solve this problem. Second, people from different cultures can bring new ideas. Working together with them will help Japanese companies develop new products and services. Such diversity is necessary to compete in the global economy. Therefore, accepting more foreign workers is important for Japan's future.",
      modelJa: "日本は外国からの労働者をもっと受け入れるべきだと思います。第一に、日本では若者の数が減っています。特に農業や介護の分野では多くの会社が十分な働き手を見つけられないので、外国人労働者がこの問題の解決に役立ちます。第二に、異なる文化の人々は新しい考えをもたらします。彼らといっしょに働くことは、日本の会社が新しい製品やサービスを生み出す助けになるでしょう。このような多様性は世界経済で競争するために必要です。したがって、外国人労働者をもっと受け入れることは日本の将来にとって大切です。",
      phrases: ["I think … should …", "the number of … is decreasing", "especially …", "Therefore, …"],
    },
    {
      question: "Do you think people will use cash less in the future?",
      ja: "将来、人々は現金をあまり使わなくなると思いますか。",
      model: "Yes, I think people will use cash less in the future. First, paying with smartphones is very convenient. People do not need to carry a wallet, and they can pay quickly at stores and on trains. Also, they can easily check how much money they have spent. Second, it is safer than carrying cash. If people lose their smartphones, they can stop the payment service, but lost cash is usually not returned. For these reasons, I believe cashless payment will become more common in the future.",
      modelJa: "はい、将来人々は現金をあまり使わなくなると思います。第一に、スマートフォンでの支払いはとても便利です。財布を持ち歩く必要がなく、店や電車ですばやく支払えます。また、いくら使ったかを簡単に確認できます。第二に、現金を持ち歩くより安全です。スマートフォンをなくしても支払いサービスを止められますが、なくした現金はふつう戻ってきません。これらの理由から、将来キャッシュレス決済はもっと一般的になると思います。",
      phrases: ["Yes, I think …", "convenient", "It is safer than …", "For these reasons, …"],
    },
    {
      question: "Should high school students be required to do volunteer work?",
      ja: "高校生はボランティア活動を義務づけられるべきですか。",
      model: "I think high school students should be required to do volunteer work. First, volunteer work gives students a chance to learn about society. For example, by helping elderly people or cleaning parks, they can understand the problems in their community. Through these experiences, they can also feel how happy it is to help others. Second, students can develop important skills such as communication and teamwork. These skills will be useful when they go to university or start working. For these reasons, I believe volunteer work should be required.",
      modelJa: "高校生はボランティア活動を義務づけられるべきだと思います。第一に、ボランティア活動は生徒に社会について学ぶ機会を与えます。たとえば、高齢者を手伝ったり公園を掃除したりすることで、地域の問題を理解できます。こうした経験を通して、人を助ける喜びも感じられます。第二に、生徒はコミュニケーションやチームワークのような大切な能力を伸ばせます。これらの能力は大学へ行ったり働き始めたりするときに役立つでしょう。これらの理由から、ボランティア活動は義務にするべきだと思います。",
      phrases: ["should be required to …", "gives … a chance to …", "such as …", "These skills will be useful …"],
    },
    {
      question: "Do you think that people will travel to space for vacations in the future?",
      ja: "将来、人々は休暇で宇宙旅行をするようになると思いますか。",
      model: "I think people will travel to space for vacations in the future. First, technology is developing very quickly. Some private companies have already sent ordinary people into space, and the cost of space travel is likely to go down. Second, many people want to have special experiences that they cannot have on Earth. Seeing our planet from space would be an unforgettable memory. Many people would pay a lot of money for such an experience. For these reasons, I believe space travel will become a popular way to spend a vacation.",
      modelJa: "将来、人々は休暇で宇宙旅行をするようになると思います。第一に、技術がとても速く発展しています。いくつかの民間企業はすでに一般の人を宇宙へ送っており、宇宙旅行の費用は下がりそうです。第二に、多くの人は地球ではできない特別な経験をしたいと思っています。宇宙から地球を見ることは忘れられない思い出になるでしょう。多くの人がそのような経験に大金を払うでしょう。これらの理由から、宇宙旅行は休暇の過ごし方として人気になると思います。",
      phrases: ["is likely to …","experiences that …","would be …","For these reasons, I believe …"],
    },
    {
      question: "Some people say that students should use tablets instead of paper textbooks. Do you agree with this opinion?",
      ja: "生徒は紙の教科書の代わりにタブレットを使うべきだと言う人がいます。あなたはこの意見に賛成ですか。",
      model: "I disagree with this opinion. First, looking at a screen for a long time is bad for students' eyes. Many students already use smartphones a lot at home, so they should rest their eyes at school. Using tablets all day may also make them feel tired. Second, it is easier to remember information when we read it on paper. Students can also write notes directly in their textbooks and review them later. For these reasons, I think paper textbooks are better for students.",
      modelJa: "私はこの意見に反対です。第一に、長時間画面を見ることは生徒の目に悪いです。多くの生徒はすでに家でスマートフォンをたくさん使っているので、学校では目を休めるべきです。一日中タブレットを使うと疲れてしまうこともあります。第二に、紙で読むほうが情報を覚えやすいです。生徒は教科書に直接メモを書き込み、あとで復習することもできます。これらの理由から、紙の教科書のほうが生徒にとってよいと思います。",
      phrases: ["I disagree with this opinion.","is bad for …","it is easier to …","For these reasons, I think …"],
    },
  ],
};

// 1つの配列にまとめ、IDをつける
const OPINION = Object.entries(OPINION_DATA).flatMap(([grade, items]) =>
  items.map((it, i) => ({ ...it, grade, type: "opinion", id: `o-${grade}-${i}`, en: it.model, point: "意見を書く問題" }))
);

// 英語の語数を数える
const countWords = (text) => (text.trim().match(/[A-Za-z0-9'’-]+/g) || []).length;

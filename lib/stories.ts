export type StoryCategory = "story" | "news" | "song";

export interface ParallelLine {
  id: string;
  target: string;
  pronunciation?: string; // Romaji / Pinyin / Cyrillic Latin
  english: string;
  speaker?: string;
}

export interface StoryQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ParallelStory {
  id: string;
  courseId: number;
  courseCode: "es" | "jp" | "cn" | "ru";
  locale: string;
  category: StoryCategory;
  cefrLevel: string;
  title: string;
  englishTitle: string;
  subtitle: string;
  durationMinutes: number;
  xpReward: number;
  lines: ParallelLine[];
  comprehensionQuestions: StoryQuestion[];
}

export const STORIES: ParallelStory[] = [
  // ============================================================================
  // VENEZUELAN SPANISH STORIES, NEWS & SONGS
  // ============================================================================
  {
    id: "ve-story-arepera",
    courseId: 1,
    courseCode: "es",
    locale: "es-VE",
    category: "story",
    cefrLevel: "A1",
    title: "Una Mañana en la Arepera",
    englishTitle: "A Morning at the Arepera",
    subtitle: "Ordering a reina pepiada and a hot guayoyo in Caracas.",
    durationMinutes: 2,
    xpReward: 20,
    lines: [
      {
        id: "ve-s1-1",
        speaker: "Narrador",
        target: "Son las ocho de la mañana en Caracas, y hace una brisa muy sabrosa.",
        english: "It is eight in the morning in Caracas, and there is a lovely breeze.",
      },
      {
        id: "ve-s1-2",
        speaker: "Carlos",
        target: "¡Épale, señora Rosa! ¿Qué más? ¿Cómo amaneció hoy?",
        english: "Hey there, Mrs. Rosa! What's up? How did you wake up today?",
      },
      {
        id: "ve-s1-3",
        speaker: "Rosa",
        target: "¡Todo chévere, mi pana! ¿Qué te provoca desayunar ahorita?",
        english: "All great, my friend! What are you craving for breakfast right now?",
      },
      {
        id: "ve-s1-4",
        speaker: "Carlos",
        target: "Dame una arepa reina pepiada bien resuelta, y un guayoyo, por favor.",
        english: "Give me a generously stuffed chicken-and-avocado arepa, and a light black coffee, please.",
      },
      {
        id: "ve-s1-5",
        speaker: "Rosa",
        target: "¡A la orden! También acaban de salir los tequeños calienticos.",
        english: "Right away! The cheese sticks just came out piping hot too.",
      },
      {
        id: "ve-s1-6",
        speaker: "Carlos",
        target: "¡Qué fino! Ponme dos tequeños también. De pana que aquí todo está buenísimo.",
        english: "How nice! Add two cheese sticks as well. Seriously, everything here is delicious.",
      },
    ],
    comprehensionQuestions: [
      {
        id: "ve-s1-q1",
        question: "What time of day does the story take place in Caracas?",
        options: ["Eight in the morning", "Two in the afternoon", "Nine at night"],
        correctIndex: 0,
        explanation: 'Line 1 says: "Son las ocho de la mañana en Caracas" (It is eight in the morning in Caracas).',
      },
      {
        id: "ve-s1-q2",
        question: "What did Carlos originally ask for to eat and drink?",
        options: [
          "A cachapa and papelón con limón",
          "An arepa reina pepiada and a guayoyo",
          "Pabellón criollo and chicha",
        ],
        correctIndex: 1,
        explanation: 'Carlos ordered: "una arepa reina pepiada bien resuelta, y un guayoyo."',
      },
      {
        id: "ve-s1-q3",
        question: "What extra item did Carlos add after Rosa's suggestion?",
        options: ["Two hot tequeños", "A glass of water", "An empanada"],
        correctIndex: 0,
        explanation: 'Rosa mentioned fresh tequeños and Carlos replied: "Ponme dos tequeños también."',
      },
    ],
  },
  {
    id: "ve-news-turismo",
    courseId: 1,
    courseCode: "es",
    locale: "es-VE",
    category: "news",
    cefrLevel: "A2",
    title: "Noticias: De Mérida a Los Roques",
    englishTitle: "News: From Mérida to Los Roques",
    subtitle: "A culture & travel bulletin covering Venezuela's mountains and islands.",
    durationMinutes: 3,
    xpReward: 25,
    lines: [
      {
        id: "ve-n1-1",
        target: "Miles de viajeros visitan cada año los paisajes más famosos de Venezuela.",
        english: "Thousands of travelers visit Venezuela's most famous landscapes every year.",
      },
      {
        id: "ve-n1-2",
        target: "En los Andes, el teleférico de Mérida sube entre montañas frescas y nubes blancas.",
        english: "In the Andes, the Mérida cable car climbs through cool mountains and white clouds.",
      },
      {
        id: "ve-n1-3",
        target: "Más al sur, el Salto Ángel cae casi un kilómetro en medio de la selva de Canaima.",
        english: "Further south, Angel Falls drops nearly a kilometer in the middle of the Canaima jungle.",
      },
      {
        id: "ve-n1-4",
        target: "Mientras tanto, en el Caribe, las playas de Los Roques brillan con agua azul turquesa.",
        english: "Meanwhile, in the Caribbean, the beaches of Los Roques shine with turquoise blue water.",
      },
      {
        id: "ve-n1-5",
        target: "Los guías locales invitan a los visitantes sin pena a probar la cachapa y el papelón con limón.",
        english: "Local guides warmly invite visitors without shyness to try sweet corn cachapas and sugarcane limeade.",
      },
    ],
    comprehensionQuestions: [
      {
        id: "ve-n1-q1",
        question: "What attraction climbs through the Andean mountains and white clouds?",
        options: ["The Mérida cable car (teleférico)", "The Caracas subway", "A river ferry"],
        correctIndex: 0,
        explanation: 'Line 2 states: "el teleférico de Mérida sube entre montañas frescas y nubes blancas."',
      },
      {
        id: "ve-n1-q2",
        question: "Roughly how far does Angel Falls (Salto Ángel) drop according to the bulletin?",
        options: ["About 100 meters", "Nearly one kilometer", "Five kilometers"],
        correctIndex: 1,
        explanation: 'Line 3 mentions: "el Salto Ángel cae casi un kilómetro en medio de la selva de Canaima."',
      },
      {
        id: "ve-n1-q3",
        question: "What do local guides invite visitors to try?",
        options: [
          "Sushi and green tea",
          "Cachapa and papelón con limón",
          "Bread and espresso",
        ],
        correctIndex: 1,
        explanation: 'Line 5 says: "a probar la cachapa y el papelón con limón."',
      },
    ],
  },
  {
    id: "ve-song-brisa",
    courseId: 1,
    courseCode: "es",
    locale: "es-VE",
    category: "song",
    cefrLevel: "A1+",
    title: "Canción: Brisa de mi Tierra",
    englishTitle: "Song: Breeze of My Homeland",
    subtitle: "Original Venezuelan folk-inspired chorus about morning coffee and friends.",
    durationMinutes: 2,
    xpReward: 20,
    lines: [
      {
        id: "ve-sg1-1",
        target: "Canta el cuatro temprano, cuando sale el sol,",
        english: "The four-string guitar sings early, when the sun rises,",
      },
      {
        id: "ve-sg1-2",
        target: "huele a arepa caliente, y a café marrón.",
        english: "it smells like warm arepas, and creamy coffee.",
      },
      {
        id: "ve-sg1-3",
        target: "¡Épale, mi pana, vamos a caminar!",
        english: "Hey there, my buddy, let's go for a walk!",
      },
      {
        id: "ve-sg1-4",
        target: "Que la brisa del Ávila nos viene a saludar.",
        english: "For the breeze from Mount Ávila is coming to greet us.",
      },
      {
        id: "ve-sg1-5",
        target: "Con alegría y ganas le echamos pichón,",
        english: "With joy and energy we give it our all,",
      },
      {
        id: "ve-sg1-6",
        target: "¡qué chévere la vida cantando esta canción!",
        english: "how wonderful life is singing this song!",
      },
    ],
    comprehensionQuestions: [
      {
        id: "ve-sg1-q1",
        question: "Which traditional Venezuelan instrument plays at sunrise in the song?",
        options: ["El cuatro (four-string guitar)", "The piano", "The violin"],
        correctIndex: 0,
        explanation: 'Line 1 opens with: "Canta el cuatro temprano, cuando sale el sol."',
      },
      {
        id: "ve-sg1-q2",
        question: "Where does the breeze greeting them come from?",
        options: ["Mount Ávila", "The airport", "The subway"],
        correctIndex: 0,
        explanation: 'Line 4 says: "Que la brisa del Ávila nos viene a saludar."',
      },
      {
        id: "ve-sg1-q3",
        question: 'What does "le echamos pichón" mean in the chorus?',
        options: ["We go to sleep", "We give it our all / put in effort", "We wait in traffic"],
        correctIndex: 1,
        explanation: '"Echarle pichón" is a classic Venezuelan idiom meaning to work hard and give your best effort.',
      },
    ],
  },

  // ============================================================================
  // JAPANESE STORIES, NEWS & SONGS
  // ============================================================================
  {
    id: "jp-story-station",
    courseId: 2,
    courseCode: "jp",
    locale: "ja-JP",
    category: "story",
    cefrLevel: "A1",
    title: "東京駅の朝",
    englishTitle: "Morning at Tokyo Station",
    subtitle: "Meeting a friend for green tea before catching the train.",
    durationMinutes: 2,
    xpReward: 20,
    lines: [
      {
        id: "jp-s1-1",
        speaker: "ケンジ",
        target: "おはよう！えき は とても にぎやか です ね。",
        pronunciation: "Ohayou! Eki wa totemo nigiyaka desu ne.",
        english: "Good morning! The train station is very lively, isn't it?",
      },
      {
        id: "jp-s1-2",
        speaker: "ユキ",
        target: "おはよう、ともだち！でんしゃ は あと ごふん です。",
        pronunciation: "Ohayou, tomodachi! Densha wa ato go-fun desu.",
        english: "Good morning, friend! The train is in five minutes.",
      },
      {
        id: "jp-s1-3",
        speaker: "ケンジ",
        target: "すみません、おちゃ を ふたつ ください。",
        pronunciation: "Sumimasen, ocha wo futatsu kudasai.",
        english: "Excuse me, two green teas, please.",
      },
      {
        id: "jp-s1-4",
        speaker: "ユキ",
        target: "ありがとう ございます！この おちゃ は おいしい です。",
        pronunciation: "Arigatou gozaimasu! Kono ocha wa oishii desu.",
        english: "Thank you very much! This green tea is delicious.",
      },
      {
        id: "jp-s1-5",
        speaker: "ケンジ",
        target: "さあ、きょうと の ホテル へ いきましょう！",
        pronunciation: "Saa, Kyouto no hoteru e ikimashou!",
        english: "Come on, let's head to our hotel in Kyoto!",
      },
    ],
    comprehensionQuestions: [
      {
        id: "jp-s1-q1",
        question: "How soon does Yuki say their train arrives?",
        options: ["In five minutes", "In one hour", "Tomorrow morning"],
        correctIndex: 0,
        explanation: 'Yuki says: "でんしゃ は あと ごふん です" (The train is in five minutes).',
      },
      {
        id: "jp-s1-q2",
        question: "What did Kenji order at the station?",
        options: ["Two green teas", "Three sushi rolls", "One coffee"],
        correctIndex: 0,
        explanation: 'Kenji asked: "おちゃ を ふたつ ください" (Two green teas, please).',
      },
      {
        id: "jp-s1-q3",
        question: "Where are Kenji and Yuki heading?",
        options: ["A school in Osaka", "A hotel in Kyoto", "The airport"],
        correctIndex: 1,
        explanation: 'Line 5 says: "きょうと の ホテル へ いきましょう！" (Let\'s head to our hotel in Kyoto!).',
      },
    ],
  },
  {
    id: "jp-news-sakura",
    courseId: 2,
    courseCode: "jp",
    locale: "ja-JP",
    category: "news",
    cefrLevel: "A2",
    title: "ニュース：はる の さくら と でんしゃ",
    englishTitle: "News: Spring Cherry Blossoms & Trains",
    subtitle: "A short seasonal news report from across Japan.",
    durationMinutes: 2,
    xpReward: 25,
    lines: [
      {
        id: "jp-n1-1",
        target: "きょう は あたたかい はる の ひ です。",
        pronunciation: "Kyou wa atatakai haru no hi desu.",
        english: "Today is a warm spring day.",
      },
      {
        id: "jp-n1-2",
        target: "たくさん の かぞく と ともだち が こうえん へ いきます。",
        pronunciation: "Takusan no kazoku to tomodachi ga kouen e ikimasu.",
        english: "Many families and friends are going to the park.",
      },
      {
        id: "jp-n1-3",
        target: "みんな で おちゃ を のんで、すし や ごはん を たべます。",
        pronunciation: "Minna de ocha wo nonde, sushi ya gohan wo tabemasu.",
        english: "Everyone drinks green tea together and eats sushi and rice meals.",
      },
      {
        id: "jp-n1-4",
        target: "あした も てんき が いい です。でんしゃ で りょこう しませんか？",
        pronunciation: "Ashita mo tenki ga ii desu. Densha de ryokou shimasen ka?",
        english: "Tomorrow the weather is good too. Won't you travel by train?",
      },
    ],
    comprehensionQuestions: [
      {
        id: "jp-n1-q1",
        question: "What season is described in this news report?",
        options: ["Warm spring", "Cold winter", "Rainy autumn"],
        correctIndex: 0,
        explanation: 'Line 1 states: "きょう は あたたかい はる の ひ です" (Today is a warm spring day).',
      },
      {
        id: "jp-n1-q2",
        question: "Where are families and friends going?",
        options: ["To the park", "To the airport", "To the office"],
        correctIndex: 0,
        explanation: 'Line 2 says: "こうえん へ いきます" (going to the park).',
      },
      {
        id: "jp-n1-q3",
        question: "How is tomorrow's weather forecast?",
        options: ["Snowy", "Good weather too", "Stormy"],
        correctIndex: 1,
        explanation: 'Line 4 says: "あした も てんき が いい です" (Tomorrow the weather is good too).',
      },
    ],
  },
  {
    id: "jp-song-ocha",
    courseId: 2,
    courseCode: "jp",
    locale: "ja-JP",
    category: "song",
    cefrLevel: "A1+",
    title: "うた：おちゃ の うた",
    englishTitle: "Song: The Green Tea Song",
    subtitle: "Simple rhythmic verses to practice everyday Japanese words.",
    durationMinutes: 2,
    xpReward: 20,
    lines: [
      {
        id: "jp-sg1-1",
        target: "いち、に、さん、あさ が きた！",
        pronunciation: "Ichi, ni, san, asa ga kita!",
        english: "One, two, three, morning has come!",
      },
      {
        id: "jp-sg1-2",
        target: "あたたかい おちゃ を のみましょう。",
        pronunciation: "Atatakai ocha wo nomimashou.",
        english: "Let's drink warm green tea.",
      },
      {
        id: "jp-sg1-3",
        target: "あかい りんご と しろい ごはん、",
        pronunciation: "Akai ringo to shiroi gohan,",
        english: "A red apple and white rice,",
      },
      {
        id: "jp-sg1-4",
        target: "おいしい ね、ありがとう ございます！",
        pronunciation: "Oishii ne, arigatou gozaimasu!",
        english: "So delicious, thank you very much!",
      },
    ],
    comprehensionQuestions: [
      {
        id: "jp-sg1-q1",
        question: "What color is the apple mentioned in the song?",
        options: ["Red (あかい)", "Blue (あおい)", "Yellow"],
        correctIndex: 0,
        explanation: 'Line 3 mentions "あかい りんご" (a red apple).',
      },
      {
        id: "jp-sg1-q2",
        question: "What drink does the song suggest enjoying in the morning?",
        options: ["Warm green tea", "Cold milk", "Coffee"],
        correctIndex: 0,
        explanation: 'Line 2 sings: "あたたかい おちゃ を のみましょう" (Let\'s drink warm green tea).',
      },
    ],
  },

  // ============================================================================
  // CHINESE STORIES, NEWS & SONGS
  // ============================================================================
  {
    id: "cn-story-teahouse",
    courseId: 3,
    courseCode: "cn",
    locale: "zh-CN",
    category: "story",
    cefrLevel: "A1",
    title: "北京的茶馆",
    englishTitle: "The Beijing Teahouse",
    subtitle: "Two friends meet for tea, apples, and study chat.",
    durationMinutes: 2,
    xpReward: 20,
    lines: [
      {
        id: "cn-s1-1",
        speaker: "美玲",
        target: "你好！好久不见，你今天好吗？",
        pronunciation: "Nǐ hǎo! Hǎojiǔ bújiàn, nǐ jīntiān hǎo ma?",
        english: "Hello! Long time no see, how are you today?",
      },
      {
        id: "cn-s1-2",
        speaker: "小明",
        target: "我很好，谢谢！我每天都在学习中文。",
        pronunciation: "Wǒ hěn hǎo, xièxie! Wǒ měitiān dōu zài xuéxí Zhōngwén.",
        english: "I'm very well, thank you! I study Chinese every day.",
      },
      {
        id: "cn-s1-3",
        speaker: "美玲",
        target: "太好了！我们喝茶还是喝咖啡？",
        pronunciation: "Tài hǎo le! Wǒmen hē chá háishi hē kāfēi?",
        english: "Awesome! Shall we drink tea or coffee?",
      },
      {
        id: "cn-s1-4",
        speaker: "小明",
        target: "我喜欢喝茶。请问，这个茶多少钱？",
        pronunciation: "Wǒ xǐhuan hē chá. Qǐngwèn, zhège chá duōshao qián?",
        english: "I like drinking tea. Excuse me, how much is this tea?",
      },
      {
        id: "cn-s1-5",
        speaker: "美玲",
        target: "不贵，而且这里的点心很好吃！",
        pronunciation: "Bú guì, érqiě zhèlǐ de diǎnxīn hěn hǎochī!",
        english: "Not expensive, and the snacks here are very delicious!",
      },
    ],
    comprehensionQuestions: [
      {
        id: "cn-s1-q1",
        question: "What does Xiaoming say he does every day?",
        options: ["Studies Chinese", "Travels by train", "Works at a hotel"],
        correctIndex: 0,
        explanation: 'Line 2 says: "我每天都在学习中文" (I study Chinese every day).',
      },
      {
        id: "cn-s1-q2",
        question: "Between tea and coffee, which does Xiaoming prefer?",
        options: ["Coffee", "Tea", "Water"],
        correctIndex: 1,
        explanation: 'Xiaoming replies: "我喜欢喝茶" (I like drinking tea).',
      },
      {
        id: "cn-s1-q3",
        question: "How does Meiling describe the tea price and snacks?",
        options: [
          "Not expensive, and the snacks are very delicious",
          "Very expensive, with no food",
          "Closed for the afternoon",
        ],
        correctIndex: 0,
        explanation: 'Line 5 says: "不贵，而且这里的点心很好吃！"',
      },
    ],
  },
  {
    id: "cn-news-train",
    courseId: 3,
    courseCode: "cn",
    locale: "zh-CN",
    category: "news",
    cefrLevel: "A2",
    title: "新闻：火车让旅行更快",
    englishTitle: "News: Trains Make Travel Faster",
    subtitle: "Short Mandarin news piece about rail travel between cities.",
    durationMinutes: 2,
    xpReward: 25,
    lines: [
      {
        id: "cn-n1-1",
        target: "现在很多家庭坐火车去别的城市旅行。",
        pronunciation: "Xiànzài hěn duō jiātíng zuò huǒchē qù bié de chéngshì lǚxíng.",
        english: "Today many families take the train to travel to other cities.",
      },
      {
        id: "cn-n1-2",
        target: "火车站很大，也很干净，还有地图和商店。",
        pronunciation: "Huǒchēzhàn hěn dà, yě hěn gānjìng, hái yǒu dìtú hé shāngdiàn.",
        english: "The train stations are big and clean, with maps and shops too.",
      },
      {
        id: "cn-n1-3",
        target: "明天爸爸和妈妈去上海，住在市中心的酒店。",
        pronunciation: "Míngtiān bàba hé māma qù Shànghǎi, zhù zài shìzhōngxīn de jiǔdiàn.",
        english: "Tomorrow Dad and Mom are going to Shanghai and staying at a downtown hotel.",
      },
      {
        id: "cn-n1-4",
        target: "他们想买水果、喝热茶，也想吃米饭。",
        pronunciation: "Tāmen xiǎng mǎi shuǐguǒ, hē rè chá, yě xiǎng chī mǐfàn.",
        english: "They want to buy fruit, drink hot tea, and eat rice dishes too.",
      },
    ],
    comprehensionQuestions: [
      {
        id: "cn-n1-q1",
        question: "Which city are Dad and Mom traveling to tomorrow?",
        options: ["Shanghai", "Tokyo", "Caracas"],
        correctIndex: 0,
        explanation: 'Line 3 says: "明天爸爸和妈妈去上海" (Tomorrow Dad and Mom are going to Shanghai).',
      },
      {
        id: "cn-n1-q2",
        question: "Where will they stay in Shanghai?",
        options: ["At a downtown hotel", "At the airport", "At a school"],
        correctIndex: 0,
        explanation: 'Line 3 specifies: "住在市中心的酒店" (staying at a downtown hotel).',
      },
      {
        id: "cn-n1-q3",
        question: "What do they plan to buy and enjoy?",
        options: ["Fruit, hot tea, and rice dishes", "Coffee and bread only", "Tickets to a concert"],
        correctIndex: 0,
        explanation: 'Line 4 says: "他们想买水果、喝热茶，也想吃米饭."',
      },
    ],
  },
  {
    id: "cn-song-newday",
    courseId: 3,
    courseCode: "cn",
    locale: "zh-CN",
    category: "song",
    cefrLevel: "A1+",
    title: "歌曲：你好，新的一天",
    englishTitle: "Song: Hello, New Day",
    subtitle: "Bright original Mandarin lyrics practicing tones and core verbs.",
    durationMinutes: 2,
    xpReward: 20,
    lines: [
      {
        id: "cn-sg1-1",
        target: "一、二、三，你好，新的一天！",
        pronunciation: "Yī, èr, sān, nǐ hǎo, xīn de yì tiān!",
        english: "One, two, three, hello, new day!",
      },
      {
        id: "cn-sg1-2",
        target: "我喝一杯水，我吃一个苹果。",
        pronunciation: "Wǒ hē yì bēi shuǐ, wǒ chī yí gè píngguǒ.",
        english: "I drink a glass of water, I eat an apple.",
      },
      {
        id: "cn-sg1-3",
        target: "朋友在学校，我们在学习中文。",
        pronunciation: "Péngyou zài xuéxiào, wǒmen zài xuéxí Zhōngwén.",
        english: "Friends are at school, we are studying Chinese.",
      },
      {
        id: "cn-sg1-4",
        target: "谢谢你，今天真开心，再见！",
        pronunciation: "Xièxie nǐ, jīntiān zhēn kāixīn, zàijiàn!",
        english: "Thank you, today is truly happy, goodbye!",
      },
    ],
    comprehensionQuestions: [
      {
        id: "cn-sg1-q1",
        question: "What does the singer eat and drink in line 2?",
        options: ["A glass of water and an apple", "Tea and rice", "Coffee and bread"],
        correctIndex: 0,
        explanation: 'Line 2 says: "我喝一杯水，我吃一个苹果."',
      },
      {
        id: "cn-sg1-q2",
        question: "Where are the friends studying Chinese?",
        options: ["At school (学校)", "At the airport", "At the hotel"],
        correctIndex: 0,
        explanation: 'Line 3 says: "朋友在学校，我们在学习中文."',
      },
    ],
  },

  // ============================================================================
  // RUSSIAN STORIES, NEWS & SONGS
  // ============================================================================
  {
    id: "ru-story-cafe",
    courseId: 4,
    courseCode: "ru",
    locale: "ru-RU",
    category: "story",
    cefrLevel: "A1",
    title: "Утро в московском кафе",
    englishTitle: "Morning in a Moscow Café",
    subtitle: "Warm tea, fresh bread, and friendly conversation.",
    durationMinutes: 2,
    xpReward: 20,
    lines: [
      {
        id: "ru-s1-1",
        speaker: "Анна",
        target: "Доброе утро, друг! Как дела сегодня?",
        pronunciation: "Dobroye utro, drug! Kak dela segodnya?",
        english: "Good morning, friend! How are you today?",
      },
      {
        id: "ru-s1-2",
        speaker: "Дмитрий",
        target: "Привет, Анна! Всё хорошо, но на улице холодно.",
        pronunciation: "Privet, Anna! Vsyo khorosho, no na ulitse kholodno.",
        english: "Hi, Anna! Everything is good, though it is cold outside.",
      },
      {
        id: "ru-s1-3",
        speaker: "Анна",
        target: "Тогда давай пить горячий чай, и есть свежий хлеб!",
        pronunciation: "Togda davay pit goryachiy chay, i yest svezhiy khleb!",
        english: "Then let's drink hot tea, and eat fresh bread!",
      },
      {
        id: "ru-s1-4",
        speaker: "Дмитрий",
        target: "Спасибо! А сколько стоит кофе, пожалуйста?",
        pronunciation: "Spasibo! A skolko stoit kofe, pozhaluysta?",
        english: "Thank you! And how much does coffee cost, please?",
      },
      {
        id: "ru-s1-5",
        speaker: "Анна",
        target: "Здесь недорого, и всё очень вкусно!",
        pronunciation: "Zdes nedorogo, i vsyo ochen vkusno!",
        english: "It's inexpensive here, and everything is very delicious!",
      },
    ],
    comprehensionQuestions: [
      {
        id: "ru-s1-q1",
        question: "What does Dmitry say the weather is like outside?",
        options: ["Cold (холодно)", "Very hot", "Rainy"],
        correctIndex: 0,
        explanation: 'Dmitry says: "на улице холодно" (it is cold outside).',
      },
      {
        id: "ru-s1-q2",
        question: "What does Anna suggest having to warm up?",
        options: ["Hot tea and fresh bread", "Cold water and apples", "Sushi and rice"],
        correctIndex: 0,
        explanation: 'Line 3 says: "давай пить горячий чай, и есть свежий хлеб!"',
      },
      {
        id: "ru-s1-q3",
        question: "How does Anna describe the prices and food at the café?",
        options: ["Inexpensive and very delicious", "Expensive and slow", "Only coffee is served"],
        correctIndex: 0,
        explanation: 'Line 5 says: "Здесь недорого, и всё очень вкусно!"',
      },
    ],
  },
  {
    id: "ru-news-train",
    courseId: 4,
    courseCode: "ru",
    locale: "ru-RU",
    category: "news",
    cefrLevel: "A2",
    title: "Новости: Поезд через города",
    englishTitle: "News: Train Across the Cities",
    subtitle: "A quick travel news brief about Russian railways and weather.",
    durationMinutes: 2,
    xpReward: 25,
    lines: [
      {
        id: "ru-n1-1",
        target: "Новый быстрый поезд идёт из Москвы в Санкт-Петербург.",
        pronunciation: "Novyy bystryy poyezd idyot iz Moskvy v Sankt-Peterburg.",
        english: "A new fast train travels from Moscow to Saint Petersburg.",
      },
      {
        id: "ru-n1-2",
        target: "На вокзале пассажиры читают книги, и пьют тёплый чай.",
        pronunciation: "Na vokzale passazhiry chitayut knigi, i pyut tyoplyy chay.",
        english: "At the station passengers read books, and drink warm tea.",
      },
      {
        id: "ru-n1-3",
        target: "Завтра в городе будет тепло, и семьи пойдут гулять.",
        pronunciation: "Zavtra v gorode budet teplo, i semyi poydut gulyat.",
        english: "Tomorrow it will be warm in the city, and families will go for a walk.",
      },
      {
        id: "ru-n1-4",
        target: "Туристы говорят по-русски, и рады видеть красивый город.",
        pronunciation: "Turisty govoryat po-russki, i rady videt krasivyy gorod.",
        english: "Tourists speak Russian, and are happy to see the beautiful city.",
      },
    ],
    comprehensionQuestions: [
      {
        id: "ru-n1-q1",
        question: "Which two cities does the new fast train connect?",
        options: ["Moscow and Saint Petersburg", "Tokyo and Kyoto", "Caracas and Mérida"],
        correctIndex: 0,
        explanation: 'Line 1 says: "идёт из Москвы в Санкт-Петербург."',
      },
      {
        id: "ru-n1-q2",
        question: "What are passengers doing at the station?",
        options: ["Reading books and drinking warm tea", "Sleeping on the floor", "Buying apples"],
        correctIndex: 0,
        explanation: 'Line 2 says: "пассажиры читают книги, и пьют тёплый чай."',
      },
      {
        id: "ru-n1-q3",
        question: "What will the weather be like in the city tomorrow?",
        options: ["Warm (тепло)", "Freezing", "Windy"],
        correctIndex: 0,
        explanation: 'Line 3 says: "Завтра в городе будет тепло."',
      },
    ],
  },
  {
    id: "ru-song-tea",
    courseId: 4,
    courseCode: "ru",
    locale: "ru-RU",
    category: "song",
    cefrLevel: "A1+",
    title: "Песня: Тёплый чай и друзья",
    englishTitle: "Song: Warm Tea and Friends",
    subtitle: "Cozy original Russian verses for practicing rhythm and Cyrillic.",
    durationMinutes: 2,
    xpReward: 20,
    lines: [
      {
        id: "ru-sg1-1",
        target: "Один, два, три — доброе утро, дом!",
        pronunciation: "Odin, dva, tri — dobroye utro, dom!",
        english: "One, two, three — good morning, home!",
      },
      {
        id: "ru-sg1-2",
        target: "Тёплый чай и яблоко ждут нас за столом.",
        pronunciation: "Tyoplyy chay i yabloko zhdut nas za stolom.",
        english: "Warm tea and an apple wait for us at the table.",
      },
      {
        id: "ru-sg1-3",
        target: "Я говорю по-русски, я читаю вслух,",
        pronunciation: "Ya govoryu po-russki, ya chitayu vslukh,",
        english: "I speak Russian, I read aloud,",
      },
      {
        id: "ru-sg1-4",
        target: "спасибо за улыбку, мой хороший друг!",
        pronunciation: "spasibo za ulybku, moy khoroshiy drug!",
        english: "thank you for the smile, my good friend!",
      },
    ],
    comprehensionQuestions: [
      {
        id: "ru-sg1-q1",
        question: "What is waiting at the table in line 2?",
        options: ["Warm tea and an apple", "Bread and milk", "Coffee and cake"],
        correctIndex: 0,
        explanation: 'Line 2 says: "Тёплый чай и яблоко ждут нас за столом."',
      },
      {
        id: "ru-sg1-q2",
        question: "What does the singer thank their good friend for?",
        options: ["For the smile (за улыбку)", "For the train ticket", "For the map"],
        correctIndex: 0,
        explanation: 'Line 4 says: "спасибо за улыбку, мой хороший друг!"',
      },
    ],
  },
];

export function getStoriesForCourse(courseId?: number): ParallelStory[] {
  if (!courseId) return STORIES;
  return STORIES.filter((s) => s.courseId === courseId);
}

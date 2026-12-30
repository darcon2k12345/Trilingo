export interface AlphabetItem {
  symbol: string;
  secondary?: string; // lowercase or tone contour or hiragana pairing
  sound: string; // phonetic reading (romaji / pinyin / IPA-lite)
  name?: string; // letter name or category tag
  speakText: string; // text spoken when tapped
  example?: string; // native example word
  exampleReading?: string;
  exampleMeaning?: string;
  note?: string; // pronunciation tip (e.g. Venezuelan seseo, False Friend)
  tag?: "friend" | "false-friend" | "unique" | "sign" | "tone" | "radical";
}

export interface AlphabetSection {
  id: string;
  label: string;
  description: string;
  items: AlphabetItem[];
}

export interface LanguageAlphabet {
  courseId: number;
  courseCode: "es" | "jp" | "cn" | "ru";
  title: string;
  nativeTitle: string;
  locale: string;
  intro: string;
  sections: AlphabetSection[];
}

const VENEZUELAN_SPANISH_ALPHABET: LanguageAlphabet = {
  courseId: 1,
  courseCode: "es",
  title: "Venezuelan Spanish",
  nativeTitle: "El Abecedario",
  locale: "es-VE",
  intro:
    "Tap any letter to hear its Venezuelan pronunciation and an authentic example word. Venezuelan Spanish uses soft seseo (c/z sound like s) and warm Caribbean cadence.",
  sections: [
    {
      id: "es-letters",
      label: "A–Z + Ñ (27 Letters)",
      description: "Complete Spanish alphabet with Venezuelan vocabulary examples.",
      items: [
        { symbol: "A", secondary: "a", sound: "ah", name: "a", speakText: "a, arepa", example: "arepa", exampleMeaning: "cornmeal flatbread" },
        { symbol: "B", secondary: "b", sound: "b (soft)", name: "be", speakText: "be, burda", example: "burda", exampleMeaning: "a lot / super (VE)" },
        { symbol: "C", secondary: "c", sound: "k / s", name: "ce", speakText: "ce, Caracas", example: "Caracas", exampleMeaning: "capital of Venezuela", note: "Seseo: 'ce/ci' sounds like 's', never Castilian 'th'." },
        { symbol: "D", secondary: "d", sound: "d (soft)", name: "de", speakText: "de, dominó", example: "dominó", exampleMeaning: "black bean & cheese arepa" },
        { symbol: "E", secondary: "e", sound: "eh", name: "e", speakText: "e, épale", example: "épale", exampleMeaning: "hey there! (VE)" },
        { symbol: "F", secondary: "f", sound: "f", name: "efe", speakText: "efe, fino", example: "fino", exampleMeaning: "nice / cool (VE)" },
        { symbol: "G", secondary: "g", sound: "g / h", name: "ge", speakText: "ge, guayoyo", example: "guayoyo", exampleMeaning: "light black coffee (VE)" },
        { symbol: "H", secondary: "h", sound: "silent", name: "hache", speakText: "hache, hallaca", example: "hallaca", exampleMeaning: "festive corn tamale", note: "Always silent in Spanish!" },
        { symbol: "I", secondary: "i", sound: "ee", name: "i", speakText: "i, isla", example: "isla", exampleMeaning: "island (like Margarita)" },
        { symbol: "J", secondary: "j", sound: "soft h", name: "jota", speakText: "jota, joropo", example: "joropo", exampleMeaning: "national folk dance", note: "In Venezuela, 'j' is a gentle breathy 'h', softer than Spain." },
        { symbol: "K", secondary: "k", sound: "k", name: "ka", speakText: "ka, kilómetro", example: "kilómetro", exampleMeaning: "kilometer" },
        { symbol: "L", secondary: "l", sound: "l", name: "ele", speakText: "ele, limón", example: "limón", exampleMeaning: "lime" },
        { symbol: "M", secondary: "m", sound: "m", name: "eme", speakText: "eme, marrón", example: "marrón", exampleMeaning: "creamy coffee (VE)" },
        { symbol: "N", secondary: "n", sound: "n", name: "ene", speakText: "ene, nevera", example: "nevera", exampleMeaning: "refrigerator" },
        { symbol: "Ñ", secondary: "ñ", sound: "ny", name: "eñe", speakText: "eñe, ñapa", example: "ñapa", exampleMeaning: "a little extra bonus (VE)", note: "Sounds like 'ny' in canyon — a distinct letter!" },
        { symbol: "O", secondary: "o", sound: "oh", name: "o", speakText: "o, orden", example: "a la orden", exampleMeaning: "you're welcome (VE)" },
        { symbol: "P", secondary: "p", sound: "p", name: "pe", speakText: "pe, pana", example: "pana", exampleMeaning: "close friend / buddy (VE)" },
        { symbol: "Q", secondary: "q", sound: "k", name: "cu", speakText: "cu, queso", example: "queso", exampleMeaning: "cheese (always qu + e/i)" },
        { symbol: "R", secondary: "r", sound: "tap r", name: "erre", speakText: "erre, reina pepiada", example: "reina pepiada", exampleMeaning: "chicken-avocado arepa" },
        { symbol: "S", secondary: "s", sound: "s / soft h", name: "ese", speakText: "ese, sabroso", example: "sabroso", exampleMeaning: "delicious / pleasant", note: "At the end of syllables, Venezuelans often soften 's' into a gentle breath." },
        { symbol: "T", secondary: "t", sound: "t", name: "te", speakText: "te, tequeño", example: "tequeño", exampleMeaning: "fried cheese stick (VE)" },
        { symbol: "U", secondary: "u", sound: "oo", name: "u", speakText: "u, universidad", example: "universidad", exampleMeaning: "university" },
        { symbol: "V", secondary: "v", sound: "b", name: "ve", speakText: "ve, Venezuela", example: "Venezuela", exampleMeaning: "Venezuela", note: "Pronounced identically to 'b' in Spanish." },
        { symbol: "W", secondary: "w", sound: "w", name: "doble ve", speakText: "doble ve, wifi", example: "wifi", exampleMeaning: "Wi-Fi (loanwords)" },
        { symbol: "X", secondary: "x", sound: "ks / s", name: "equis", speakText: "equis, éxito", example: "éxito", exampleMeaning: "success" },
        { symbol: "Y", secondary: "y", sound: "y", name: "ye", speakText: "ye, yuca", example: "yuca", exampleMeaning: "cassava" },
        { symbol: "Z", secondary: "z", sound: "s", name: "zeta", speakText: "zeta, Zulia", example: "Zulia", exampleMeaning: "Zulia state (Maracaibo)", note: "Pronounced like 's' throughout Venezuela." },
      ],
    },
    {
      id: "es-digraphs",
      label: "Key Sounds & Accents",
      description: "Essential letter pairs and stress marks that shape Venezuelan rhythm.",
      items: [
        { symbol: "CH", secondary: "ch", sound: "ch", name: "che", speakText: "chévere, chamo", example: "chévere", exampleMeaning: "cool / awesome", note: "Iconic in Venezuelan slang: chévere, chamo, chinchorro." },
        { symbol: "LL", secondary: "ll", sound: "y", name: "elle", speakText: "calle, lluvia", example: "calle", exampleMeaning: "street", note: "Yeísmo: sounds like English 'y' in 'yes'." },
        { symbol: "RR", secondary: "rr", sound: "rolled r", name: "doble erre", speakText: "carro, marrón", example: "carro", exampleMeaning: "car", note: "Strong trilled 'r' — distinguishes 'pero' (but) from 'perro' (dog)." },
        { symbol: "QU", secondary: "qu", sound: "k", name: "cu-u", speakText: "qué más, tequeño", example: "tequeño", exampleMeaning: "cheese stick", note: "The 'u' is silent before 'e' and 'i'." },
        { symbol: "GU", secondary: "gü / gu", sound: "gw / g", name: "ge-u", speakText: "guayoyo, agua", example: "guayoyo", exampleMeaning: "light black coffee", note: "'gua' sounds like 'gwah'; 'güe' keeps the 'w' sound." },
        { symbol: "Á É Í", secondary: "Ó Ú", sound: "stress", name: "tilde", speakText: "épale, café, aquí", example: "épale / café", exampleMeaning: "hey / coffee", note: "Accent marks tell you exactly which syllable gets the punch!" },
      ],
    },
  ],
};

const JAPANESE_ALPHABET: LanguageAlphabet = {
  courseId: 2,
  courseCode: "jp",
  title: "Japanese",
  nativeTitle: "ひらがな・カタカナ",
  locale: "ja-JP",
  intro:
    "Master Japan's two phonetic syllabaries: Hiragana (native words & grammar) and Katakana (loanwords & menus). Tap any character to hear its crisp mora sound.",
  sections: [
    {
      id: "jp-hiragana",
      label: "Hiragana (46)",
      description: "Core phonetic script used for everyday Japanese words and particles.",
      items: [
        { symbol: "あ", sound: "a", speakText: "あ、あさ", example: "あさ", exampleReading: "asa", exampleMeaning: "morning" },
        { symbol: "い", sound: "i", speakText: "い、いぬ", example: "いぬ", exampleReading: "inu", exampleMeaning: "dog" },
        { symbol: "う", sound: "u", speakText: "う、うみ", example: "うみ", exampleReading: "umi", exampleMeaning: "sea" },
        { symbol: "え", sound: "e", speakText: "え、えき", example: "えき", exampleReading: "eki", exampleMeaning: "station" },
        { symbol: "お", sound: "o", speakText: "お、おちゃ", example: "おちゃ", exampleReading: "ocha", exampleMeaning: "green tea" },

        { symbol: "か", sound: "ka", speakText: "か、かぞく", example: "かぞく", exampleReading: "kazoku", exampleMeaning: "family" },
        { symbol: "き", sound: "ki", speakText: "き、きっぷ", example: "きっぷ", exampleReading: "kippu", exampleMeaning: "ticket" },
        { symbol: "く", sound: "ku", speakText: "く、くに", example: "くに", exampleReading: "kuni", exampleMeaning: "country" },
        { symbol: "け", sound: "ke", speakText: "け、けさ", example: "けさ", exampleReading: "kesa", exampleMeaning: "this morning" },
        { symbol: "こ", sound: "ko", speakText: "こ、こんにちは", example: "こんにちは", exampleReading: "konnichiwa", exampleMeaning: "hello" },

        { symbol: "さ", sound: "sa", speakText: "さ、さくら", example: "さくら", exampleReading: "sakura", exampleMeaning: "cherry blossom" },
        { symbol: "し", sound: "shi", speakText: "し、しろい", example: "しろい", exampleReading: "shiroi", exampleMeaning: "white" },
        { symbol: "す", sound: "su", speakText: "す、すし", example: "すし", exampleReading: "sushi", exampleMeaning: "sushi" },
        { symbol: "せ", sound: "se", speakText: "せ、せんせい", example: "せんせい", exampleReading: "sensei", exampleMeaning: "teacher" },
        { symbol: "そ", sound: "so", speakText: "そ、そら", example: "そら", exampleReading: "sora", exampleMeaning: "sky" },

        { symbol: "た", sound: "ta", speakText: "た、たべる", example: "たべる", exampleReading: "taberu", exampleMeaning: "to eat" },
        { symbol: "ち", sound: "chi", speakText: "ち、ちず", example: "ちず", exampleReading: "chizu", exampleMeaning: "map" },
        { symbol: "つ", sound: "tsu", speakText: "つ、つき", example: "つき", exampleReading: "tsuki", exampleMeaning: "moon" },
        { symbol: "て", sound: "te", speakText: "て、てんき", example: "てんき", exampleReading: "tenki", exampleMeaning: "weather" },
        { symbol: "と", sound: "to", speakText: "と、ともだち", example: "ともだち", exampleReading: "tomodachi", exampleMeaning: "friend" },

        { symbol: "な", sound: "na", speakText: "な、なつ", example: "なつ", exampleReading: "natsu", exampleMeaning: "summer" },
        { symbol: "に", sound: "ni", speakText: "に、にほん", example: "にほん", exampleReading: "nihon", exampleMeaning: "Japan" },
        { symbol: "ぬ", sound: "nu", speakText: "ぬ", example: "いぬ", exampleReading: "inu", exampleMeaning: "dog" },
        { symbol: "ね", sound: "ne", speakText: "ね、ねこ", example: "ねこ", exampleReading: "neko", exampleMeaning: "cat" },
        { symbol: "の", sound: "no", speakText: "の、のむ", example: "のむ", exampleReading: "nomu", exampleMeaning: "to drink" },

        { symbol: "は", sound: "ha", speakText: "は、はる", example: "はる", exampleReading: "haru", exampleMeaning: "spring", note: "Pronounced 'wa' when used as the topic particle." },
        { symbol: "ひ", sound: "hi", speakText: "ひ、ひと", example: "ひと", exampleReading: "hito", exampleMeaning: "person" },
        { symbol: "ふ", sound: "fu", speakText: "ふ、ふゆ", example: "ふゆ", exampleReading: "fuyu", exampleMeaning: "winter" },
        { symbol: "へ", sound: "he", speakText: "へ、へや", example: "へや", exampleReading: "heya", exampleMeaning: "room", note: "Pronounced 'e' as the direction particle." },
        { symbol: "ほ", sound: "ho", speakText: "ほ、ほん", example: "ほん", exampleReading: "hon", exampleMeaning: "book" },

        { symbol: "ま", sound: "ma", speakText: "ま、まち", example: "まち", exampleReading: "machi", exampleMeaning: "town" },
        { symbol: "み", sound: "mi", speakText: "み、みず", example: "みず", exampleReading: "mizu", exampleMeaning: "water" },
        { symbol: "む", sound: "mu", speakText: "む、むら", example: "むら", exampleReading: "mura", exampleMeaning: "village" },
        { symbol: "め", sound: "me", speakText: "め、あめ", example: "あめ", exampleReading: "ame", exampleMeaning: "rain" },
        { symbol: "も", sound: "mo", speakText: "も、もり", example: "もり", exampleReading: "mori", exampleMeaning: "forest" },

        { symbol: "や", sound: "ya", speakText: "や、やま", example: "やま", exampleReading: "yama", exampleMeaning: "mountain" },
        { symbol: "ゆ", sound: "yu", speakText: "ゆ、ゆき", example: "ゆき", exampleReading: "yuki", exampleMeaning: "snow" },
        { symbol: "よ", sound: "yo", speakText: "よ、よる", example: "よる", exampleReading: "yoru", exampleMeaning: "night" },

        { symbol: "ら", sound: "ra", speakText: "ら、らいしゅう", example: "らいしゅう", exampleReading: "raishuu", exampleMeaning: "next week" },
        { symbol: "り", sound: "ri", speakText: "り、りんご", example: "りんご", exampleReading: "ringo", exampleMeaning: "apple" },
        { symbol: "る", sound: "ru", speakText: "る、いる", example: "いる", exampleReading: "iru", exampleMeaning: "to be" },
        { symbol: "れ", sound: "re", speakText: "れ、れきし", example: "れきし", exampleReading: "rekishi", exampleMeaning: "history" },
        { symbol: "ろ", sound: "ro", speakText: "ろ、ろく", example: "ろく", exampleReading: "roku", exampleMeaning: "six" },

        { symbol: "わ", sound: "wa", speakText: "わ、わたし", example: "わたし", exampleReading: "watashi", exampleMeaning: "I / me" },
        { symbol: "を", sound: "wo (o)", speakText: "を", example: "おちゃ を", exampleReading: "ocha wo", exampleMeaning: "object marker" },
        { symbol: "ん", sound: "n", speakText: "ん、にほん", example: "にほん", exampleReading: "nihon", exampleMeaning: "Japan" },
      ],
    },
    {
      id: "jp-katakana",
      label: "Katakana (Core)",
      description: "Angular script used for foreign words, cafés, hotels, and signs.",
      items: [
        { symbol: "ア", secondary: "あ", sound: "a", speakText: "ア、アイス", example: "アイス", exampleReading: "aisu", exampleMeaning: "ice cream" },
        { symbol: "イ", secondary: "い", sound: "i", speakText: "イ、イベント", example: "イベント", exampleReading: "ibento", exampleMeaning: "event" },
        { symbol: "ウ", secondary: "う", sound: "u", speakText: "ウ、ウェブ", example: "ウェブ", exampleReading: "webu", exampleMeaning: "web" },
        { symbol: "エ", secondary: "え", sound: "e", speakText: "エ、エネルギー", example: "エネルギー", exampleReading: "enerugii", exampleMeaning: "energy" },
        { symbol: "オ", secondary: "お", sound: "o", speakText: "オ、オレンジ", example: "オレンジ", exampleReading: "orenji", exampleMeaning: "orange" },
        { symbol: "カ", secondary: "か", sound: "ka", speakText: "カ、カメラ", example: "カメラ", exampleReading: "kamera", exampleMeaning: "camera" },
        { symbol: "キ", secondary: "き", sound: "ki", speakText: "キ、キッチン", example: "キッチン", exampleReading: "kicchin", exampleMeaning: "kitchen" },
        { symbol: "ク", secondary: "く", sound: "ku", speakText: "ク、クラス", example: "クラス", exampleReading: "kurasu", exampleMeaning: "class" },
        { symbol: "ケ", secondary: "け", sound: "ke", speakText: "ケ、ケーキ", example: "ケーキ", exampleReading: "keeki", exampleMeaning: "cake" },
        { symbol: "コ", secondary: "こ", sound: "ko", speakText: "コ、コーヒー", example: "コーヒー", exampleReading: "koohii", exampleMeaning: "coffee" },
        { symbol: "サ", secondary: "さ", sound: "sa", speakText: "サ、サラダ", example: "サラダ", exampleReading: "sarada", exampleMeaning: "salad" },
        { symbol: "シ", secondary: "し", sound: "shi", speakText: "シ、シャツ", example: "シャツ", exampleReading: "shatsu", exampleMeaning: "shirt" },
        { symbol: "ス", secondary: "す", sound: "su", speakText: "ス、スープ", example: "スープ", exampleReading: "suupu", exampleMeaning: "soup" },
        { symbol: "セ", secondary: "せ", sound: "se", speakText: "セ、セーター", example: "セーター", exampleReading: "seetaa", exampleMeaning: "sweater" },
        { symbol: "ソ", secondary: "そ", sound: "so", speakText: "ソ、ソファ", example: "ソファ", exampleReading: "sofa", exampleMeaning: "sofa" },
        { symbol: "タ", secondary: "た", sound: "ta", speakText: "タ、タクシー", example: "タクシー", exampleReading: "takushii", exampleMeaning: "taxi" },
        { symbol: "チ", secondary: "ち", sound: "chi", speakText: "チ、チーズ", example: "チーズ", exampleReading: "chiizu", exampleMeaning: "cheese" },
        { symbol: "ツ", secondary: "つ", sound: "tsu", speakText: "ツ、ツアー", example: "ツアー", exampleReading: "tsuaa", exampleMeaning: "tour" },
        { symbol: "テ", secondary: "て", sound: "te", speakText: "テ、テスト", example: "テスト", exampleReading: "tesuto", exampleMeaning: "test" },
        { symbol: "ト", secondary: "と", sound: "to", speakText: "ト、トイレ", example: "トイレ", exampleReading: "toire", exampleMeaning: "restroom" },
        { symbol: "ナ", secondary: "な", sound: "na", speakText: "ナ、ナイフ", example: "ナイフ", exampleReading: "naifu", exampleMeaning: "knife" },
        { symbol: "ニ", secondary: "に", sound: "ni", speakText: "ニ、ニュース", example: "ニュース", exampleReading: "nyuusu", exampleMeaning: "news" },
        { symbol: "ノ", secondary: "の", sound: "no", speakText: "ノ、ノート", example: "ノート", exampleReading: "nooto", exampleMeaning: "notebook" },
        { symbol: "ハ", secondary: "は", sound: "ha", speakText: "ハ、バス", example: "バス", exampleReading: "basu", exampleMeaning: "bus" },
        { symbol: "ホ", secondary: "ほ", sound: "ho", speakText: "ホ、ホテル", example: "ホテル", exampleReading: "hoteru", exampleMeaning: "hotel" },
        { symbol: "メ", secondary: "め", sound: "me", speakText: "メ、メニュー", example: "メニュー", exampleReading: "menyuu", exampleMeaning: "menu" },
        { symbol: "ラ", secondary: "ら", sound: "ra", speakText: "ラ、ラーメン", example: "ラーメン", exampleReading: "raamen", exampleMeaning: "ramen" },
        { symbol: "レ", secondary: "れ", sound: "re", speakText: "レ、レストラン", example: "レストラン", exampleReading: "resutoran", exampleMeaning: "restaurant" },
        { symbol: "ワ", secondary: "わ", sound: "wa", speakText: "ワ、ワイン", example: "ワイン", exampleReading: "wain", exampleMeaning: "wine" },
        { symbol: "ン", secondary: "ん", sound: "n", speakText: "ン、パン", example: "パン", exampleReading: "pan", exampleMeaning: "bread" },
      ],
    },
  ],
};

const CHINESE_ALPHABET: LanguageAlphabet = {
  courseId: 3,
  courseCode: "cn",
  title: "Chinese",
  nativeTitle: "拼音与部首",
  locale: "zh-CN",
  intro:
    "Mandarin uses Pinyin (phonetic spelling with 4 tones + neutral) and Hanzi characters built from meaningful radicals. Tap any tone or character to listen!",
  sections: [
    {
      id: "cn-tones",
      label: "4+1 Tones & Pinyin",
      description: "Hear how pitch contour changes meaning completely in Mandarin.",
      items: [
        { symbol: "mā", secondary: "1st · High Flat ˉ", sound: "mā (55)", name: "Tone 1", speakText: "妈", example: "妈", exampleReading: "mā", exampleMeaning: "mom", tag: "tone", note: "Keep your voice steady and high." },
        { symbol: "má", secondary: "2nd · Rising ˊ", sound: "má (35)", name: "Tone 2", speakText: "麻", example: "麻", exampleReading: "má", exampleMeaning: "hemp / numb", tag: "tone", note: "Rises like asking 'Huh?' in English." },
        { symbol: "mǎ", secondary: "3rd · Dipping ˇ", sound: "mǎ (214)", name: "Tone 3", speakText: "马", example: "马", exampleReading: "mǎ", exampleMeaning: "horse", tag: "tone", note: "Dips low in your throat, then gently lifts." },
        { symbol: "mà", secondary: "4th · Sharp Fall ˋ", sound: "mà (51)", name: "Tone 4", speakText: "骂", example: "骂", exampleReading: "mà", exampleMeaning: "to scold", tag: "tone", note: "Drops crisply like a firm 'No!'." },
        { symbol: "ma", secondary: "Neutral · Light", sound: "ma (light)", name: "Neutral", speakText: "吗", example: "好吗", exampleReading: "hǎo ma", exampleMeaning: "question particle", tag: "tone", note: "Short, light, and unstressed." },
        { symbol: "zh", secondary: "retroflex", sound: "j (tongue back)", name: "Initial", speakText: "中国", example: "中国", exampleReading: "Zhōngguó", exampleMeaning: "China", note: "Curl the tip of your tongue slightly back." },
        { symbol: "ch", secondary: "retroflex", sound: "ch (tongue back)", name: "Initial", speakText: "茶", example: "茶", exampleReading: "chá", exampleMeaning: "tea" },
        { symbol: "sh", secondary: "retroflex", sound: "sh (tongue back)", name: "Initial", speakText: "水", example: "水", exampleReading: "shuǐ", exampleMeaning: "water" },
        { symbol: "q", secondary: "palatal", sound: "ch (smile)", name: "Initial", speakText: "请", example: "请", exampleReading: "qǐng", exampleMeaning: "please", note: "Like 'ch' in cheese, with lips gently spread." },
        { symbol: "x", secondary: "palatal", sound: "sh (smile)", name: "Initial", speakText: "谢谢", example: "谢谢", exampleReading: "xièxie", exampleMeaning: "thank you", note: "Like 'sh' in sheep, tongue tip behind lower teeth." },
        { symbol: "j", secondary: "palatal", sound: "j (smile)", name: "Initial", speakText: "家", example: "家", exampleReading: "jiā", exampleMeaning: "home / family" },
        { symbol: "c", secondary: "alveolar", sound: "ts", name: "Initial", speakText: "菜", example: "菜", exampleReading: "cài", exampleMeaning: "dish / vegetable", note: "Sounds like 'ts' in 'cats'." },
      ],
    },
    {
      id: "cn-radicals",
      label: "Core Radicals & Hanzi",
      description: "Foundational building blocks that unlock hundreds of Chinese characters.",
      items: [
        { symbol: "人", sound: "rén", name: "Person", speakText: "人", example: "中国人", exampleReading: "Zhōngguórén", exampleMeaning: "Chinese person", tag: "radical" },
        { symbol: "口", sound: "kǒu", name: "Mouth", speakText: "口", example: "人口", exampleReading: "rénkǒu", exampleMeaning: "population", tag: "radical" },
        { symbol: "日", sound: "rì", name: "Sun / Day", speakText: "日", example: "生日", exampleReading: "shēngrì", exampleMeaning: "birthday", tag: "radical" },
        { symbol: "月", sound: "yuè", name: "Moon / Month", speakText: "月", example: "一月", exampleReading: "yīyuè", exampleMeaning: "January", tag: "radical" },
        { symbol: "水", sound: "shuǐ", name: "Water", speakText: "水", example: "水果", exampleReading: "shuǐguǒ", exampleMeaning: "fruit", tag: "radical" },
        { symbol: "火", sound: "huǒ", name: "Fire", speakText: "火", example: "火车", exampleReading: "huǒchē", exampleMeaning: "train (fire-cart)", tag: "radical" },
        { symbol: "木", sound: "mù", name: "Wood / Tree", speakText: "木", example: "树木", exampleReading: "shùmù", exampleMeaning: "trees", tag: "radical" },
        { symbol: "山", sound: "shān", name: "Mountain", speakText: "山", example: "爬山", exampleReading: "páshān", exampleMeaning: "to hike", tag: "radical" },
        { symbol: "女", sound: "nǚ", name: "Woman", speakText: "女", example: "好", exampleReading: "hǎo", exampleMeaning: "good (woman + child)", tag: "radical" },
        { symbol: "子", sound: "zǐ", name: "Child", speakText: "子", example: "儿子", exampleReading: "érzi", exampleMeaning: "son", tag: "radical" },
        { symbol: "心", sound: "xīn", name: "Heart", speakText: "心", example: "开心", exampleReading: "kāixīn", exampleMeaning: "happy (open-heart)", tag: "radical" },
        { symbol: "手", sound: "shǒu", name: "Hand", speakText: "手", example: "手机", exampleReading: "shǒujī", exampleMeaning: "mobile phone", tag: "radical" },
        { symbol: "大", sound: "dà", name: "Big", speakText: "大", example: "大学", exampleReading: "dàxué", exampleMeaning: "university", tag: "radical" },
        { symbol: "小", sound: "xiǎo", name: "Small", speakText: "小", example: "小学", exampleReading: "xiǎoxué", exampleMeaning: "primary school", tag: "radical" },
        { symbol: "中", sound: "zhōng", name: "Middle", speakText: "中", example: "中文", exampleReading: "Zhōngwén", exampleMeaning: "Chinese language", tag: "radical" },
        { symbol: "学", sound: "xué", name: "Study", speakText: "学", example: "学习", exampleReading: "xuéxí", exampleMeaning: "to study", tag: "radical" },
      ],
    },
  ],
};

const RUSSIAN_ALPHABET: LanguageAlphabet = {
  courseId: 4,
  courseCode: "ru",
  title: "Russian",
  nativeTitle: "Кириллица",
  locale: "ru-RU",
  intro:
    "The 33-letter Russian Cyrillic alphabet is faster to learn than it looks: many letters are true friends, a handful are 'false friends' (look Latin, sound different), and the rest are uniquely Cyrillic.",
  sections: [
    {
      id: "ru-cyrillic",
      label: "All 33 Letters (А–Я)",
      description: "Tap any Cyrillic letter to hear its sound and an everyday Russian word.",
      items: [
        { symbol: "А", secondary: "а", sound: "a (father)", speakText: "а, арбуз", example: "арбуз", exampleReading: "arbuz", exampleMeaning: "watermelon", tag: "friend" },
        { symbol: "Б", secondary: "б", sound: "b", speakText: "бэ, билет", example: "билет", exampleReading: "bilet", exampleMeaning: "ticket", tag: "unique" },
        { symbol: "В", secondary: "в", sound: "v", speakText: "вэ, вода", example: "вода", exampleReading: "voda", exampleMeaning: "water", tag: "false-friend", note: "False friend! Looks like B, sounds like V." },
        { symbol: "Г", secondary: "г", sound: "g", speakText: "гэ, город", example: "город", exampleReading: "gorod", exampleMeaning: "city", tag: "unique" },
        { symbol: "Д", secondary: "д", sound: "d", speakText: "дэ, дом", example: "дом", exampleReading: "dom", exampleMeaning: "house / home", tag: "unique" },
        { symbol: "Е", secondary: "е", sound: "ye", speakText: "е, есть", example: "есть", exampleReading: "yest", exampleMeaning: "to eat / there is", tag: "false-friend", note: "Sounds like 'ye' in 'yes'." },
        { symbol: "Ё", secondary: "ё", sound: "yo", speakText: "ё, тёплый", example: "тёплый", exampleReading: "tyoplyy", exampleMeaning: "warm", tag: "unique", note: "Always stressed in Russian words!" },
        { symbol: "Ж", secondary: "ж", sound: "zh", speakText: "жэ, жизнь", example: "жизнь", exampleReading: "zhizn", exampleMeaning: "life", tag: "unique", note: "Like the 's' in 'treasure'." },
        { symbol: "З", secondary: "з", sound: "z", speakText: "зэ, завтра", example: "завтра", exampleReading: "zavtra", exampleMeaning: "tomorrow", tag: "unique" },
        { symbol: "И", secondary: "и", sound: "ee", speakText: "и, имя", example: "имя", exampleReading: "imya", exampleMeaning: "name", tag: "unique" },
        { symbol: "Й", secondary: "й", sound: "y (short)", speakText: "и краткое, чай", example: "чай", exampleReading: "chay", exampleMeaning: "tea", tag: "unique" },
        { symbol: "К", secondary: "к", sound: "k", speakText: "ка, кофе", example: "кофе", exampleReading: "kofe", exampleMeaning: "coffee", tag: "friend" },
        { symbol: "Л", secondary: "л", sound: "l", speakText: "эль, лето", example: "лето", exampleReading: "leto", exampleMeaning: "summer", tag: "unique" },
        { symbol: "М", secondary: "м", sound: "m", speakText: "эм, мама", example: "мама", exampleReading: "mama", exampleMeaning: "mom", tag: "friend" },
        { symbol: "Н", secondary: "н", sound: "n", speakText: "эн, новый", example: "новый", exampleReading: "novyy", exampleMeaning: "new", tag: "false-friend", note: "False friend! Looks like H, sounds like N." },
        { symbol: "О", secondary: "о", sound: "o / a", speakText: "о, один", example: "один", exampleReading: "odin", exampleMeaning: "one", tag: "friend", note: "Unstressed 'о' relaxes toward 'a' (akanie)." },
        { symbol: "П", secondary: "п", sound: "p", speakText: "пэ, привет", example: "привет", exampleReading: "privet", exampleMeaning: "hi!", tag: "unique" },
        { symbol: "Р", secondary: "р", sound: "r (rolled)", speakText: "эр, работа", example: "работа", exampleReading: "rabota", exampleMeaning: "work", tag: "false-friend", note: "False friend! Looks like P, sounds like rolled R." },
        { symbol: "С", secondary: "с", sound: "s", speakText: "эс, спасибо", example: "спасибо", exampleReading: "spasibo", exampleMeaning: "thank you", tag: "false-friend", note: "False friend! Looks like C, always sounds like S." },
        { symbol: "Т", secondary: "т", sound: "t", speakText: "тэ, тепло", example: "тепло", exampleReading: "teplo", exampleMeaning: "warm", tag: "friend" },
        { symbol: "У", secondary: "у", sound: "oo", speakText: "у, утро", example: "утро", exampleReading: "utro", exampleMeaning: "morning", tag: "false-friend", note: "False friend! Looks like Y, sounds like 'oo'." },
        { symbol: "Ф", secondary: "ф", sound: "f", speakText: "эф, фрукты", example: "фрукты", exampleReading: "frukty", exampleMeaning: "fruit", tag: "unique" },
        { symbol: "Х", secondary: "х", sound: "kh", speakText: "ха, хлеб", example: "хлеб", exampleReading: "khleb", exampleMeaning: "bread", tag: "false-friend", note: "False friend! Like 'ch' in Scottish 'loch'." },
        { symbol: "Ц", secondary: "ц", sound: "ts", speakText: "цэ, центр", example: "центр", exampleReading: "tsentr", exampleMeaning: "center", tag: "unique" },
        { symbol: "Ч", secondary: "ч", sound: "ch", speakText: "че, чай", example: "чай", exampleReading: "chay", exampleMeaning: "tea", tag: "unique" },
        { symbol: "Ш", secondary: "ш", sound: "sh (hard)", speakText: "ша, школа", example: "школа", exampleReading: "shkola", exampleMeaning: "school", tag: "unique" },
        { symbol: "Щ", secondary: "щ", sound: "shch (soft)", speakText: "ща, борщ", example: "борщ", exampleReading: "borshch", exampleMeaning: "borscht", tag: "unique" },
        { symbol: "Ъ", secondary: "ъ", sound: "hard sign", speakText: "твёрдый знак", example: "объект", exampleReading: "obyekt", exampleMeaning: "object", tag: "sign", note: "Silent separator keeping the consonant hard." },
        { symbol: "Ы", secondary: "ы", sound: "ih (deep)", speakText: "ы, сыр", example: "сыр", exampleReading: "syr", exampleMeaning: "cheese", tag: "unique", note: "Say 'ee' while pulling your tongue slightly back." },
        { symbol: "Ь", secondary: "ь", sound: "soft sign", speakText: "мягкий знак, день", example: "день", exampleReading: "den'", exampleMeaning: "day", tag: "sign", note: "Silent — softens (palatalizes) the consonant before it." },
        { symbol: "Э", secondary: "э", sound: "eh", speakText: "э, это", example: "это", exampleReading: "eto", exampleMeaning: "this", tag: "unique" },
        { symbol: "Ю", secondary: "ю", sound: "yu", speakText: "ю, юг", example: "юг", exampleReading: "yug", exampleMeaning: "south", tag: "unique" },
        { symbol: "Я", secondary: "я", sound: "ya", speakText: "я, яблоко", example: "яблоко", exampleReading: "yabloko", exampleMeaning: "apple", tag: "unique" },
      ],
    },
    {
      id: "ru-false-friends",
      label: "7 False Friends",
      description: "Drill the 7 Cyrillic letters that look like English letters but make different sounds.",
      items: [
        { symbol: "В", secondary: "в", sound: "v (NOT b)", speakText: "вода, вокзал", example: "вода", exampleReading: "voda", exampleMeaning: "water", tag: "false-friend", note: "Remember: В = V (as in Vodka / Voda)." },
        { symbol: "Е", secondary: "е", sound: "ye", speakText: "есть, нет", example: "нет", exampleReading: "nyet", exampleMeaning: "no", tag: "false-friend", note: "Soft 'ye' sound." },
        { symbol: "Н", secondary: "н", sound: "n (NOT h)", speakText: "новый, на", example: "новый", exampleReading: "novyy", exampleMeaning: "new", tag: "false-friend", note: "Think of Н as an 'N' with a flat bridge." },
        { symbol: "Р", secondary: "р", sound: "r (NOT p)", speakText: "русский, работа", example: "русский", exampleReading: "russkiy", exampleMeaning: "Russian", tag: "false-friend", note: "Comes from Greek Rho (Ρ) — always rolled R." },
        { symbol: "С", secondary: "с", sound: "s (NOT k)", speakText: "спасибо, свежий", example: "спасибо", exampleReading: "spasibo", exampleMeaning: "thank you", tag: "false-friend", note: "Always 's', never 'k'." },
        { symbol: "У", secondary: "у", sound: "oo (NOT y)", speakText: "утро, улица", example: "утро", exampleReading: "utro", exampleMeaning: "morning", tag: "false-friend", note: "Pronounced like 'oo' in 'moon'." },
        { symbol: "Х", secondary: "х", sound: "kh (NOT x)", speakText: "хлеб, хорошо", example: "хорошо", exampleReading: "khorosho", exampleMeaning: "good / well", tag: "false-friend", note: "Soft breathy 'kh' from the back of the throat." },
      ],
    },
  ],
};

export const ALPHABETS: LanguageAlphabet[] = [
  VENEZUELAN_SPANISH_ALPHABET,
  JAPANESE_ALPHABET,
  CHINESE_ALPHABET,
  RUSSIAN_ALPHABET,
];

export function getAlphabetForCourse(courseId?: number): LanguageAlphabet {
  return ALPHABETS.find((a) => a.courseId === courseId) ?? ALPHABETS[0];
}

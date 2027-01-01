import { CURRICULUM } from "./curriculum";

export interface DictionaryEntry {
  word: string;
  partOfSpeech: string;
  pronunciation?: string;
  definition: string;
  note?: string;
}

export interface TextToken {
  text: string;
  isWord: boolean;
}

const ES_DICT: Record<string, Omit<DictionaryEntry, "word">> = {
  son: { partOfSpeech: "verb (ser)", definition: "they are / it is (used for telling time)" },
  las: { partOfSpeech: "article", definition: "the (feminine plural)" },
  los: { partOfSpeech: "article", definition: "the (masculine plural)" },
  la: { partOfSpeech: "article", definition: "the (feminine singular)" },
  el: { partOfSpeech: "article", definition: "the (masculine singular)" },
  un: { partOfSpeech: "article", definition: "a / an (masculine)" },
  una: { partOfSpeech: "article", definition: "a / an (feminine)" },
  ocho: { partOfSpeech: "number", definition: "eight" },
  dos: { partOfSpeech: "number", definition: "two" },
  de: { partOfSpeech: "preposition", definition: "of / from / in" },
  del: { partOfSpeech: "contraction", definition: "of the / from the (de + el)" },
  en: { partOfSpeech: "preposition", definition: "in / on / at" },
  a: { partOfSpeech: "preposition", definition: "to / at" },
  al: { partOfSpeech: "contraction", definition: "to the (a + el)" },
  con: { partOfSpeech: "preposition", definition: "with" },
  sin: { partOfSpeech: "preposition", definition: "without" },
  por: { partOfSpeech: "preposition", definition: "for / by / through" },
  entre: { partOfSpeech: "preposition", definition: "between / among / through" },
  y: { partOfSpeech: "conjunction", definition: "and" },
  que: { partOfSpeech: "conjunction / pronoun", definition: "that / which / for" },
  qué: { partOfSpeech: "interrogative", definition: "what / how (in exclamations like '¡Qué fino!')" },
  cómo: { partOfSpeech: "interrogative", definition: "how" },
  cuando: { partOfSpeech: "conjunction", definition: "when" },
  mientras: { partOfSpeech: "conjunction", definition: "while / meanwhile" },
  tanto: { partOfSpeech: "adverb", definition: "so much ('mientras tanto' = meanwhile)" },
  mañana: { partOfSpeech: "noun", definition: "morning (or tomorrow)" },
  caracas: { partOfSpeech: "proper noun", definition: "Caracas — capital city of Venezuela" },
  hace: { partOfSpeech: "verb (hacer)", definition: "makes / does; used for weather ('hace brisa' = there is a breeze)" },
  brisa: { partOfSpeech: "noun", definition: "breeze / cool wind" },
  muy: { partOfSpeech: "adverb", definition: "very" },
  sabrosa: { partOfSpeech: "adjective", definition: "delicious, pleasant, or enjoyable", note: "In Venezuela, 'sabroso/a' also describes a lovely breeze or cozy mood." },
  épale: { partOfSpeech: "interjection", definition: "Hey there! / Hi!", note: "Iconic friendly Venezuelan greeting." },
  señora: { partOfSpeech: "noun", definition: "Mrs. / ma'am / lady" },
  rosa: { partOfSpeech: "proper noun", definition: "Rosa (common name; also means 'rose')" },
  más: { partOfSpeech: "adverb", definition: "more ('¿Qué más?' = What's up?)" },
  amaneció: { partOfSpeech: "verb (amanecer)", definition: "woke up / started the morning (formal 'usted')", note: "'¿Cómo amaneció?' is a warm Venezuelan way to ask how someone's morning is going." },
  hoy: { partOfSpeech: "adverb", definition: "today" },
  todo: { partOfSpeech: "pronoun", definition: "everything / all" },
  chévere: { partOfSpeech: "adjective", definition: "cool, awesome, great, wonderful", note: "Signature Venezuelan everyday expression." },
  mi: { partOfSpeech: "possessive", definition: "my" },
  pana: { partOfSpeech: "noun", definition: "close friend, buddy, pal", note: "'De pana' means 'seriously / honestly' in Venezuela." },
  te: { partOfSpeech: "pronoun", definition: "to you / yourself (informal)" },
  nos: { partOfSpeech: "pronoun", definition: "us / to us" },
  le: { partOfSpeech: "pronoun", definition: "to him / to her / to it" },
  provoca: { partOfSpeech: "verb (provocar)", definition: "makes you feel like / tempts / craves", note: "Venezuelans say '¿Qué te provoca?' for 'What are you in the mood for?'." },
  desayunar: { partOfSpeech: "verb", definition: "to eat breakfast" },
  ahorita: { partOfSpeech: "adverb", definition: "right now / in a little bit", note: "In Venezuela, 'ahorita' can mean right this moment or soon." },
  dame: { partOfSpeech: "verb (dar + me)", definition: "give me" },
  arepa: { partOfSpeech: "noun", definition: "traditional Venezuelan grilled or baked cornmeal flatbread", note: "Stuffed with savory fillings like reina pepiada, queso, or dominó." },
  reina: { partOfSpeech: "noun", definition: "queen ('reina pepiada' = iconic chicken & avocado arepa)" },
  pepiada: { partOfSpeech: "adjective", definition: "curvy / dressed up — part of 'reina pepiada'", note: "Named in honor of Miss World 1955 Susana Duijm from Venezuela." },
  bien: { partOfSpeech: "adverb", definition: "well / generously / very" },
  resuelta: { partOfSpeech: "adjective", definition: "generously stuffed / hearty", note: "In Venezuela, 'una arepa bien resuelta' means packed full of filling!" },
  guayoyo: { partOfSpeech: "noun", definition: "light, smooth Venezuelan black coffee", note: "More diluted and mellow than espresso — drunk all day in Venezuela." },
  favor: { partOfSpeech: "noun", definition: "favor ('por favor' = please)" },
  orden: { partOfSpeech: "noun", definition: "order / service ('¡A la orden!' = You're welcome / At your service)" },
  también: { partOfSpeech: "adverb", definition: "also / too" },
  acaban: { partOfSpeech: "verb (acabar)", definition: "they just finished ('acaban de salir' = just came out)" },
  salir: { partOfSpeech: "verb", definition: "to come out / to leave" },
  tequeños: { partOfSpeech: "noun (plural)", definition: "crispy fried dough sticks stuffed with Venezuelan white cheese", note: "Essential snack at Venezuelan breakfasts and parties." },
  calienticos: { partOfSpeech: "adjective", definition: "piping hot / nicely warm (affectionate diminutive)", note: "Venezuelans love '-ico/-ica' diminutives like 'calientico' and 'ratico'." },
  fino: { partOfSpeech: "adjective", definition: "nice / cool / awesome", note: "'¡Qué fino!' is a warm Venezuelan way to say 'How nice!'." },
  ponme: { partOfSpeech: "verb (poner + me)", definition: "put for me / add for me (when ordering food)" },
  aquí: { partOfSpeech: "adverb", definition: "here" },
  está: { partOfSpeech: "verb (estar)", definition: "is (state, taste, or location)" },
  buenísimo: { partOfSpeech: "adjective", definition: "super delicious / amazing" },
  miles: { partOfSpeech: "noun", definition: "thousands" },
  viajeros: { partOfSpeech: "noun", definition: "travelers" },
  visitan: { partOfSpeech: "verb (visitar)", definition: "they visit" },
  cada: { partOfSpeech: "determiner", definition: "every / each" },
  año: { partOfSpeech: "noun", definition: "year" },
  paisajes: { partOfSpeech: "noun", definition: "landscapes / sceneries" },
  famosos: { partOfSpeech: "adjective", definition: "famous" },
  venezuela: { partOfSpeech: "proper noun", definition: "Venezuela" },
  andes: { partOfSpeech: "proper noun", definition: "the Andes mountain range" },
  teleférico: { partOfSpeech: "noun", definition: "cable car (Mérida's Mukumbarí is the highest in the world)" },
  mérida: { partOfSpeech: "proper noun", definition: "Mérida — Andean university city in western Venezuela" },
  sube: { partOfSpeech: "verb (subir)", definition: "climbs / goes up" },
  montañas: { partOfSpeech: "noun", definition: "mountains" },
  frescas: { partOfSpeech: "adjective", definition: "cool / fresh" },
  nubes: { partOfSpeech: "noun", definition: "clouds" },
  blancas: { partOfSpeech: "adjective", definition: "white" },
  sur: { partOfSpeech: "noun", definition: "south" },
  salto: { partOfSpeech: "noun", definition: "waterfall / leap ('Salto Ángel' = Angel Falls)" },
  ángel: { partOfSpeech: "proper noun", definition: "Angel (Salto Ángel — world's tallest uninterrupted waterfall)" },
  cae: { partOfSpeech: "verb (caer)", definition: "falls / drops" },
  casi: { partOfSpeech: "adverb", definition: "almost / nearly" },
  kilómetro: { partOfSpeech: "noun", definition: "kilometer" },
  medio: { partOfSpeech: "noun", definition: "middle ('en medio de' = in the middle of)" },
  selva: { partOfSpeech: "noun", definition: "jungle / rainforest" },
  canaima: { partOfSpeech: "proper noun", definition: "Canaima National Park in southern Venezuela" },
  caribe: { partOfSpeech: "proper noun", definition: "the Caribbean Sea" },
  playas: { partOfSpeech: "noun", definition: "beaches" },
  roques: { partOfSpeech: "proper noun", definition: "Los Roques — turquoise Caribbean archipelago in Venezuela" },
  brillan: { partOfSpeech: "verb (brillar)", definition: "they shine / sparkle" },
  agua: { partOfSpeech: "noun", definition: "water" },
  azul: { partOfSpeech: "adjective", definition: "blue" },
  turquesa: { partOfSpeech: "adjective", definition: "turquoise" },
  guías: { partOfSpeech: "noun", definition: "guides" },
  locales: { partOfSpeech: "adjective", definition: "local" },
  invitan: { partOfSpeech: "verb (invitar)", definition: "they invite" },
  visitantes: { partOfSpeech: "noun", definition: "visitors" },
  pena: { partOfSpeech: "noun", definition: "shyness / embarrassment", note: "In Venezuela, 'sin pena' means 'don't be shy / feel right at home!'." },
  probar: { partOfSpeech: "verb", definition: "to try / to taste" },
  cachapa: { partOfSpeech: "noun", definition: "sweet fresh-corn griddle pancake folded with soft white cheese" },
  papelón: { partOfSpeech: "noun", definition: "unrefined sugarcane loaf ('papelón con limón' = iced sugarcane limeade)" },
  limón: { partOfSpeech: "noun", definition: "lime / lemon" },
  canta: { partOfSpeech: "verb (cantar)", definition: "sings" },
  cuatro: { partOfSpeech: "noun", definition: "traditional Venezuelan four-string folk guitar (also number 4)" },
  temprano: { partOfSpeech: "adverb", definition: "early" },
  sale: { partOfSpeech: "verb (salir)", definition: "rises / comes out" },
  sol: { partOfSpeech: "noun", definition: "sun" },
  huele: { partOfSpeech: "verb (oler)", definition: "smells (like)" },
  caliente: { partOfSpeech: "adjective", definition: "hot / warm" },
  café: { partOfSpeech: "noun", definition: "coffee" },
  marrón: { partOfSpeech: "noun / adj", definition: "half-coffee, half-milk Venezuelan coffee (lit. brown)" },
  vamos: { partOfSpeech: "verb (ir)", definition: "let's go / we go" },
  caminar: { partOfSpeech: "verb", definition: "to walk" },
  ávila: { partOfSpeech: "proper noun", definition: "Mount Ávila (Waraira Repano) overlooking Caracas" },
  viene: { partOfSpeech: "verb (venir)", definition: "comes" },
  saludar: { partOfSpeech: "verb", definition: "to greet" },
  alegría: { partOfSpeech: "noun", definition: "joy / happiness" },
  ganas: { partOfSpeech: "noun (plural)", definition: "desire / energy / enthusiasm" },
  echamos: { partOfSpeech: "verb (echar)", definition: "we put in ('le echamos pichón' = we give it our all!)" },
  pichón: { partOfSpeech: "noun", definition: "effort / drive in the Venezuelan idiom 'echarle pichón' (to work hard & push through)" },
  vida: { partOfSpeech: "noun", definition: "life" },
  cantando: { partOfSpeech: "gerund (cantar)", definition: "singing" },
  esta: { partOfSpeech: "demonstrative", definition: "this (feminine)" },
  canción: { partOfSpeech: "noun", definition: "song" },
  estadio: { partOfSpeech: "noun", definition: "stadium" },
  universitario: { partOfSpeech: "adjective", definition: "university (Estadio Universitario in Caracas)" },
  lleno: { partOfSpeech: "adjective", definition: "full / packed" },
  gorras: { partOfSpeech: "noun (plural)", definition: "baseball caps" },
  banderas: { partOfSpeech: "noun (plural)", definition: "flags" },
  entradas: { partOfSpeech: "noun (plural)", definition: "tickets / admissions" },
  juego: { partOfSpeech: "noun", definition: "game / match" },
  puestos: { partOfSpeech: "noun (plural)", definition: "seats / spots" },
  terreno: { partOfSpeech: "noun", definition: "playing field" },
  nota: { partOfSpeech: "noun", definition: "vibe / awesome thing ('¡Qué nota!' = How awesome!)", note: "Beloved Venezuelan expression of excitement." },
  batazo: { partOfSpeech: "noun", definition: "big baseball hit / home-run swing" },
  pelota: { partOfSpeech: "noun", definition: "ball (baseball)" },
  gradas: { partOfSpeech: "noun (plural)", definition: "stadium stands / bleachers" },
  béisbol: { partOfSpeech: "noun", definition: "baseball — Venezuela's #1 national pastime" },
  corazón: { partOfSpeech: "noun", definition: "heart" },
  chuao: { partOfSpeech: "proper noun", definition: "Chuao — coastal Venezuelan village renowned for world-class cacao" },
  cosecha: { partOfSpeech: "verb (cosechar)", definition: "harvests" },
  cacaos: { partOfSpeech: "noun (plural)", definition: "cacao / cocoa beans" },
  granos: { partOfSpeech: "noun (plural)", definition: "beans / grains" },
  postres: { partOfSpeech: "noun (plural)", definition: "desserts" },
  colada: { partOfSpeech: "adjective", definition: "brewed / strained ('recién colada' = freshly brewed coffee)" },
  criollo: { partOfSpeech: "adjective", definition: "traditional local Venezuelan", note: "Describes authentic Venezuelan food, music, and warmth." },
  mercado: { partOfSpeech: "noun", definition: "market (Mercado de Chacao is a famous Caracas farmers market)" },
  mangos: { partOfSpeech: "noun (plural)", definition: "mangoes" },
  parchita: { partOfSpeech: "noun", definition: "passion fruit", note: "Venezuelan word for maracuyá — made into refreshing jugo de parchita!" },
  cambur: { partOfSpeech: "noun", definition: "banana", note: "In Venezuela, sweet bananas are always called 'cambur' (never 'plátano', which is plantain)." },
  maduro: { partOfSpeech: "adjective", definition: "ripe" },
  ñapa: { partOfSpeech: "noun", definition: "a free little extra bonus from a vendor ('de ñapa')", note: "Classic Venezuelan market hospitality!" },
  telita: { partOfSpeech: "noun", definition: "soft, creamy, stretchy Venezuelan white cheese — heavenly inside hot arepas!" },
  divino: { partOfSpeech: "adjective", definition: "heavenly / delicious / wonderful" },
};

const JP_DICT: Record<string, Omit<DictionaryEntry, "word">> = {
  おはよう: { partOfSpeech: "greeting", pronunciation: "ohayou", definition: "Good morning (casual)" },
  えき: { partOfSpeech: "noun", pronunciation: "eki", definition: "train station" },
  は: { partOfSpeech: "particle", pronunciation: "wa", definition: "topic marker ('as for...')" },
  とても: { partOfSpeech: "adverb", pronunciation: "totemo", definition: "very / really" },
  にぎやか: { partOfSpeech: "na-adjective", pronunciation: "nigiyaka", definition: "lively / bustling" },
  です: { partOfSpeech: "copula", pronunciation: "desu", definition: "is / am / are (polite)" },
  ね: { partOfSpeech: "particle", pronunciation: "ne", definition: "isn't it? / right? (seeks agreement)" },
  ともだち: { partOfSpeech: "noun", pronunciation: "tomodachi", definition: "friend" },
  でんしゃ: { partOfSpeech: "noun", pronunciation: "densha", definition: "train (electric)" },
  あと: { partOfSpeech: "noun / adv", pronunciation: "ato", definition: "remaining / in (X minutes)" },
  ごふん: { partOfSpeech: "time", pronunciation: "go-fun", definition: "five minutes" },
  すみません: { partOfSpeech: "expression", pronunciation: "sumimasen", definition: "excuse me / sorry" },
  おちゃ: { partOfSpeech: "noun", pronunciation: "ocha", definition: "green tea" },
  を: { partOfSpeech: "particle", pronunciation: "wo (o)", definition: "direct object marker" },
  ふたつ: { partOfSpeech: "counter", pronunciation: "futatsu", definition: "two (things)" },
  ください: { partOfSpeech: "expression", pronunciation: "kudasai", definition: "please give me" },
  ありがとう: { partOfSpeech: "expression", pronunciation: "arigatou", definition: "thank you" },
  ございます: { partOfSpeech: "polite verb", pronunciation: "gozaimasu", definition: "polite intensifier ('arigatou gozaimasu' = thank you very much)" },
  この: { partOfSpeech: "demonstrative", pronunciation: "kono", definition: "this (+ noun)" },
  おいしい: { partOfSpeech: "i-adjective", pronunciation: "oishii", definition: "delicious / tasty" },
  さあ: { partOfSpeech: "interjection", pronunciation: "saa", definition: "come on! / well then!" },
  きょうと: { partOfSpeech: "proper noun", pronunciation: "Kyouto", definition: "Kyoto (historic city in Japan)" },
  の: { partOfSpeech: "particle", pronunciation: "no", definition: "possessive / linking particle ('of')" },
  ホテル: { partOfSpeech: "noun (katakana)", pronunciation: "hoteru", definition: "hotel" },
  へ: { partOfSpeech: "particle", pronunciation: "e", definition: "toward / to (direction)" },
  いきましょう: { partOfSpeech: "verb (iku)", pronunciation: "ikimashou", definition: "let's go!" },
  きょう: { partOfSpeech: "noun", pronunciation: "kyou", definition: "today" },
  あたたかい: { partOfSpeech: "i-adjective", pronunciation: "atatakai", definition: "warm" },
  はる: { partOfSpeech: "noun", pronunciation: "haru", definition: "spring (season)" },
  ひ: { partOfSpeech: "noun", pronunciation: "hi", definition: "day / sun" },
  たくさん: { partOfSpeech: "noun / adv", pronunciation: "takusan", definition: "many / a lot" },
  かぞく: { partOfSpeech: "noun", pronunciation: "kazoku", definition: "family" },
  と: { partOfSpeech: "particle", pronunciation: "to", definition: "and / with" },
  が: { partOfSpeech: "particle", pronunciation: "ga", definition: "subject marker" },
  こうえん: { partOfSpeech: "noun", pronunciation: "kouen", definition: "park" },
  いきます: { partOfSpeech: "verb (iku)", pronunciation: "ikimasu", definition: "go / are going (polite)" },
  みんな: { partOfSpeech: "pronoun", pronunciation: "minna", definition: "everyone / everybody" },
  で: { partOfSpeech: "particle", pronunciation: "de", definition: "by means of / together / at" },
  のんで: { partOfSpeech: "verb (nomu)", pronunciation: "nonde", definition: "drink and... (te-form)" },
  すし: { partOfSpeech: "noun", pronunciation: "sushi", definition: "sushi" },
  や: { partOfSpeech: "particle", pronunciation: "ya", definition: "and (non-exhaustive list)" },
  ごはん: { partOfSpeech: "noun", pronunciation: "gohan", definition: "cooked rice / meal" },
  たべます: { partOfSpeech: "verb (taberu)", pronunciation: "tabemasu", definition: "eat / will eat (polite)" },
  あした: { partOfSpeech: "noun", pronunciation: "ashita", definition: "tomorrow" },
  も: { partOfSpeech: "particle", pronunciation: "mo", definition: "also / too" },
  てんき: { partOfSpeech: "noun", pronunciation: "tenki", definition: "weather" },
  いい: { partOfSpeech: "i-adjective", pronunciation: "ii", definition: "good / nice" },
  りょこう: { partOfSpeech: "noun", pronunciation: "ryokou", definition: "travel / trip" },
  しませんか: { partOfSpeech: "verb (suru)", pronunciation: "shimasen ka", definition: "won't you do...? / how about...?" },
  いち: { partOfSpeech: "number", pronunciation: "ichi", definition: "one" },
  に: { partOfSpeech: "number", pronunciation: "ni", definition: "two" },
  さん: { partOfSpeech: "number", pronunciation: "san", definition: "three" },
  あさ: { partOfSpeech: "noun", pronunciation: "asa", definition: "morning" },
  きた: { partOfSpeech: "verb (kuru)", pronunciation: "kita", definition: "came / has arrived" },
  のみましょう: { partOfSpeech: "verb (nomu)", pronunciation: "nomimashou", definition: "let's drink!" },
  あかい: { partOfSpeech: "i-adjective", pronunciation: "akai", definition: "red" },
  りんご: { partOfSpeech: "noun", pronunciation: "ringo", definition: "apple" },
  しろい: { partOfSpeech: "i-adjective", pronunciation: "shiroi", definition: "white" },
  いらっしゃいませ: { partOfSpeech: "greeting", pronunciation: "irasshaimase", definition: "Welcome! (to a shop or restaurant)" },
  ふたり: { partOfSpeech: "counter", pronunciation: "futari", definition: "two people" },
  ラーメン: { partOfSpeech: "noun", pronunciation: "raamen", definition: "ramen noodle soup" },
  メニュー: { partOfSpeech: "noun", pronunciation: "menyuu", definition: "menu" },
  みそ: { partOfSpeech: "noun", pronunciation: "miso", definition: "miso (fermented soybean paste)" },
  ぎょうざ: { partOfSpeech: "noun", pronunciation: "gyouza", definition: "pan-fried gyoza dumplings" },
  しょうゆ: { partOfSpeech: "noun", pronunciation: "shouyu", definition: "soy sauce" },
  つめたい: { partOfSpeech: "i-adjective", pronunciation: "tsumetai", definition: "cold (to the touch / drinks)" },
  みず: { partOfSpeech: "noun", pronunciation: "mizu", definition: "water" },
  いただきます: { partOfSpeech: "expression", pronunciation: "itadakimasu", definition: "Thank you for the meal (said before eating)" },
  スープ: { partOfSpeech: "noun", pronunciation: "suupu", definition: "soup / broth" },
  しんかんせん: { partOfSpeech: "noun", pronunciation: "shinkansen", definition: "Japanese bullet train" },
  はやい: { partOfSpeech: "i-adjective", pronunciation: "hayai", definition: "fast / early" },
  まど: { partOfSpeech: "noun", pronunciation: "mado", definition: "window" },
  ふじさん: { partOfSpeech: "proper noun", pronunciation: "Fujisan", definition: "Mount Fuji" },
  おべんとう: { partOfSpeech: "noun", pronunciation: "obentou", definition: "boxed bento lunch" },
  しずか: { partOfSpeech: "na-adjective", pronunciation: "shizuka", definition: "quiet / peaceful" },
  きれい: { partOfSpeech: "na-adjective", pronunciation: "kirei", definition: "clean / pretty" },
  おてら: { partOfSpeech: "noun", pronunciation: "otera", definition: "Buddhist temple" },
  さんぽ: { partOfSpeech: "noun", pronunciation: "sanpo", definition: "stroll / walk" },
  もみじ: { partOfSpeech: "noun", pronunciation: "momiji", definition: "autumn maple leaves" },
  あおい: { partOfSpeech: "i-adjective", pronunciation: "aoi", definition: "blue" },
  ジャケット: { partOfSpeech: "noun", pronunciation: "jaketto", definition: "jacket" },
  いくら: { partOfSpeech: "interrogative", pronunciation: "ikura", definition: "how much (price)?" },
  サイズ: { partOfSpeech: "noun", pronunciation: "saizu", definition: "size" },
  カード: { partOfSpeech: "noun", pronunciation: "kaado", definition: "credit / debit card" },
  だいじょうぶ: { partOfSpeech: "na-adjective", pronunciation: "daijoubu", definition: "okay / all right" },
  プレゼント: { partOfSpeech: "noun", pronunciation: "purezento", definition: "gift / present" },
};

const CN_DICT: Record<string, Omit<DictionaryEntry, "word">> = {
  你好: { partOfSpeech: "greeting", pronunciation: "nǐ hǎo", definition: "hello / hi" },
  好久不见: { partOfSpeech: "idiom", pronunciation: "hǎojiǔ bújiàn", definition: "long time no see!" },
  今天: { partOfSpeech: "noun", pronunciation: "jīntiān", definition: "today" },
  明天: { partOfSpeech: "noun", pronunciation: "míngtiān", definition: "tomorrow" },
  现在: { partOfSpeech: "noun", pronunciation: "xiànzài", definition: "now / nowadays" },
  每天: { partOfSpeech: "adverb", pronunciation: "měitiān", definition: "every day" },
  谢谢: { partOfSpeech: "verb", pronunciation: "xièxie", definition: "thank you" },
  再见: { partOfSpeech: "expression", pronunciation: "zàijiàn", definition: "goodbye / see you again" },
  学习: { partOfSpeech: "verb", pronunciation: "xuéxí", definition: "to study / to learn" },
  中文: { partOfSpeech: "noun", pronunciation: "Zhōngwén", definition: "Chinese language" },
  太好了: { partOfSpeech: "expression", pronunciation: "tài hǎo le", definition: "awesome! / wonderful!" },
  我们: { partOfSpeech: "pronoun", pronunciation: "wǒmen", definition: "we / us" },
  他们: { partOfSpeech: "pronoun", pronunciation: "tāmen", definition: "they / them" },
  喝茶: { partOfSpeech: "verb phrase", pronunciation: "hē chá", definition: "to drink tea" },
  还是: { partOfSpeech: "conjunction", pronunciation: "háishi", definition: "or (used in questions)" },
  咖啡: { partOfSpeech: "noun", pronunciation: "kāfēi", definition: "coffee" },
  喜欢: { partOfSpeech: "verb", pronunciation: "xǐhuan", definition: "to like" },
  请问: { partOfSpeech: "polite phrase", pronunciation: "qǐngwèn", definition: "excuse me, may I ask..." },
  这个: { partOfSpeech: "demonstrative", pronunciation: "zhège", definition: "this (one)" },
  多少钱: { partOfSpeech: "question", pronunciation: "duōshao qián", definition: "how much money does it cost?" },
  不贵: { partOfSpeech: "adjective", pronunciation: "bú guì", definition: "not expensive / affordable" },
  而且: { partOfSpeech: "conjunction", pronunciation: "érqiě", definition: "and also / moreover" },
  这里: { partOfSpeech: "pronoun", pronunciation: "zhèlǐ", definition: "here" },
  点心: { partOfSpeech: "noun", pronunciation: "diǎnxīn", definition: "dim sum / light snacks / pastries" },
  好吃: { partOfSpeech: "adjective", pronunciation: "hǎochī", definition: "delicious / tasty" },
  很多: { partOfSpeech: "adjective", pronunciation: "hěn duō", definition: "many / a lot of" },
  家庭: { partOfSpeech: "noun", pronunciation: "jiātíng", definition: "family / household" },
  火车站: { partOfSpeech: "noun", pronunciation: "huǒchēzhàn", definition: "train station" },
  火车: { partOfSpeech: "noun", pronunciation: "huǒchē", definition: "train" },
  别的: { partOfSpeech: "adjective", pronunciation: "bié de", definition: "other / another" },
  城市: { partOfSpeech: "noun", pronunciation: "chéngshì", definition: "city" },
  旅行: { partOfSpeech: "verb / noun", pronunciation: "lǚxíng", definition: "to travel / trip" },
  干净: { partOfSpeech: "adjective", pronunciation: "gānjìng", definition: "clean" },
  还有: { partOfSpeech: "verb", pronunciation: "hái yǒu", definition: "also has / furthermore" },
  地图: { partOfSpeech: "noun", pronunciation: "dìtú", definition: "map" },
  商店: { partOfSpeech: "noun", pronunciation: "shāngdiàn", definition: "shop / store" },
  爸爸: { partOfSpeech: "noun", pronunciation: "bàba", definition: "dad / father" },
  妈妈: { partOfSpeech: "noun", pronunciation: "māma", definition: "mom / mother" },
  上海: { partOfSpeech: "proper noun", pronunciation: "Shànghǎi", definition: "Shanghai" },
  市中心: { partOfSpeech: "noun", pronunciation: "shìzhōngxīn", definition: "downtown / city center" },
  酒店: { partOfSpeech: "noun", pronunciation: "jiǔdiàn", definition: "hotel" },
  水果: { partOfSpeech: "noun", pronunciation: "shuǐguǒ", definition: "fruit" },
  热茶: { partOfSpeech: "noun", pronunciation: "rè chá", definition: "hot tea" },
  米饭: { partOfSpeech: "noun", pronunciation: "mǐfàn", definition: "cooked rice" },
  新的一天: { partOfSpeech: "phrase", pronunciation: "xīn de yì tiān", definition: "a new day" },
  一杯: { partOfSpeech: "measure", pronunciation: "yì bēi", definition: "a cup / glass of" },
  一个: { partOfSpeech: "measure", pronunciation: "yí gè", definition: "one / a (general classifier)" },
  苹果: { partOfSpeech: "noun", pronunciation: "píngguǒ", definition: "apple" },
  朋友: { partOfSpeech: "noun", pronunciation: "péngyou", definition: "friend" },
  学校: { partOfSpeech: "noun", pronunciation: "xuéxiào", definition: "school" },
  开心: { partOfSpeech: "adjective", pronunciation: "kāixīn", definition: "happy / joyful" },
  一: { partOfSpeech: "number", pronunciation: "yī", definition: "one" },
  二: { partOfSpeech: "number", pronunciation: "èr", definition: "two" },
  三: { partOfSpeech: "number", pronunciation: "sān", definition: "three" },
  我: { partOfSpeech: "pronoun", pronunciation: "wǒ", definition: "I / me" },
  你: { partOfSpeech: "pronoun", pronunciation: "nǐ", definition: "you" },
  很: { partOfSpeech: "adverb", pronunciation: "hěn", definition: "very" },
  好: { partOfSpeech: "adjective", pronunciation: "hǎo", definition: "good / well" },
  吗: { partOfSpeech: "particle", pronunciation: "ma", definition: "yes/no question particle" },
  都: { partOfSpeech: "adverb", pronunciation: "dōu", definition: "all / both / always" },
  在: { partOfSpeech: "preposition", pronunciation: "zài", definition: "at / in / currently doing" },
  喝: { partOfSpeech: "verb", pronunciation: "hē", definition: "to drink" },
  吃: { partOfSpeech: "verb", pronunciation: "chī", definition: "to eat" },
  茶: { partOfSpeech: "noun", pronunciation: "chá", definition: "tea" },
  水: { partOfSpeech: "noun", pronunciation: "shuǐ", definition: "water" },
  的: { partOfSpeech: "particle", pronunciation: "de", definition: "possessive / descriptive linker" },
  坐: { partOfSpeech: "verb", pronunciation: "zuò", definition: "to sit / to ride (transport)" },
  去: { partOfSpeech: "verb", pronunciation: "qù", definition: "to go" },
  大: { partOfSpeech: "adjective", pronunciation: "dà", definition: "big / large" },
  也: { partOfSpeech: "adverb", pronunciation: "yě", definition: "also / too" },
  和: { partOfSpeech: "conjunction", pronunciation: "hé", definition: "and" },
  住: { partOfSpeech: "verb", pronunciation: "zhù", definition: "to live / to stay" },
  想: { partOfSpeech: "verb", pronunciation: "xiǎng", definition: "to want / to think" },
  买: { partOfSpeech: "verb", pronunciation: "mǎi", definition: "to buy" },
  真: { partOfSpeech: "adverb", pronunciation: "zhēn", definition: "truly / really" },
  夜市: { partOfSpeech: "noun", pronunciation: "yèshì", definition: "night market" },
  热闹: { partOfSpeech: "adjective", pronunciation: "rènao", definition: "lively / bustling" },
  灯光: { partOfSpeech: "noun", pronunciation: "dēngguāng", definition: "lights / lighting" },
  漂亮: { partOfSpeech: "adjective", pronunciation: "piàoliang", definition: "pretty / beautiful" },
  小吃: { partOfSpeech: "noun", pronunciation: "xiǎochī", definition: "street snacks / local bites" },
  饺子: { partOfSpeech: "noun", pronunciation: "jiǎozi", definition: "dumplings" },
  老板: { partOfSpeech: "noun", pronunciation: "lǎobǎn", definition: "boss / shop owner" },
  奶茶: { partOfSpeech: "noun", pronunciation: "nǎichá", definition: "milk tea / bubble tea" },
  小心: { partOfSpeech: "verb / adj", pronunciation: "xiǎoxīn", definition: "be careful" },
  周末: { partOfSpeech: "noun", pronunciation: "zhōumò", definition: "weekend" },
  春天: { partOfSpeech: "noun", pronunciation: "chūntiān", definition: "spring (season)" },
  公园: { partOfSpeech: "noun", pronunciation: "gōngyuán", definition: "park" },
  太极拳: { partOfSpeech: "noun", pronunciation: "tàijíquán", definition: "tai chi martial art & exercise" },
  跑步: { partOfSpeech: "verb", pronunciation: "pǎobù", definition: "to jog / run" },
  音乐: { partOfSpeech: "noun", pronunciation: "yīnyuè", definition: "music" },
  放风筝: { partOfSpeech: "verb phrase", pronunciation: "fàng fēngzheng", definition: "to fly a kite" },
  运动: { partOfSpeech: "verb / noun", pronunciation: "yùndòng", definition: "exercise / sports" },
  海边: { partOfSpeech: "noun", pronunciation: "hǎibiān", definition: "seaside / beach" },
  沙滩: { partOfSpeech: "noun", pronunciation: "shātān", definition: "sandy beach" },
  火车票: { partOfSpeech: "noun", pronunciation: "huǒchēpiào", definition: "train ticket" },
  天气预报: { partOfSpeech: "noun", pronunciation: "tiānqì yùbào", definition: "weather forecast" },
  晴天: { partOfSpeech: "noun", pronunciation: "qíngtiān", definition: "sunny day" },
  相机: { partOfSpeech: "noun", pronunciation: "xiàngjī", definition: "camera" },
  太阳镜: { partOfSpeech: "noun", pronunciation: "tàiyángjìng", definition: "sunglasses" },
  防晒霜: { partOfSpeech: "noun", pronunciation: "fángshàishuāng", definition: "sunscreen" },
  海鲜: { partOfSpeech: "noun", pronunciation: "hǎixiān", definition: "seafood" },
  新鲜: { partOfSpeech: "adjective", pronunciation: "xīnxiān", definition: "fresh" },
};

const RU_DICT: Record<string, Omit<DictionaryEntry, "word">> = {
  доброе: { partOfSpeech: "adjective", pronunciation: "dobroye", definition: "good / kind (neuter — 'Доброе утро' = Good morning)" },
  утро: { partOfSpeech: "noun", pronunciation: "utro", definition: "morning" },
  друг: { partOfSpeech: "noun", pronunciation: "drug", definition: "friend" },
  как: { partOfSpeech: "adverb", pronunciation: "kak", definition: "how" },
  дела: { partOfSpeech: "noun (plural)", pronunciation: "dela", definition: "affairs / things ('Как дела?' = How are you?)" },
  сегодня: { partOfSpeech: "adverb", pronunciation: "segodnya", definition: "today" },
  привет: { partOfSpeech: "greeting", pronunciation: "privet", definition: "hi! / hey!" },
  анна: { partOfSpeech: "proper noun", pronunciation: "Anna", definition: "Anna" },
  всё: { partOfSpeech: "pronoun", pronunciation: "vsyo", definition: "everything / all" },
  хорошо: { partOfSpeech: "adverb", pronunciation: "khorosho", definition: "good / well" },
  но: { partOfSpeech: "conjunction", pronunciation: "no", definition: "but / though" },
  на: { partOfSpeech: "preposition", pronunciation: "na", definition: "on / at" },
  улице: { partOfSpeech: "noun (prep.)", pronunciation: "ulitse", definition: "outside / on the street (from 'улица')" },
  холодно: { partOfSpeech: "adverb", pronunciation: "kholodno", definition: "cold" },
  тогда: { partOfSpeech: "adverb", pronunciation: "togda", definition: "then / in that case" },
  давай: { partOfSpeech: "particle", pronunciation: "davay", definition: "let's! / come on!" },
  пить: { partOfSpeech: "verb", pronunciation: "pit", definition: "to drink" },
  горячий: { partOfSpeech: "adjective", pronunciation: "goryachiy", definition: "hot" },
  чай: { partOfSpeech: "noun", pronunciation: "chay", definition: "tea" },
  и: { partOfSpeech: "conjunction", pronunciation: "i", definition: "and" },
  есть: { partOfSpeech: "verb", pronunciation: "yest", definition: "to eat (or 'there is')" },
  свежий: { partOfSpeech: "adjective", pronunciation: "svezhiy", definition: "fresh" },
  хлеб: { partOfSpeech: "noun", pronunciation: "khleb", definition: "bread" },
  спасибо: { partOfSpeech: "expression", pronunciation: "spasibo", definition: "thank you" },
  а: { partOfSpeech: "conjunction", pronunciation: "a", definition: "and / whereas" },
  сколько: { partOfSpeech: "adverb", pronunciation: "skolko", definition: "how much / how many" },
  стоит: { partOfSpeech: "verb (стоить)", pronunciation: "stoit", definition: "it costs" },
  кофе: { partOfSpeech: "noun", pronunciation: "kofe", definition: "coffee" },
  пожалуйста: { partOfSpeech: "expression", pronunciation: "pozhaluysta", definition: "please / you're welcome" },
  здесь: { partOfSpeech: "adverb", pronunciation: "zdes", definition: "here" },
  недорого: { partOfSpeech: "adverb", pronunciation: "nedorogo", definition: "inexpensive / affordable" },
  очень: { partOfSpeech: "adverb", pronunciation: "ochen", definition: "very" },
  вкусно: { partOfSpeech: "adverb", pronunciation: "vkusno", definition: "delicious / tasty" },
  новый: { partOfSpeech: "adjective", pronunciation: "novyy", definition: "new" },
  быстрый: { partOfSpeech: "adjective", pronunciation: "bystryy", definition: "fast / quick" },
  поезд: { partOfSpeech: "noun", pronunciation: "poyezd", definition: "train" },
  идёт: { partOfSpeech: "verb (идти)", pronunciation: "idyot", definition: "goes / travels" },
  из: { partOfSpeech: "preposition", pronunciation: "iz", definition: "from / out of" },
  москвы: { partOfSpeech: "proper noun", pronunciation: "Moskvy", definition: "Moscow (genitive: 'from Moscow')" },
  в: { partOfSpeech: "preposition", pronunciation: "v", definition: "to / in / into" },
  "санкт-петербург": { partOfSpeech: "proper noun", pronunciation: "Sankt-Peterburg", definition: "Saint Petersburg" },
  вокзале: { partOfSpeech: "noun (prep.)", pronunciation: "vokzale", definition: "at the train station (from 'вокзал')" },
  пассажиры: { partOfSpeech: "noun (plural)", pronunciation: "passazhiry", definition: "passengers" },
  читают: { partOfSpeech: "verb (читать)", pronunciation: "chitayut", definition: "they read" },
  книги: { partOfSpeech: "noun (plural)", pronunciation: "knigi", definition: "books" },
  пьют: { partOfSpeech: "verb (пить)", pronunciation: "pyut", definition: "they drink" },
  тёплый: { partOfSpeech: "adjective", pronunciation: "tyoplyy", definition: "warm" },
  завтра: { partOfSpeech: "adverb", pronunciation: "zavtra", definition: "tomorrow" },
  городе: { partOfSpeech: "noun (prep.)", pronunciation: "gorode", definition: "in the city (from 'город')" },
  будет: { partOfSpeech: "verb (быть)", pronunciation: "budet", definition: "will be" },
  тепло: { partOfSpeech: "adverb", pronunciation: "teplo", definition: "warm (weather)" },
  семьи: { partOfSpeech: "noun (plural)", pronunciation: "semyi", definition: "families" },
  пойдут: { partOfSpeech: "verb (пойти)", pronunciation: "poydut", definition: "will go" },
  гулять: { partOfSpeech: "verb", pronunciation: "gulyat", definition: "to go for a walk / stroll" },
  туристы: { partOfSpeech: "noun (plural)", pronunciation: "turisty", definition: "tourists" },
  говорят: { partOfSpeech: "verb (говорить)", pronunciation: "govoryat", definition: "they speak" },
  "по-русски": { partOfSpeech: "adverb", pronunciation: "po-russki", definition: "in Russian" },
  рады: { partOfSpeech: "adjective", pronunciation: "rady", definition: "glad / happy (plural)" },
  видеть: { partOfSpeech: "verb", pronunciation: "videt", definition: "to see" },
  красивый: { partOfSpeech: "adjective", pronunciation: "krasivyy", definition: "beautiful" },
  город: { partOfSpeech: "noun", pronunciation: "gorod", definition: "city / town" },
  один: { partOfSpeech: "number", pronunciation: "odin", definition: "one" },
  два: { partOfSpeech: "number", pronunciation: "dva", definition: "two" },
  три: { partOfSpeech: "number", pronunciation: "tri", definition: "three" },
  дом: { partOfSpeech: "noun", pronunciation: "dom", definition: "home / house" },
  яблоко: { partOfSpeech: "noun", pronunciation: "yabloko", definition: "apple" },
  ждут: { partOfSpeech: "verb (ждать)", pronunciation: "zhdut", definition: "they wait for" },
  нас: { partOfSpeech: "pronoun", pronunciation: "nas", definition: "us" },
  за: { partOfSpeech: "preposition", pronunciation: "za", definition: "at / for / behind" },
  столом: { partOfSpeech: "noun (instr.)", pronunciation: "stolom", definition: "at the table (from 'стол')" },
  я: { partOfSpeech: "pronoun", pronunciation: "ya", definition: "I" },
  говорю: { partOfSpeech: "verb (говорить)", pronunciation: "govoryu", definition: "I speak" },
  читаю: { partOfSpeech: "verb (читать)", pronunciation: "chitayu", definition: "I read" },
  вслух: { partOfSpeech: "adverb", pronunciation: "vslukh", definition: "aloud / out loud" },
  улыбку: { partOfSpeech: "noun (acc.)", pronunciation: "ulybku", definition: "smile (from 'улыбка')" },
  мой: { partOfSpeech: "possessive", pronunciation: "moy", definition: "my (masculine)" },
  хороший: { partOfSpeech: "adjective", pronunciation: "khoroshiy", definition: "good / kind" },
  субботу: { partOfSpeech: "noun", pronunciation: "subbotu", definition: "Saturday ('в субботу' = on Saturday)" },
  солнце: { partOfSpeech: "noun", pronunciation: "solntse", definition: "sun" },
  светит: { partOfSpeech: "verb", pronunciation: "svetit", definition: "shines" },
  парке: { partOfSpeech: "noun (prep.)", pronunciation: "parke", definition: "in the park (from 'парк')" },
  велосипеды: { partOfSpeech: "noun (plural)", pronunciation: "velosipedy", definition: "bicycles" },
  реки: { partOfSpeech: "noun", pronunciation: "reki", definition: "river ('вдоль реки' = along the river)" },
  мороженое: { partOfSpeech: "noun", pronunciation: "morozhenoye", definition: "ice cream" },
  фонтана: { partOfSpeech: "noun", pronunciation: "fontana", definition: "fountain" },
  музыканты: { partOfSpeech: "noun (plural)", pronunciation: "muzykanty", definition: "musicians" },
  скамейке: { partOfSpeech: "noun (prep.)", pronunciation: "skameyke", definition: "on a bench (from 'скамейка')" },
  выходные: { partOfSpeech: "noun (plural)", pronunciation: "vykhodnyye", definition: "weekend / days off" },
  прогулка: { partOfSpeech: "noun", pronunciation: "progulka", definition: "stroll / walk" },
  праздник: { partOfSpeech: "noun", pronunciation: "prazdnik", definition: "festival / holiday" },
  блины: { partOfSpeech: "noun (plural)", pronunciation: "bliny", definition: "thin golden Russian pancakes (blini)" },
  мёдом: { partOfSpeech: "noun (instr.)", pronunciation: "myodom", definition: "with honey (from 'мёд')" },
  вареньем: { partOfSpeech: "noun (instr.)", pronunciation: "varenyem", definition: "with jam / preserves" },
  сметаной: { partOfSpeech: "noun (instr.)", pronunciation: "smetanoy", definition: "with sour cream (from 'сметана')" },
  самовара: { partOfSpeech: "noun", pronunciation: "samovara", definition: "traditional Russian tea urn (samovar)" },
  ягоды: { partOfSpeech: "noun (plural)", pronunciation: "yagody", definition: "berries" },
  сыр: { partOfSpeech: "noun", pronunciation: "syr", definition: "cheese" },
  сыра: { partOfSpeech: "noun (gen.)", pronunciation: "syra", definition: "of cheese (from 'сыр')" },
  попробовать: { partOfSpeech: "verb", pronunciation: "poprobovat", definition: "to try / to taste" },
  клубники: { partOfSpeech: "noun (gen.)", pronunciation: "klubniki", definition: "strawberries (from 'клубника')" },
  рублей: { partOfSpeech: "noun (gen. pl.)", pronunciation: "rubley", definition: "rubles (Russian currency)" },
  ужин: { partOfSpeech: "noun", pronunciation: "uzhin", definition: "dinner / supper" },
};

const CN_KEYS_BY_LENGTH = Object.keys(CN_DICT).sort((a, b) => b.length - a.length);

function stripAccents(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function cleanWord(raw: string): string {
  return raw
    .trim()
    .replace(/^[¡¿"'«»(\[\s]+|[!?.,;:"'»)\]\s。，！？、—–]+$/g, "");
}

/**
 * Splits a story line into interactive word tokens and non-word punctuation/spaces.
 * Handles Chinese longest-word segmentation automatically so learners can press-and-hold
 * full Chinese words (e.g. 点心, 火车站, 学习) instead of isolated unspaced lines.
 */
export function tokenizeStoryLine(
  text: string,
  courseCode: "es" | "jp" | "cn" | "ru"
): TextToken[] {
  if (!text) return [];

  if (courseCode === "cn") {
    const tokens: TextToken[] = [];
    let i = 0;
    while (i < text.length) {
      const ch = text[i];
      if (/[\s，。！？、；：“”‘’（）—–.,!?]/.test(ch)) {
        tokens.push({ text: ch, isWord: false });
        i += 1;
        continue;
      }
      let matched: string | null = null;
      for (const key of CN_KEYS_BY_LENGTH) {
        if (text.startsWith(key, i)) {
          matched = key;
          break;
        }
      }
      if (matched) {
        tokens.push({ text: matched, isWord: true });
        i += matched.length;
      } else {
        tokens.push({ text: ch, isWord: true });
        i += 1;
      }
    }
    return tokens;
  }

  // Spanish, Russian, and space-delimited Japanese
  const parts = text.split(/(\s+)/);
  const tokens: TextToken[] = [];

  for (const part of parts) {
    if (!part) continue;
    if (/^\s+$/.test(part)) {
      tokens.push({ text: part, isWord: false });
      continue;
    }

    const leadingMatch = part.match(/^([¡¿"'«»(\[]+)/);
    const trailingMatch = part.match(/([!?.,;:"'»)\]。，！？、—–]+)$/);
    const leading = leadingMatch ? leadingMatch[1] : "";
    const trailing = trailingMatch ? trailingMatch[1] : "";
    const coreEnd = trailing ? part.length - trailing.length : part.length;
    const core = part.slice(leading.length, Math.max(leading.length, coreEnd));

    if (leading) tokens.push({ text: leading, isWord: false });
    if (core) tokens.push({ text: core, isWord: true });
    if (trailing) tokens.push({ text: trailing, isWord: false });
  }

  return tokens;
}

/**
 * Looks up a pressed/held word in the 4-language built-in dictionary, falling
 * back to curriculum vocabulary and sentence context so every word gives a helpful card.
 */
export function lookupWordDefinition(
  rawWord: string,
  courseCode: "es" | "jp" | "cn" | "ru",
  sentenceEnglish?: string
): DictionaryEntry {
  const word = cleanWord(rawWord) || rawWord.trim();
  const lower = word.toLowerCase();

  const dict =
    courseCode === "es"
      ? ES_DICT
      : courseCode === "jp"
        ? JP_DICT
        : courseCode === "cn"
          ? CN_DICT
          : RU_DICT;

  if (dict[lower]) {
    return { word, ...dict[lower] };
  }
  if (dict[word]) {
    return { word, ...dict[word] };
  }

  // Accent-insensitive lookup for Spanish / Russian
  if (courseCode === "es" || courseCode === "ru") {
    const plain = stripAccents(lower);
    for (const [key, entry] of Object.entries(dict)) {
      if (stripAccents(key) === plain) {
        return { word, ...entry };
      }
    }
  }

  // Scan course unit vocabulary for matches
  const course = CURRICULUM.find((c) => c.code === courseCode);
  if (course) {
    const plain = stripAccents(lower);
    for (const unit of course.units) {
      for (const vocab of unit.vocab) {
        const vocabLower = vocab.term.toLowerCase();
        if (
          vocabLower === lower ||
          vocabLower.includes(lower) ||
          stripAccents(vocabLower) === plain
        ) {
          return {
            word,
            partOfSpeech: "vocabulary",
            pronunciation: vocab.pronunciation,
            definition: vocab.meaning,
            note: `From ${unit.title} (${course.title})`,
          };
        }
      }
    }
  }

  return {
    word,
    partOfSpeech: "word in context",
    definition: sentenceEnglish
      ? `Appears in: "${sentenceEnglish}"`
      : "Tap Listen to hear how this word is pronounced.",
  };
}

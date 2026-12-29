export type ChallengeType = "SELECT" | "ASSIST" | "WORD_BANK" | "TYPE";

export interface ChallengeOption {
  id: number;
  challengeId: number;
  text: string;
  pronunciation?: string | null;
  correct: boolean;
  imageSrc: string | null;
  audioSrc: string | null;
}

export interface Challenge {
  id: number;
  lessonId: number;
  type: ChallengeType;
  question: string;
  questionSubtext?: string | null; // e.g., romaji / pinyin / transliteration of prompt
  speakText?: string | null; // text read aloud by speaker button
  speakAudioSrc?: string | null;
  order: number;
  // For WORD_BANK challenges
  wordBank?: { text: string; pronunciation?: string }[];
  correctTokens?: string[];
  // For TYPE challenges
  acceptedAnswers?: string[];
  displayAnswer?: string;
  hint?: string;
  challengeOptions: ChallengeOption[];
}

export interface VocabEntry {
  term: string;
  pronunciation?: string;
  meaning: string;
  audioSrc?: string;
}

export interface Lesson {
  id: number;
  unitId: number;
  title: string;
  topic: string;
  order: number;
  challenges: Challenge[];
}

export interface Unit {
  id: number;
  courseId: number;
  title: string;
  description: string;
  accentColor: string; // Tailwind bg class e.g. "bg-green-500"
  order: number;
  grammarTip: string;
  vocab: VocabEntry[];
  lessons: Lesson[];
}

export interface Course {
  id: number;
  code: "es" | "jp" | "cn" | "ru";
  title: string;
  nativeTitle: string;
  tagline: string;
  locale: string;
  scriptLabel: string;
  imageSrc: string;
  units: Unit[];
}

// ---------- Curriculum Builder Helpers ----------

let nextChallengeId = 1000;
let nextOptionId = 10000;

interface OptionDraft {
  text: string;
  pronunciation?: string;
  correct: boolean;
  imageSrc?: string | null;
  audioSrc?: string | null;
}

function makeSelect(
  lessonId: number,
  order: number,
  question: string,
  options: OptionDraft[]
): Challenge {
  const challengeId = nextChallengeId++;
  return {
    id: challengeId,
    lessonId,
    type: "SELECT",
    question,
    order,
    challengeOptions: options.map((opt) => ({
      id: nextOptionId++,
      challengeId,
      text: opt.text,
      pronunciation: opt.pronunciation ?? null,
      correct: opt.correct,
      imageSrc: opt.imageSrc ?? null,
      audioSrc: opt.audioSrc ?? null,
    })),
  };
}

function makeAssist(
  lessonId: number,
  order: number,
  prompt: string,
  options: OptionDraft[],
  meta?: { subtext?: string; speakText?: string; speakAudioSrc?: string }
): Challenge {
  const challengeId = nextChallengeId++;
  return {
    id: challengeId,
    lessonId,
    type: "ASSIST",
    question: prompt,
    questionSubtext: meta?.subtext ?? null,
    speakText: meta?.speakText ?? prompt.replace(/"/g, ""),
    speakAudioSrc: meta?.speakAudioSrc ?? null,
    order,
    challengeOptions: options.map((opt) => ({
      id: nextOptionId++,
      challengeId,
      text: opt.text,
      pronunciation: opt.pronunciation ?? null,
      correct: opt.correct,
      imageSrc: null,
      audioSrc: opt.audioSrc ?? null,
    })),
  };
}

function makeWordBank(
  lessonId: number,
  order: number,
  question: string,
  correctTokens: string[],
  distractors: { text: string; pronunciation?: string }[],
  tokenPronunciations?: Record<string, string>,
  meta?: { subtext?: string; speakText?: string; displayAnswer?: string }
): Challenge {
  const challengeId = nextChallengeId++;
  // Deterministic interleave so SSR and client hydration always match
  const bank: { text: string; pronunciation?: string }[] = [
    ...correctTokens.map((t) => ({
      text: t,
      pronunciation: tokenPronunciations?.[t],
    })),
    ...distractors,
  ];
  // Stable deterministic shuffle by challengeId
  const seeded = bank
    .map((item, idx) => ({
      item,
      weight: ((idx * 37 + challengeId * 17) % 29) + (idx % 3),
    }))
    .sort((a, b) => a.weight - b.weight)
    .map((entry) => entry.item);

  return {
    id: challengeId,
    lessonId,
    type: "WORD_BANK",
    question,
    questionSubtext: meta?.subtext ?? null,
    speakText: meta?.speakText ?? null,
    order,
    wordBank: seeded,
    correctTokens,
    displayAnswer: meta?.displayAnswer ?? correctTokens.join(" "),
    challengeOptions: [],
  };
}

function makeType(
  lessonId: number,
  order: number,
  question: string,
  acceptedAnswers: string[],
  displayAnswer: string,
  meta?: { subtext?: string; speakText?: string; hint?: string }
): Challenge {
  const challengeId = nextChallengeId++;
  return {
    id: challengeId,
    lessonId,
    type: "TYPE",
    question,
    questionSubtext: meta?.subtext ?? null,
    speakText: meta?.speakText ?? null,
    order,
    acceptedAnswers,
    displayAnswer,
    hint: meta?.hint,
    challengeOptions: [],
  };
}

// ============================================================================
// 1. SPANISH COURSE
// ============================================================================
const spanishCourse: Course = {
  id: 1,
  code: "es",
  title: "Spanish",
  nativeTitle: "Español",
  tagline: "Warm greetings, everyday café phrases, and travel essentials.",
  locale: "es-ES",
  scriptLabel: "Latin + accents",
  imageSrc: "/es.svg",
  units: [
    {
      id: 101,
      courseId: 1,
      title: "Unit 1",
      description: "Everyday foundations: greetings, people, and café basics",
      accentColor: "bg-green-500",
      order: 1,
      grammarTip:
        "Spanish nouns have grammatical gender: use 'el' for masculine nouns (el hombre, el café) and 'la' for feminine nouns (la mujer, la manzana).",
      vocab: [
        { term: "Hola", meaning: "Hello" },
        { term: "Buenos días", meaning: "Good morning" },
        { term: "Gracias", meaning: "Thank you" },
        { term: "Por favor", meaning: "Please" },
        { term: "el hombre", meaning: "the man", audioSrc: "/es_man.mp3" },
        { term: "la mujer", meaning: "the woman", audioSrc: "/es_woman.mp3" },
        { term: "el agua", meaning: "the water" },
        { term: "el café", meaning: "the coffee" },
      ],
      lessons: [
        {
          id: 1001,
          unitId: 101,
          title: "Greetings & Politeness",
          topic: "Say hello, please, and thank you",
          order: 1,
          challenges: [
            makeSelect(1001, 1, 'How do you say "Hello"?', [
              { text: "Hola", correct: true },
              { text: "Adiós", correct: false },
              { text: "Gracias", correct: false },
            ]),
            makeAssist(
              1001,
              2,
              "Buenos días",
              [
                { text: "Good morning", correct: true },
                { text: "Good night", correct: false },
                { text: "See you later", correct: false },
              ],
              { speakText: "Buenos días" }
            ),
            makeSelect(1001, 3, 'Which phrase means "Thank you"?', [
              { text: "Por favor", correct: false },
              { text: "Gracias", correct: true },
              { text: "Hola", correct: false },
            ]),
            makeWordBank(
              1001,
              4,
              'Translate: "Good morning, please"',
              ["Buenos", "días", "por", "favor"],
              [{ text: "adiós" }, { text: "agua" }],
              undefined,
              { speakText: "Buenos días, por favor", displayAnswer: "Buenos días, por favor" }
            ),
            makeType(
              1001,
              5,
              'Type "Goodbye" in Spanish',
              ["adios", "adiós"],
              "Adiós",
              { hint: "Starts with A..." }
            ),
          ],
        },
        {
          id: 1002,
          unitId: 101,
          title: "People & Characters",
          topic: "Meet el hombre, la mujer, and friends",
          order: 2,
          challenges: [
            makeSelect(1002, 1, 'Which one of these is "the man"?', [
              { text: "el hombre", correct: true, imageSrc: "/man.svg", audioSrc: "/es_man.mp3" },
              { text: "la mujer", correct: false, imageSrc: "/woman.svg", audioSrc: "/es_woman.mp3" },
              { text: "el robot", correct: false, imageSrc: "/robot.svg", audioSrc: "/es_robot.mp3" },
            ]),
            makeSelect(1002, 2, 'Which one of these is "the girl"?', [
              { text: "el niño", correct: false, imageSrc: "/boy.svg", audioSrc: "/es_boy.mp3" },
              { text: "la niña", correct: true, imageSrc: "/girl.svg", audioSrc: "/es_girl.mp3" },
              { text: "la mujer", correct: false, imageSrc: "/woman.svg", audioSrc: "/es_woman.mp3" },
            ]),
            makeAssist(
              1002,
              3,
              "la mujer",
              [
                { text: "the woman", correct: true },
                { text: "the boy", correct: false },
                { text: "the robot", correct: false },
              ],
              { speakText: "la mujer", speakAudioSrc: "/es_woman.mp3" }
            ),
            makeSelect(1002, 4, 'Which one of these is "the boy"?', [
              { text: "el niño", correct: true, imageSrc: "/boy.svg", audioSrc: "/es_boy.mp3" },
              { text: "el zombie", correct: false, imageSrc: "/zombie.svg", audioSrc: "/es_zombie.mp3" },
              { text: "el hombre", correct: false, imageSrc: "/man.svg", audioSrc: "/es_man.mp3" },
            ]),
            makeType(
              1002,
              5,
              'Type "the man" in Spanish',
              ["el hombre"],
              "el hombre",
              { hint: "Two words: el ..." }
            ),
          ],
        },
        {
          id: 1003,
          unitId: 101,
          title: "Café & Food",
          topic: "Order coffee, bread, and water",
          order: 3,
          challenges: [
            makeSelect(1003, 1, 'How do you say "the coffee"?', [
              { text: "el café", correct: true },
              { text: "el pan", correct: false },
              { text: "la leche", correct: false },
            ]),
            makeAssist(
              1003,
              2,
              "la manzana",
              [
                { text: "the apple", correct: true },
                { text: "the bread", correct: false },
                { text: "the water", correct: false },
              ],
              { speakText: "la manzana" }
            ),
            makeSelect(1003, 3, 'Which one means "water"?', [
              { text: "la leche", correct: false },
              { text: "el agua", correct: true },
              { text: "el pan", correct: false },
            ]),
            makeWordBank(
              1003,
              4,
              'Build: "Coffee and bread, please"',
              ["Café", "y", "pan", "por", "favor"],
              [{ text: "leche" }, { text: "hola" }],
              undefined,
              { speakText: "Café y pan, por favor", displayAnswer: "Café y pan, por favor" }
            ),
          ],
        },
        {
          id: 1004,
          unitId: 101,
          title: "First Sentences",
          topic: "Put words together naturally",
          order: 4,
          challenges: [
            makeWordBank(
              1004,
              1,
              'Translate: "I drink water"',
              ["Yo", "bebo", "agua"],
              [{ text: "come" }, { text: "pan" }],
              undefined,
              { speakText: "Yo bebo agua" }
            ),
            makeAssist(
              1004,
              2,
              "Ella come pan",
              [
                { text: "She eats bread", correct: true },
                { text: "He drinks coffee", correct: false },
                { text: "I want milk", correct: false },
              ],
              { speakText: "Ella come pan" }
            ),
            makeWordBank(
              1004,
              3,
              'Translate: "Thank you for the coffee"',
              ["Gracias", "por", "el", "café"],
              [{ text: "la" }, { text: "hola" }],
              undefined,
              { speakText: "Gracias por el café" }
            ),
            makeType(
              1004,
              4,
              'Translate to English: "Yo bebo agua"',
              ["i drink water", "i am drinking water"],
              "I drink water",
              { speakText: "Yo bebo agua" }
            ),
          ],
        },
      ],
    },
    {
      id: 102,
      courseId: 1,
      title: "Unit 2",
      description: "Travel & daily life: numbers, transit, and core verbs",
      accentColor: "bg-emerald-600",
      order: 2,
      grammarTip:
        "Spanish infinitive verbs end in -ar (hablar), -er (comer), or -ir (vivir). For 'yo' (I), swap the ending to -o: hablo, como, vivo.",
      vocab: [
        { term: "uno / dos / tres", meaning: "one / two / three" },
        { term: "hoy / mañana", meaning: "today / tomorrow" },
        { term: "el tren", meaning: "the train" },
        { term: "el hotel", meaning: "the hotel" },
        { term: "el aeropuerto", meaning: "the airport" },
        { term: "hablar", meaning: "to speak" },
        { term: "estudiar", meaning: "to study" },
        { term: "querer", meaning: "to want" },
      ],
      lessons: [
        {
          id: 1005,
          unitId: 102,
          title: "Numbers & Days",
          topic: "Count and talk about today & tomorrow",
          order: 1,
          challenges: [
            makeSelect(1005, 1, 'Which number is "three"?', [
              { text: "uno", correct: false },
              { text: "tres", correct: true },
              { text: "cinco", correct: false },
            ]),
            makeAssist(
              1005,
              2,
              "mañana",
              [
                { text: "tomorrow", correct: true },
                { text: "today", correct: false },
                { text: "yesterday", correct: false },
              ],
              { speakText: "mañana" }
            ),
            makeSelect(1005, 3, 'How do you say "five"?', [
              { text: "dos", correct: false },
              { text: "cuatro", correct: false },
              { text: "cinco", correct: true },
            ]),
            makeType(1005, 4, 'Type "today" in Spanish', ["hoy"], "hoy", {
              hint: "3 letters, silent 'h'",
            }),
          ],
        },
        {
          id: 1006,
          unitId: 102,
          title: "Getting Around",
          topic: "Trains, hotels, and airports",
          order: 2,
          challenges: [
            makeSelect(1006, 1, 'Which word means "the train"?', [
              { text: "el tren", correct: true },
              { text: "la calle", correct: false },
              { text: "el mapa", correct: false },
            ]),
            makeAssist(
              1006,
              2,
              "el aeropuerto",
              [
                { text: "the airport", correct: true },
                { text: "the hotel", correct: false },
                { text: "the street", correct: false },
              ],
              { speakText: "el aeropuerto" }
            ),
            makeWordBank(
              1006,
              3,
              'Translate: "Where is the hotel?"',
              ["¿Dónde", "está", "el", "hotel?"],
              [{ text: "tren" }, { text: "yo" }],
              undefined,
              { speakText: "¿Dónde está el hotel?" }
            ),
            makeType(
              1006,
              4,
              'Translate to English: "el mapa"',
              ["the map", "map"],
              "the map",
              { speakText: "el mapa" }
            ),
          ],
        },
        {
          id: 1007,
          unitId: 102,
          title: "Essential Verbs",
          topic: "Speak, study, eat, and want",
          order: 3,
          challenges: [
            makeSelect(1007, 1, 'Which verb means "to speak"?', [
              { text: "hablar", correct: true },
              { text: "comer", correct: false },
              { text: "vivir", correct: false },
            ]),
            makeAssist(
              1007,
              2,
              "estudiar",
              [
                { text: "to study", correct: true },
                { text: "to live", correct: false },
                { text: "to want", correct: false },
              ],
              { speakText: "estudiar" }
            ),
            makeWordBank(
              1007,
              3,
              'Translate: "I speak Spanish"',
              ["Yo", "hablo", "español"],
              [{ text: "como" }, { text: "tren" }],
              undefined,
              { speakText: "Yo hablo español" }
            ),
            makeType(
              1007,
              4,
              'Type "I study today" in Spanish',
              ["yo estudio hoy", "estudio hoy"],
              "Yo estudio hoy",
              { hint: "Yo estudio ..." }
            ),
          ],
        },
        {
          id: 1008,
          unitId: 102,
          title: "Unit 2 Checkpoint",
          topic: "Review everything from Unit 2",
          order: 4,
          challenges: [
            makeWordBank(
              1008,
              1,
              'Translate: "I want to study tomorrow"',
              ["Quiero", "estudiar", "mañana"],
              [{ text: "hoy" }, { text: "agua" }],
              undefined,
              { speakText: "Quiero estudiar mañana" }
            ),
            makeAssist(
              1008,
              2,
              "¿Dónde está el tren?",
              [
                { text: "Where is the train?", correct: true },
                { text: "Where is the street?", correct: false },
                { text: "I live near the train.", correct: false },
              ],
              { speakText: "¿Dónde está el tren?" }
            ),
            makeType(
              1008,
              3,
              'Translate to Spanish: "I speak Spanish"',
              ["yo hablo espanol", "hablo espanol", "yo hablo español", "hablo español"],
              "Yo hablo español"
            ),
          ],
        },
      ],
    },
  ],
};

// ============================================================================
// 2. JAPANESE COURSE
// ============================================================================
const japaneseCourse: Course = {
  id: 2,
  code: "jp",
  title: "Japanese",
  nativeTitle: "日本語",
  tagline: "Hiragana basics, polite expressions, and getting around Japan.",
  locale: "ja-JP",
  scriptLabel: "Kana + Romaji",
  imageSrc: "/jp.svg",
  units: [
    {
      id: 201,
      courseId: 2,
      title: "Unit 1",
      description: "Kana & first greetings: polite phrases, people, and food",
      accentColor: "bg-sky-500",
      order: 1,
      grammarTip:
        "Japanese sentences put the verb at the end (Subject-Object-Verb). Use particle 'は' (wa) to mark the topic and 'を' (wo) to mark the direct object.",
      vocab: [
        { term: "こんにちは", pronunciation: "konnichiwa", meaning: "Hello" },
        { term: "おはよう", pronunciation: "ohayou", meaning: "Good morning" },
        { term: "ありがとう", pronunciation: "arigatou", meaning: "Thank you" },
        { term: "すみません", pronunciation: "sumimasen", meaning: "Excuse me / Sorry" },
        { term: "みず", pronunciation: "mizu", meaning: "water" },
        { term: "おちゃ", pronunciation: "ocha", meaning: "green tea" },
        { term: "すし", pronunciation: "sushi", meaning: "sushi" },
        { term: "ともだち", pronunciation: "tomodachi", meaning: "friend" },
      ],
      lessons: [
        {
          id: 2001,
          unitId: 201,
          title: "First Greetings",
          topic: "Hello, good morning, and thank you",
          order: 1,
          challenges: [
            makeSelect(2001, 1, 'Which one means "Hello"?', [
              { text: "こんにちは", pronunciation: "konnichiwa", correct: true },
              { text: "さようなら", pronunciation: "sayounara", correct: false },
              { text: "ありがとう", pronunciation: "arigatou", correct: false },
            ]),
            makeAssist(
              2001,
              2,
              "ありがとう",
              [
                { text: "Thank you", correct: true },
                { text: "Good morning", correct: false },
                { text: "Excuse me", correct: false },
              ],
              { subtext: "arigatou", speakText: "ありがとう" }
            ),
            makeSelect(2001, 3, 'How do you say "Excuse me / Sorry"?', [
              { text: "おはよう", pronunciation: "ohayou", correct: false },
              { text: "すみません", pronunciation: "sumimasen", correct: true },
              { text: "こんにちは", pronunciation: "konnichiwa", correct: false },
            ]),
            makeType(
              2001,
              4,
              'Type "Hello" in Japanese (Kana or Romaji)',
              ["こんにちは", "konnichiwa"],
              "こんにちは (konnichiwa)",
              { hint: "konnichiwa" }
            ),
          ],
        },
        {
          id: 2002,
          unitId: 201,
          title: "People & Friends",
          topic: "Talk about people around you",
          order: 2,
          challenges: [
            makeSelect(2002, 1, 'Which one is "man"?', [
              { text: "おとこ", pronunciation: "otoko", correct: true, imageSrc: "/man.svg" },
              { text: "おんな", pronunciation: "onna", correct: false, imageSrc: "/woman.svg" },
              { text: "ともだち", pronunciation: "tomodachi", correct: false, imageSrc: "/robot.svg" },
            ]),
            makeSelect(2002, 2, 'Which one is "girl"?', [
              { text: "おとこのこ", pronunciation: "otokonoko", correct: false, imageSrc: "/boy.svg" },
              { text: "おんなのこ", pronunciation: "onnanoko", correct: true, imageSrc: "/girl.svg" },
              { text: "おんな", pronunciation: "onna", correct: false, imageSrc: "/woman.svg" },
            ]),
            makeAssist(
              2002,
              3,
              "せんせい",
              [
                { text: "teacher", correct: true },
                { text: "friend", correct: false },
                { text: "boy", correct: false },
              ],
              { subtext: "sensei", speakText: "せんせい" }
            ),
            makeType(
              2002,
              4,
              'Type "friend" in Japanese (Kana or Romaji)',
              ["ともだち", "tomodachi"],
              "ともだち (tomodachi)",
              { hint: "tomodachi" }
            ),
          ],
        },
        {
          id: 2003,
          unitId: 201,
          title: "Food & Tea",
          topic: "Water, green tea, rice, and sushi",
          order: 3,
          challenges: [
            makeSelect(2003, 1, 'Which word means "water"?', [
              { text: "みず", pronunciation: "mizu", correct: true },
              { text: "おちゃ", pronunciation: "ocha", correct: false },
              { text: "りんご", pronunciation: "ringo", correct: false },
            ]),
            makeAssist(
              2003,
              2,
              "ごはん",
              [
                { text: "rice / meal", correct: true },
                { text: "green tea", correct: false },
                { text: "apple", correct: false },
              ],
              { subtext: "gohan", speakText: "ごはん" }
            ),
            makeSelect(2003, 3, 'How do you say "green tea"?', [
              { text: "すし", pronunciation: "sushi", correct: false },
              { text: "おちゃ", pronunciation: "ocha", correct: true },
              { text: "みず", pronunciation: "mizu", correct: false },
            ]),
            makeWordBank(
              2003,
              4,
              'Build: "Water, please"',
              ["みず", "を", "ください"],
              [
                { text: "おちゃ", pronunciation: "ocha" },
                { text: "です", pronunciation: "desu" },
              ],
              { みず: "mizu", を: "wo", ください: "kudasai" },
              { speakText: "みずをください", displayAnswer: "みず を ください (mizu wo kudasai)" }
            ),
          ],
        },
        {
          id: 2004,
          unitId: 201,
          title: "Polite Phrases",
          topic: "Introduce yourself politely",
          order: 4,
          challenges: [
            makeWordBank(
              2004,
              1,
              'Build: "I am a student"',
              ["わたし", "は", "がくせい", "です"],
              [
                { text: "みず", pronunciation: "mizu" },
                { text: "を", pronunciation: "wo" },
              ],
              { わたし: "watashi", は: "wa", がくせい: "gakusei", です: "desu" },
              { speakText: "わたしはがくせいです", displayAnswer: "わたし は がくせい です" }
            ),
            makeAssist(
              2004,
              2,
              "ありがとう ございます",
              [
                { text: "Thank you very much", correct: true },
                { text: "Good evening", correct: false },
                { text: "See you tomorrow", correct: false },
              ],
              { subtext: "arigatou gozaimasu", speakText: "ありがとうございます" }
            ),
            makeWordBank(
              2004,
              3,
              'Build: "I drink tea"',
              ["おちゃ", "を", "のみます"],
              [
                { text: "たべます", pronunciation: "tabemasu" },
                { text: "りんご", pronunciation: "ringo" },
              ],
              { おちゃ: "ocha", を: "wo", のみます: "nomimasu" },
              { speakText: "おちゃをのみます", displayAnswer: "おちゃ を のみます" }
            ),
          ],
        },
      ],
    },
    {
      id: 202,
      courseId: 2,
      title: "Unit 2",
      description: "Around Tokyo: numbers, stations, and everyday actions",
      accentColor: "bg-indigo-500",
      order: 2,
      grammarTip:
        "Polite present/future verbs end in -ます (-masu): たべます (eat), のみます (drink), いきます (go). Add か (ka) at the end to turn any statement into a question!",
      vocab: [
        { term: "いち / に / さん", pronunciation: "ichi / ni / san", meaning: "1 / 2 / 3" },
        { term: "えき", pronunciation: "eki", meaning: "train station" },
        { term: "でんしゃ", pronunciation: "densha", meaning: "train" },
        { term: "ホテル", pronunciation: "hoteru", meaning: "hotel" },
        { term: "くうこう", pronunciation: "kuukou", meaning: "airport" },
        { term: "たべます", pronunciation: "tabemasu", meaning: "eat" },
        { term: "いきます", pronunciation: "ikimasu", meaning: "go" },
        { term: "はなします", pronunciation: "hanashimasu", meaning: "speak" },
      ],
      lessons: [
        {
          id: 2005,
          unitId: 202,
          title: "Numbers 1–5",
          topic: "Count from ichi to go",
          order: 1,
          challenges: [
            makeSelect(2005, 1, 'Which one is "one"?', [
              { text: "いち", pronunciation: "ichi", correct: true },
              { text: "に", pronunciation: "ni", correct: false },
              { text: "さん", pronunciation: "san", correct: false },
            ]),
            makeAssist(
              2005,
              2,
              "さん",
              [
                { text: "three", correct: true },
                { text: "four", correct: false },
                { text: "five", correct: false },
              ],
              { subtext: "san", speakText: "さん" }
            ),
            makeSelect(2005, 3, 'Which one is "five"?', [
              { text: "よん", pronunciation: "yon", correct: false },
              { text: "ご", pronunciation: "go", correct: true },
              { text: "に", pronunciation: "ni", correct: false },
            ]),
            makeType(2005, 4, 'Type "two" in Japanese (Kana or Romaji)', ["に", "ni"], "に (ni)"),
          ],
        },
        {
          id: 2006,
          unitId: 202,
          title: "Places & Transit",
          topic: "Navigate stations, trains, and hotels",
          order: 2,
          challenges: [
            makeSelect(2006, 1, 'Which word means "train station"?', [
              { text: "えき", pronunciation: "eki", correct: true },
              { text: "がっこう", pronunciation: "gakkou", correct: false },
              { text: "ホテル", pronunciation: "hoteru", correct: false },
            ]),
            makeAssist(
              2006,
              2,
              "でんしゃ",
              [
                { text: "train", correct: true },
                { text: "airport", correct: false },
                { text: "school", correct: false },
              ],
              { subtext: "densha", speakText: "でんしゃ" }
            ),
            makeSelect(2006, 3, 'How do you say "airport"?', [
              { text: "くうこう", pronunciation: "kuukou", correct: true },
              { text: "えき", pronunciation: "eki", correct: false },
              { text: "ホテル", pronunciation: "hoteru", correct: false },
            ]),
            makeWordBank(
              2006,
              4,
              'Build: "Where is the hotel?"',
              ["ホテル", "は", "どこ", "です", "か"],
              [{ text: "えき", pronunciation: "eki" }],
              { ホテル: "hoteru", は: "wa", どこ: "doko", です: "desu", か: "ka" },
              { speakText: "ホテルはどこですか", displayAnswer: "ホテル は どこ です か" }
            ),
          ],
        },
        {
          id: 2007,
          unitId: 202,
          title: "Everyday Verbs",
          topic: "Eat, go, read, and speak",
          order: 3,
          challenges: [
            makeSelect(2007, 1, 'Which verb means "eat"?', [
              { text: "たべます", pronunciation: "tabemasu", correct: true },
              { text: "いきます", pronunciation: "ikimasu", correct: false },
              { text: "よみます", pronunciation: "yomimasu", correct: false },
            ]),
            makeAssist(
              2007,
              2,
              "いきます",
              [
                { text: "to go", correct: true },
                { text: "to read", correct: false },
                { text: "to speak", correct: false },
              ],
              { subtext: "ikimasu", speakText: "いきます" }
            ),
            makeWordBank(
              2007,
              3,
              'Build: "I eat sushi"',
              ["すし", "を", "たべます"],
              [
                { text: "のみます", pronunciation: "nomimasu" },
                { text: "えき", pronunciation: "eki" },
              ],
              { すし: "sushi", を: "wo", たべます: "tabemasu" },
              { speakText: "すしをたべます", displayAnswer: "すし を たべます" }
            ),
          ],
        },
        {
          id: 2008,
          unitId: 202,
          title: "Unit 2 Checkpoint",
          topic: "Master Tokyo travel phrases",
          order: 4,
          challenges: [
            makeWordBank(
              2008,
              1,
              'Build: "I go to the station"',
              ["えき", "へ", "いきます"],
              [
                { text: "たべます", pronunciation: "tabemasu" },
                { text: "すし", pronunciation: "sushi" },
              ],
              { えき: "eki", へ: "e", いきます: "ikimasu" },
              { speakText: "えきへいきます", displayAnswer: "えき へ いきます" }
            ),
            makeAssist(
              2008,
              2,
              "にほんご を はなします",
              [
                { text: "I speak Japanese", correct: true },
                { text: "I go to school", correct: false },
                { text: "I read a book", correct: false },
              ],
              { subtext: "nihongo wo hanashimasu", speakText: "にほんごをはなします" }
            ),
            makeType(
              2008,
              3,
              'Translate to English: "すし を たべます"',
              ["i eat sushi", "eat sushi", "i am eating sushi"],
              "I eat sushi",
              { subtext: "sushi wo tabemasu", speakText: "すしをたべます" }
            ),
          ],
        },
      ],
    },
  ],
};

// ============================================================================
// 3. CHINESE (MANDARIN) COURSE
// ============================================================================
const chineseCourse: Course = {
  id: 3,
  code: "cn",
  title: "Chinese",
  nativeTitle: "中文",
  tagline: "Mandarin characters, Pinyin tones, and practical daily conversation.",
  locale: "zh-CN",
  scriptLabel: "汉字 + Pinyin",
  imageSrc: "/cn.svg",
  units: [
    {
      id: 301,
      courseId: 3,
      title: "Unit 1",
      description: "Pinyin & everyday basics: greetings, people, and tea culture",
      accentColor: "bg-rose-500",
      order: 1,
      grammarTip:
        "Mandarin verbs never change for person or tense! '我喝茶' (wǒ hē chá) simply follows Subject + Verb + Object, and adding '吗' (ma) turns any sentence into a yes/no question.",
      vocab: [
        { term: "你好", pronunciation: "nǐ hǎo", meaning: "Hello" },
        { term: "谢谢", pronunciation: "xièxie", meaning: "Thank you" },
        { term: "再见", pronunciation: "zàijiàn", meaning: "Goodbye" },
        { term: "对不起", pronunciation: "duìbuqǐ", meaning: "Sorry" },
        { term: "水", pronunciation: "shuǐ", meaning: "water" },
        { term: "茶", pronunciation: "chá", meaning: "tea" },
        { term: "米饭", pronunciation: "mǐfàn", meaning: "rice" },
        { term: "朋友", pronunciation: "péngyou", meaning: "friend" },
      ],
      lessons: [
        {
          id: 3001,
          unitId: 301,
          title: "Essential Greetings",
          topic: "Hello, thank you, and goodbye",
          order: 1,
          challenges: [
            makeSelect(3001, 1, 'How do you say "Hello" in Mandarin?', [
              { text: "你好", pronunciation: "nǐ hǎo", correct: true },
              { text: "再见", pronunciation: "zàijiàn", correct: false },
              { text: "谢谢", pronunciation: "xièxie", correct: false },
            ]),
            makeAssist(
              3001,
              2,
              "谢谢",
              [
                { text: "Thank you", correct: true },
                { text: "Sorry", correct: false },
                { text: "Please", correct: false },
              ],
              { subtext: "xièxie", speakText: "谢谢" }
            ),
            makeSelect(3001, 3, 'Which phrase means "Goodbye"?', [
              { text: "对不起", pronunciation: "duìbuqǐ", correct: false },
              { text: "再见", pronunciation: "zàijiàn", correct: true },
              { text: "你好", pronunciation: "nǐ hǎo", correct: false },
            ]),
            makeType(
              3001,
              4,
              'Type "Hello" in Chinese (汉字 or Pinyin)',
              ["你好", "ni hao", "nihao", "nǐ hǎo"],
              "你好 (nǐ hǎo)",
              { hint: "ni hao" }
            ),
          ],
        },
        {
          id: 3002,
          unitId: 301,
          title: "People & Friends",
          topic: "Man, woman, boy, girl, and friend",
          order: 2,
          challenges: [
            makeSelect(3002, 1, 'Which one means "man"?', [
              { text: "男人", pronunciation: "nánrén", correct: true, imageSrc: "/man.svg" },
              { text: "女人", pronunciation: "nǚrén", correct: false, imageSrc: "/woman.svg" },
              { text: "朋友", pronunciation: "péngyou", correct: false, imageSrc: "/robot.svg" },
            ]),
            makeSelect(3002, 2, 'Which one means "girl"?', [
              { text: "男孩", pronunciation: "nánhái", correct: false, imageSrc: "/boy.svg" },
              { text: "女孩", pronunciation: "nǚhái", correct: true, imageSrc: "/girl.svg" },
              { text: "女人", pronunciation: "nǚrén", correct: false, imageSrc: "/woman.svg" },
            ]),
            makeAssist(
              3002,
              3,
              "朋友",
              [
                { text: "friend", correct: true },
                { text: "boy", correct: false },
                { text: "woman", correct: false },
              ],
              { subtext: "péngyou", speakText: "朋友" }
            ),
            makeType(
              3002,
              4,
              'Type "Thank you" in Chinese (汉字 or Pinyin)',
              ["谢谢", "xie xie", "xiexie", "xièxie"],
              "谢谢 (xièxie)",
              { hint: "xiexie" }
            ),
          ],
        },
        {
          id: 3003,
          unitId: 301,
          title: "Tea & Food",
          topic: "Water, tea, rice, and coffee",
          order: 3,
          challenges: [
            makeSelect(3003, 1, 'Which character means "tea"?', [
              { text: "茶", pronunciation: "chá", correct: true },
              { text: "水", pronunciation: "shuǐ", correct: false },
              { text: "米饭", pronunciation: "mǐfàn", correct: false },
            ]),
            makeAssist(
              3003,
              2,
              "苹果",
              [
                { text: "apple", correct: true },
                { text: "coffee", correct: false },
                { text: "rice", correct: false },
              ],
              { subtext: "píngguǒ", speakText: "苹果" }
            ),
            makeSelect(3003, 3, 'Which one means "water"?', [
              { text: "咖啡", pronunciation: "kāfēi", correct: false },
              { text: "水", pronunciation: "shuǐ", correct: true },
              { text: "茶", pronunciation: "chá", correct: false },
            ]),
            makeWordBank(
              3003,
              4,
              'Build: "I drink tea"',
              ["我", "喝", "茶"],
              [
                { text: "吃", pronunciation: "chī" },
                { text: "水", pronunciation: "shuǐ" },
              ],
              { 我: "wǒ", 喝: "hē", 茶: "chá" },
              { speakText: "我喝茶", displayAnswer: "我 喝 茶 (wǒ hē chá)" }
            ),
          ],
        },
        {
          id: 3004,
          unitId: 301,
          title: "Building Sentences",
          topic: "Ask questions and say what you like",
          order: 4,
          challenges: [
            makeWordBank(
              3004,
              1,
              'Build: "How are you?"',
              ["你", "好", "吗"],
              [
                { text: "我", pronunciation: "wǒ" },
                { text: "茶", pronunciation: "chá" },
              ],
              { 你: "nǐ", 好: "hǎo", 吗: "ma" },
              { speakText: "你好吗", displayAnswer: "你 好 吗 (nǐ hǎo ma)" }
            ),
            makeAssist(
              3004,
              2,
              "我 是 学生",
              [
                { text: "I am a student", correct: true },
                { text: "You drink water", correct: false },
                { text: "She likes tea", correct: false },
              ],
              { subtext: "wǒ shì xuésheng", speakText: "我是学生" }
            ),
            makeWordBank(
              3004,
              3,
              'Build: "I like apples"',
              ["我", "喜欢", "苹果"],
              [
                { text: "米饭", pronunciation: "mǐfàn" },
                { text: "去", pronunciation: "qù" },
              ],
              { 我: "wǒ", 喜欢: "xǐhuan", 苹果: "píngguǒ" },
              { speakText: "我喜欢苹果", displayAnswer: "我 喜欢 苹果" }
            ),
          ],
        },
      ],
    },
    {
      id: 302,
      courseId: 3,
      title: "Unit 2",
      description: "Daily conversations: numbers, city travel, and core verbs",
      accentColor: "bg-amber-500",
      order: 2,
      grammarTip:
        "Chinese numbers are super logical: 一 (1), 二 (2), 三 (3), 十 (10). Combine them directly to count higher: 十一 (11), 二十 (20)!",
      vocab: [
        { term: "一 / 二 / 三", pronunciation: "yī / èr / sān", meaning: "1 / 2 / 3" },
        { term: "五 / 十", pronunciation: "wǔ / shí", meaning: "5 / 10" },
        { term: "火车", pronunciation: "huǒchē", meaning: "train" },
        { term: "机场", pronunciation: "jīchǎng", meaning: "airport" },
        { term: "酒店", pronunciation: "jiǔdiàn", meaning: "hotel" },
        { term: "吃", pronunciation: "chī", meaning: "to eat" },
        { term: "去", pronunciation: "qù", meaning: "to go" },
        { term: "学习", pronunciation: "xuéxí", meaning: "to study" },
      ],
      lessons: [
        {
          id: 3005,
          unitId: 302,
          title: "Numbers",
          topic: "Count with Chinese characters",
          order: 1,
          challenges: [
            makeSelect(3005, 1, 'Which character means "three"?', [
              { text: "一", pronunciation: "yī", correct: false },
              { text: "三", pronunciation: "sān", correct: true },
              { text: "十", pronunciation: "shí", correct: false },
            ]),
            makeAssist(
              3005,
              2,
              "十",
              [
                { text: "ten", correct: true },
                { text: "five", correct: false },
                { text: "two", correct: false },
              ],
              { subtext: "shí", speakText: "十" }
            ),
            makeSelect(3005, 3, 'Which character means "five"?', [
              { text: "五", pronunciation: "wǔ", correct: true },
              { text: "二", pronunciation: "èr", correct: false },
              { text: "三", pronunciation: "sān", correct: false },
            ]),
            makeType(3005, 4, 'Type "one" in Chinese (汉字 or Pinyin)', ["一", "yi", "yī"], "一 (yī)"),
          ],
        },
        {
          id: 3006,
          unitId: 302,
          title: "City & Travel",
          topic: "Trains, airports, hotels, and maps",
          order: 2,
          challenges: [
            makeSelect(3006, 1, 'Which word means "train"?', [
              { text: "火车", pronunciation: "huǒchē", correct: true },
              { text: "学校", pronunciation: "xuéxiào", correct: false },
              { text: "地图", pronunciation: "dìtú", correct: false },
            ]),
            makeAssist(
              3006,
              2,
              "机场",
              [
                { text: "airport", correct: true },
                { text: "hotel", correct: false },
                { text: "map", correct: false },
              ],
              { subtext: "jīchǎng", speakText: "机场" }
            ),
            makeSelect(3006, 3, 'How do you say "hotel"?', [
              { text: "酒店", pronunciation: "jiǔdiàn", correct: true },
              { text: "火车", pronunciation: "huǒchē", correct: false },
              { text: "学校", pronunciation: "xuéxiào", correct: false },
            ]),
            makeWordBank(
              3006,
              4,
              'Build: "I go to the airport"',
              ["我", "去", "机场"],
              [
                { text: "酒店", pronunciation: "jiǔdiàn" },
                { text: "喝", pronunciation: "hē" },
              ],
              { 我: "wǒ", 去: "qù", 机场: "jīchǎng" },
              { speakText: "我去机场", displayAnswer: "我 去 机场 (wǒ qù jīchǎng)" }
            ),
          ],
        },
        {
          id: 3007,
          unitId: 302,
          title: "Core Verbs",
          topic: "Eat, drink, go, and study",
          order: 3,
          challenges: [
            makeSelect(3007, 1, 'Which word means "to study"?', [
              { text: "学习", pronunciation: "xuéxí", correct: true },
              { text: "吃", pronunciation: "chī", correct: false },
              { text: "去", pronunciation: "qù", correct: false },
            ]),
            makeAssist(
              3007,
              2,
              "吃",
              [
                { text: "to eat", correct: true },
                { text: "to drink", correct: false },
                { text: "to like", correct: false },
              ],
              { subtext: "chī", speakText: "吃" }
            ),
            makeWordBank(
              3007,
              3,
              'Build: "I study Chinese"',
              ["我", "学习", "中文"],
              [
                { text: "米饭", pronunciation: "mǐfàn" },
                { text: "去", pronunciation: "qù" },
              ],
              { 我: "wǒ", 学习: "xuéxí", 中文: "Zhōngwén" },
              { speakText: "我学习中文", displayAnswer: "我 学习 中文" }
            ),
          ],
        },
        {
          id: 3008,
          unitId: 302,
          title: "Unit 2 Checkpoint",
          topic: "Put your Mandarin skills together",
          order: 4,
          challenges: [
            makeWordBank(
              3008,
              1,
              'Build: "She eats rice"',
              ["她", "吃", "米饭"],
              [
                { text: "喝", pronunciation: "hē" },
                { text: "水", pronunciation: "shuǐ" },
              ],
              { 她: "tā", 吃: "chī", 米饭: "mǐfàn" },
              { speakText: "她吃米饭", displayAnswer: "她 吃 米饭" }
            ),
            makeAssist(
              3008,
              2,
              "我 去 酒店",
              [
                { text: "I go to the hotel", correct: true },
                { text: "I study at school", correct: false },
                { text: "I have a map", correct: false },
              ],
              { subtext: "wǒ qù jiǔdiàn", speakText: "我去酒店" }
            ),
            makeType(
              3008,
              3,
              'Translate to English: "我 喝 茶"',
              ["i drink tea", "i am drinking tea"],
              "I drink tea",
              { subtext: "wǒ hē chá", speakText: "我喝茶" }
            ),
          ],
        },
      ],
    },
  ],
};

// ============================================================================
// 4. RUSSIAN COURSE
// ============================================================================
const russianCourse: Course = {
  id: 4,
  code: "ru",
  title: "Russian",
  nativeTitle: "Русский",
  tagline: "Master Cyrillic script, friendly greetings, and real-world travel Russian.",
  locale: "ru-RU",
  scriptLabel: "Кириллица + Latin",
  imageSrc: "/ru.svg",
  units: [
    {
      id: 401,
      courseId: 4,
      title: "Unit 1",
      description: "Cyrillic & essentials: greetings, people, and café staples",
      accentColor: "bg-blue-600",
      order: 1,
      grammarTip:
        "Russian has no articles ('a' or 'the') and omits 'am / is / are' in the present tense! Many Cyrillic letters look familiar (А, К, М, О, Т), while others like П (P), Р (R), and Д (D) take a little practice.",
      vocab: [
        { term: "Привет", pronunciation: "privet", meaning: "Hi / Hello" },
        { term: "Спасибо", pronunciation: "spasibo", meaning: "Thank you" },
        { term: "Пожалуйста", pronunciation: "pozhaluysta", meaning: "Please / You're welcome" },
        { term: "Доброе утро", pronunciation: "dobroye utro", meaning: "Good morning" },
        { term: "вода", pronunciation: "voda", meaning: "water" },
        { term: "чай", pronunciation: "chay", meaning: "tea" },
        { term: "хлеб", pronunciation: "khleb", meaning: "bread" },
        { term: "друг", pronunciation: "drug", meaning: "friend" },
      ],
      lessons: [
        {
          id: 4001,
          unitId: 401,
          title: "Cyrillic Greetings",
          topic: "Say hi, thanks, and good morning",
          order: 1,
          challenges: [
            makeSelect(4001, 1, 'How do you say "Hi / Hello" in Russian?', [
              { text: "Привет", pronunciation: "privet", correct: true },
              { text: "Пока", pronunciation: "poka", correct: false },
              { text: "Спасибо", pronunciation: "spasibo", correct: false },
            ]),
            makeAssist(
              4001,
              2,
              "Спасибо",
              [
                { text: "Thank you", correct: true },
                { text: "Goodbye", correct: false },
                { text: "Good morning", correct: false },
              ],
              { subtext: "spasibo", speakText: "Спасибо" }
            ),
            makeSelect(4001, 3, 'Which phrase means "Good morning"?', [
              { text: "Доброе утро", pronunciation: "dobroye utro", correct: true },
              { text: "Пожалуйста", pronunciation: "pozhaluysta", correct: false },
              { text: "Пока", pronunciation: "poka", correct: false },
            ]),
            makeType(
              4001,
              4,
              'Type "Hi" in Russian (Cyrillic or Latin)',
              ["привет", "privet"],
              "Привет (privet)",
              { hint: "privet" }
            ),
          ],
        },
        {
          id: 4002,
          unitId: 401,
          title: "People & Friends",
          topic: "Man, woman, boy, girl, and friend",
          order: 2,
          challenges: [
            makeSelect(4002, 1, 'Which word means "man"?', [
              { text: "мужчина", pronunciation: "muzhchina", correct: true, imageSrc: "/man.svg" },
              { text: "женщина", pronunciation: "zhenshchina", correct: false, imageSrc: "/woman.svg" },
              { text: "друг", pronunciation: "drug", correct: false, imageSrc: "/robot.svg" },
            ]),
            makeSelect(4002, 2, 'Which word means "girl"?', [
              { text: "мальчик", pronunciation: "malchik", correct: false, imageSrc: "/boy.svg" },
              { text: "девочка", pronunciation: "devochka", correct: true, imageSrc: "/girl.svg" },
              { text: "женщина", pronunciation: "zhenshchina", correct: false, imageSrc: "/woman.svg" },
            ]),
            makeAssist(
              4002,
              3,
              "друг",
              [
                { text: "friend", correct: true },
                { text: "boy", correct: false },
                { text: "man", correct: false },
              ],
              { subtext: "drug", speakText: "друг" }
            ),
            makeType(
              4002,
              4,
              'Type "Thank you" in Russian (Cyrillic or Latin)',
              ["спасибо", "spasibo"],
              "Спасибо (spasibo)",
              { hint: "spasibo" }
            ),
          ],
        },
        {
          id: 4003,
          unitId: 401,
          title: "Tea & Café",
          topic: "Water, tea, bread, coffee, and apple",
          order: 3,
          challenges: [
            makeSelect(4003, 1, 'Which word means "tea"?', [
              { text: "чай", pronunciation: "chay", correct: true },
              { text: "вода", pronunciation: "voda", correct: false },
              { text: "хлеб", pronunciation: "khleb", correct: false },
            ]),
            makeAssist(
              4003,
              2,
              "вода",
              [
                { text: "water", correct: true },
                { text: "coffee", correct: false },
                { text: "apple", correct: false },
              ],
              { subtext: "voda", speakText: "вода" }
            ),
            makeSelect(4003, 3, 'How do you say "bread"?', [
              { text: "яблоко", pronunciation: "yabloko", correct: false },
              { text: "хлеб", pronunciation: "khleb", correct: true },
              { text: "кофе", pronunciation: "kofe", correct: false },
            ]),
            makeWordBank(
              4003,
              4,
              'Build: "I drink tea"',
              ["Я", "пью", "чай"],
              [
                { text: "хлеб", pronunciation: "khleb" },
                { text: "вода", pronunciation: "voda" },
              ],
              { Я: "ya", пью: "pyu", чай: "chay" },
              { speakText: "Я пью чай", displayAnswer: "Я пью чай (ya pyu chay)" }
            ),
          ],
        },
        {
          id: 4004,
          unitId: 401,
          title: "First Sentences",
          topic: "Greet friends and share what you love",
          order: 4,
          challenges: [
            makeWordBank(
              4004,
              1,
              'Build: "Good morning, friend"',
              ["Доброе", "утро", "друг"],
              [
                { text: "пока", pronunciation: "poka" },
                { text: "чай", pronunciation: "chay" },
              ],
              { Доброе: "dobroye", утро: "utro", друг: "drug" },
              { speakText: "Доброе утро, друг", displayAnswer: "Доброе утро, друг" }
            ),
            makeAssist(
              4004,
              2,
              "Как дела?",
              [
                { text: "How are you?", correct: true },
                { text: "Where is the train?", correct: false },
                { text: "Thank you very much", correct: false },
              ],
              { subtext: "kak dela?", speakText: "Как дела?" }
            ),
            makeWordBank(
              4004,
              3,
              'Build: "I love coffee"',
              ["Я", "люблю", "кофе"],
              [
                { text: "хлеб", pronunciation: "khleb" },
                { text: "поезд", pronunciation: "poyezd" },
              ],
              { Я: "ya", люблю: "lyublyu", кофе: "kofe" },
              { speakText: "Я люблю кофе", displayAnswer: "Я люблю кофе" }
            ),
          ],
        },
      ],
    },
    {
      id: 402,
      courseId: 4,
      title: "Unit 2",
      description: "Travel & everyday life: numbers, trains, and key verbs",
      accentColor: "bg-teal-600",
      order: 2,
      grammarTip:
        "Russian verbs conjugate by subject! From говорить (to speak), 'I speak' is 'Я говорю' (ya govoryu), and from читать (to read), 'I read' is 'Я читаю' (ya chitayu).",
      vocab: [
        { term: "один / два / три", pronunciation: "odin / dva / tri", meaning: "1 / 2 / 3" },
        { term: "пять / десять", pronunciation: "pyat / desyat", meaning: "5 / 10" },
        { term: "поезд", pronunciation: "poyezd", meaning: "train" },
        { term: "вокзал", pronunciation: "vokzal", meaning: "train station" },
        { term: "аэропорт", pronunciation: "aeroport", meaning: "airport" },
        { term: "отель", pronunciation: "otel", meaning: "hotel" },
        { term: "говорить", pronunciation: "govorit", meaning: "to speak" },
        { term: "читать", pronunciation: "chitat", meaning: "to read" },
      ],
      lessons: [
        {
          id: 4005,
          unitId: 402,
          title: "Numbers",
          topic: "Count in Russian from 1 to 10",
          order: 1,
          challenges: [
            makeSelect(4005, 1, 'Which word means "one"?', [
              { text: "один", pronunciation: "odin", correct: true },
              { text: "два", pronunciation: "dva", correct: false },
              { text: "три", pronunciation: "tri", correct: false },
            ]),
            makeAssist(
              4005,
              2,
              "пять",
              [
                { text: "five", correct: true },
                { text: "three", correct: false },
                { text: "ten", correct: false },
              ],
              { subtext: "pyat", speakText: "пять" }
            ),
            makeSelect(4005, 3, 'Which word means "ten"?', [
              { text: "десять", pronunciation: "desyat", correct: true },
              { text: "два", pronunciation: "dva", correct: false },
              { text: "один", pronunciation: "odin", correct: false },
            ]),
            makeType(4005, 4, 'Type "three" in Russian (Cyrillic or Latin)', ["три", "tri"], "три (tri)"),
          ],
        },
        {
          id: 4006,
          unitId: 402,
          title: "Places & Transport",
          topic: "Trains, stations, airports, and cities",
          order: 2,
          challenges: [
            makeSelect(4006, 1, 'Which word means "train"?', [
              { text: "поезд", pronunciation: "poyezd", correct: true },
              { text: "город", pronunciation: "gorod", correct: false },
              { text: "отель", pronunciation: "otel", correct: false },
            ]),
            makeAssist(
              4006,
              2,
              "вокзал",
              [
                { text: "train station", correct: true },
                { text: "airport", correct: false },
                { text: "city", correct: false },
              ],
              { subtext: "vokzal", speakText: "вокзал" }
            ),
            makeWordBank(
              4006,
              3,
              'Build: "Where is the station?"',
              ["Где", "вокзал?"],
              [
                { text: "поезд", pronunciation: "poyezd" },
                { text: "чай", pronunciation: "chay" },
              ],
              { Где: "gde", "вокзал?": "vokzal?" },
              { speakText: "Где вокзал?", displayAnswer: "Где вокзал? (gde vokzal?)" }
            ),
            makeType(
              4006,
              4,
              'Translate to English: "город"',
              ["city", "town", "the city"],
              "city",
              { subtext: "gorod", speakText: "город" }
            ),
          ],
        },
        {
          id: 4007,
          unitId: 402,
          title: "Common Verbs",
          topic: "Speak, read, know, and love",
          order: 3,
          challenges: [
            makeSelect(4007, 1, 'Which verb means "to speak"?', [
              { text: "говорить", pronunciation: "govorit", correct: true },
              { text: "читать", pronunciation: "chitat", correct: false },
              { text: "знать", pronunciation: "znat", correct: false },
            ]),
            makeAssist(
              4007,
              2,
              "читать",
              [
                { text: "to read", correct: true },
                { text: "to know", correct: false },
                { text: "to go", correct: false },
              ],
              { subtext: "chitat", speakText: "читать" }
            ),
            makeWordBank(
              4007,
              3,
              'Build: "I speak Russian"',
              ["Я", "говорю", "по-русски"],
              [
                { text: "читаю", pronunciation: "chitayu" },
                { text: "вода", pronunciation: "voda" },
              ],
              { Я: "ya", говорю: "govoryu", "по-русски": "po-russki" },
              { speakText: "Я говорю по-русски", displayAnswer: "Я говорю по-русски" }
            ),
          ],
        },
        {
          id: 4008,
          unitId: 402,
          title: "Unit 2 Checkpoint",
          topic: "Combine everything you learned in Russian",
          order: 4,
          challenges: [
            makeWordBank(
              4008,
              1,
              'Build: "Thank you for the tea"',
              ["Спасибо", "за", "чай"],
              [
                { text: "пока", pronunciation: "poka" },
                { text: "отель", pronunciation: "otel" },
              ],
              { Спасибо: "spasibo", за: "za", чай: "chay" },
              { speakText: "Спасибо за чай", displayAnswer: "Спасибо за чай" }
            ),
            makeAssist(
              4008,
              2,
              "Я читаю книгу",
              [
                { text: "I am reading a book", correct: true },
                { text: "I go to the airport", correct: false },
                { text: "I love tea", correct: false },
              ],
              { subtext: "ya chitayu knigu", speakText: "Я читаю книгу" }
            ),
            makeType(
              4008,
              3,
              'Translate to English: "Я пью чай"',
              ["i drink tea", "i am drinking tea"],
              "I drink tea",
              { subtext: "ya pyu chay", speakText: "Я пью чай" }
            ),
          ],
        },
      ],
    },
  ],
};

export const CURRICULUM: Course[] = [
  spanishCourse,
  japaneseCourse,
  chineseCourse,
  russianCourse,
];

export function findCourseById(courseId: number): Course | undefined {
  return CURRICULUM.find((c) => c.id === courseId);
}

export function findLessonById(lessonId: number): {
  course: Course;
  unit: Unit;
  lesson: Lesson;
} | undefined {
  for (const course of CURRICULUM) {
    for (const unit of course.units) {
      for (const lesson of unit.lessons) {
        if (lesson.id === lessonId) {
          return { course, unit, lesson };
        }
      }
    }
  }
  return undefined;
}

export function findChallengeById(challengeId: number): {
  course: Course;
  unit: Unit;
  lesson: Lesson;
  challenge: Challenge;
} | undefined {
  for (const course of CURRICULUM) {
    for (const unit of course.units) {
      for (const lesson of unit.lessons) {
        for (const challenge of lesson.challenges) {
          if (challenge.id === challengeId) {
            return { course, unit, lesson, challenge };
          }
        }
      }
    }
  }
  return undefined;
}

export type ChallengeType = "SELECT" | "ASSIST" | "WORD_BANK" | "TYPE" | "SPEAK";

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
  accentColor: string; // Tailwind bg class mapped in UnitBanner & mobile App
  cefrLevel: string;
  cefrOutcome: string;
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
  const bank: { text: string; pronunciation?: string }[] = [
    ...correctTokens.map((t) => ({
      text: t,
      pronunciation: tokenPronunciations?.[t],
    })),
    ...distractors,
  ];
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

function makeSpeak(
  lessonId: number,
  order: number,
  targetPhrase: string,
  englishMeaning: string,
  acceptedAnswers: string[],
  meta?: { subtext?: string; speakAudioSrc?: string }
): Challenge {
  const challengeId = nextChallengeId++;
  return {
    id: challengeId,
    lessonId,
    type: "SPEAK",
    question: targetPhrase,
    questionSubtext: meta?.subtext ?? null,
    speakText: targetPhrase,
    speakAudioSrc: meta?.speakAudioSrc ?? null,
    order,
    acceptedAnswers,
    displayAnswer: meta?.subtext ? `${targetPhrase} (${meta.subtext})` : targetPhrase,
    hint: englishMeaning,
    challengeOptions: [],
  };
}

// ============================================================================
// 1. VENEZUELAN SPANISH COURSE (5 Units · 20 Lessons)
// ============================================================================
const venezuelanSpanishCourse: Course = {
  id: 1,
  code: "es",
  title: "Venezuelan Spanish",
  nativeTitle: "Español venezolano",
  tagline:
    "Authentic Venezuelan greetings, arepas & café culture, criollo modismos, and regional speech.",
  locale: "es-VE",
  scriptLabel: "Modismos · es-VE",
  imageSrc: "/ve.svg",
  units: [
    {
      id: 101,
      courseId: 1,
      title: "Unit 1",
      description: "Saludos y Panas: Venezuelan greetings, people, and warm basics",
      accentColor: "bg-green-500",
      cefrLevel: "A1",
      cefrOutcome: "After completing Unit 1, you'll reach CEFR A1 Foundations — greeting Venezuelan friends, introducing yourself, and using warm everyday politeness.",
      order: 1,
      grammarTip:
        "Venezuelans love warm, friendly greetings! Say '¡Épale!' (Hey!) or '¿Qué más?' (What's up?) to friends, '¡Chévere!' when something is great, and 'A la orden' to mean 'You're welcome / Happy to help.'",
      vocab: [
        { term: "¡Épale!", meaning: "Hey there! / Hi!" },
        { term: "¿Qué más?", meaning: "What's up? / How's it going?" },
        { term: "¡Chévere!", meaning: "Cool! / Great! / Sounds good!" },
        { term: "A la orden", meaning: "You're welcome / At your service" },
        { term: "el pana", meaning: "close friend / buddy" },
        { term: "el chamo / la chama", meaning: "guy / girl (young person)" },
        { term: "el hombre", meaning: "the man", audioSrc: "/es_man.mp3" },
        { term: "la mujer", meaning: "the woman", audioSrc: "/es_woman.mp3" },
      ],
      lessons: [
        {
          id: 1001,
          unitId: 101,
          title: "Venezuelan Greetings",
          topic: "Say ¡Épale!, ¿Qué más?, and ¡Chévere!",
          order: 1,
          challenges: [
            makeSelect(1001, 1, 'How do Venezuelans casually say "Hey there!"?', [
              { text: "¡Épale!", correct: true },
              { text: "¡Chao!", correct: false },
              { text: "Con permiso", correct: false },
            ]),
            makeAssist(
              1001,
              2,
              "¿Qué más?",
              [
                { text: "What's up? / How's it going?", correct: true },
                { text: "Good night", correct: false },
                { text: "Where is the bus?", correct: false },
              ],
              { speakText: "¿Qué más?" }
            ),
            makeSelect(1001, 3, 'Which iconic word means "Cool / Awesome / Great"?', [
              { text: "¡Chévere!", correct: true },
              { text: "Ahorita", correct: false },
              { text: "La cola", correct: false },
            ]),
            makeWordBank(
              1001,
              4,
              'Build: "Hey, what\'s up?"',
              ["¡Épale,", "qué", "más?"],
              [{ text: "chao" }, { text: "arepa" }],
              undefined,
              { speakText: "¡Épale, qué más?", displayAnswer: "¡Épale, qué más?" }
            ),
            makeType(
              1001,
              5,
              'Type the Venezuelan word for "Cool / Great"',
              ["chevere", "chévere", "¡chévere!", "!chevere!"],
              "¡Chévere!",
              { hint: "Starts with Ch..." }
            ),
            makeSpeak(1001, 6, "¡Épale, qué más!", "Hey there, what's up?", ["epale que mas", "épale qué más", "epale", "que mas"]),
          ],
        },
        {
          id: 1002,
          unitId: 101,
          title: "People & Panas",
          topic: "Meet el pana, el chamo, la chama, and friends",
          order: 2,
          challenges: [
            makeSelect(1002, 1, 'Which one means "close friend / buddy"?', [
              { text: "el pana", correct: true, imageSrc: "/robot.svg", audioSrc: "/es_robot.mp3" },
              { text: "el hombre", correct: false, imageSrc: "/man.svg", audioSrc: "/es_man.mp3" },
              { text: "la mujer", correct: false, imageSrc: "/woman.svg", audioSrc: "/es_woman.mp3" },
            ]),
            makeSelect(1002, 2, 'In Venezuela, which word means "the young woman / girl"?', [
              { text: "el chamo", correct: false, imageSrc: "/boy.svg", audioSrc: "/es_boy.mp3" },
              { text: "la chama", correct: true, imageSrc: "/girl.svg", audioSrc: "/es_girl.mp3" },
              { text: "el hombre", correct: false, imageSrc: "/man.svg", audioSrc: "/es_man.mp3" },
            ]),
            makeAssist(
              1002,
              3,
              "el chamo",
              [
                { text: "the guy / kid / boy", correct: true },
                { text: "the coffee", correct: false },
                { text: "the traffic jam", correct: false },
              ],
              { speakText: "el chamo" }
            ),
            makeSelect(1002, 4, 'Which one is "the woman"?', [
              { text: "la mujer", correct: true, imageSrc: "/woman.svg", audioSrc: "/es_woman.mp3" },
              { text: "el niño", correct: false, imageSrc: "/boy.svg", audioSrc: "/es_boy.mp3" },
              { text: "el zombie", correct: false, imageSrc: "/zombie.svg", audioSrc: "/es_zombie.mp3" },
            ]),
            makeType(
              1002,
              5,
              'Type the Venezuelan word for "buddy / friend"',
              ["pana", "el pana", "mi pana"],
              "el pana",
              { hint: "p-a-n-a" }
            ),
          ],
        },
        {
          id: 1003,
          unitId: 101,
          title: "Warm Politeness",
          topic: "Use A la orden, Con permiso, and Todo chévere",
          order: 3,
          challenges: [
            makeAssist(
              1003,
              1,
              "A la orden",
              [
                { text: "You're welcome / At your service", correct: true },
                { text: "See you tomorrow", correct: false },
                { text: "Excuse me, I'm lost", correct: false },
              ],
              { speakText: "A la orden" }
            ),
            makeSelect(1003, 2, 'How do you politely say "Excuse me" when walking past someone?', [
              { text: "Con permiso", correct: true },
              { text: "¡Chao!", correct: false },
              { text: "¡Épale!", correct: false },
            ]),
            makeWordBank(
              1003,
              3,
              'Build: "Everything is great, buddy"',
              ["Todo", "chévere", "pana"],
              [{ text: "adiós" }, { text: "metro" }],
              undefined,
              { speakText: "Todo chévere, pana", displayAnswer: "Todo chévere, pana" }
            ),
            makeType(
              1003,
              4,
              'Type "Good morning" in Spanish',
              ["buenos dias", "buenos días"],
              "Buenos días",
              { hint: "Buenos ..." }
            ),
          ],
        },
        {
          id: 1004,
          unitId: 101,
          title: "Unit 1 Conversation",
          topic: "Greet a Venezuelan friend naturally",
          order: 4,
          challenges: [
            makeWordBank(
              1004,
              1,
              'Translate: "Hey buddy, how\'s it going?"',
              ["¡Épale", "pana,", "qué", "más?"],
              [{ text: "chao" }, { text: "cola" }],
              undefined,
              { speakText: "¡Épale pana, qué más?", displayAnswer: "¡Épale pana, qué más?" }
            ),
            makeAssist(
              1004,
              2,
              "Muchas gracias — ¡A la orden!",
              [
                { text: "Thank you very much — Happy to help!", correct: true },
                { text: "Good evening — Goodbye!", correct: false },
                { text: "Wait a minute — Let's go!", correct: false },
              ],
              { speakText: "Muchas gracias. ¡A la orden!" }
            ),
            makeType(
              1004,
              3,
              'Translate to English: "Todo chévere"',
              ["all good", "everything is great", "everything is cool", "all great", "everything good"],
              "All good / Everything is great",
              { speakText: "Todo chévere" }
            ),
            makeSpeak(1004, 4, "Todo chévere, mi pana", "All good, my friend", ["todo chevere mi pana", "todo chévere mi pana", "todo chevere pana"]),
          ],
        },
      ],
    },
    {
      id: 102,
      courseId: 1,
      title: "Unit 2",
      description: "Arepas y Sabores: arepera classics, coffee, and criollo food",
      accentColor: "bg-emerald-600",
      cefrLevel: "A1",
      cefrOutcome: "After completing Unit 2, you'll reach CEFR A1 — ordering arepas, tequeños, guayoyo, and criollo dishes confidently.",
      order: 2,
      grammarTip:
        "Ordering coffee in Venezuela is an art! Ask for a 'guayoyo' (smooth light black coffee), a 'negrito' (strong espresso), or a 'marrón' (coffee with milk). Pair it with an 'arepa reina pepiada' or 'tequeños'!",
      vocab: [
        { term: "la arepa", meaning: "grilled cornmeal pocket" },
        { term: "la reina pepiada", meaning: "chicken & avocado arepa" },
        { term: "los tequeños", meaning: "crispy fried cheese sticks" },
        { term: "la cachapa", meaning: "sweet fresh-corn pancake" },
        { term: "el guayoyo", meaning: "light black Venezuelan coffee" },
        { term: "el papelón con limón", meaning: "sugarcane limeade" },
        { term: "el pabellón criollo", meaning: "national dish (beef, beans, rice, plantain)" },
        { term: "las caraotas", meaning: "black beans" },
      ],
      lessons: [
        {
          id: 1005,
          unitId: 102,
          title: "Arepera Classics",
          topic: "Arepas, tequeños, empanadas, and cachapas",
          order: 1,
          challenges: [
            makeSelect(1005, 1, 'What are Venezuela\'s famous crispy fried cheese sticks called?', [
              { text: "los tequeños", correct: true },
              { text: "las caraotas", correct: false },
              { text: "los corotos", correct: false },
            ]),
            makeAssist(
              1005,
              2,
              "la reina pepiada",
              [
                { text: "chicken & avocado arepa", correct: true },
                { text: "sweet corn pancake", correct: false },
                { text: "black bean soup", correct: false },
              ],
              { speakText: "la reina pepiada" }
            ),
            makeSelect(1005, 3, 'Which dish is a sweet fresh-corn pancake served with cheese?', [
              { text: "la cachapa", correct: true },
              { text: "el guayoyo", correct: false },
              { text: "la hallaca", correct: false },
            ]),
            makeType(
              1005,
              4,
              'Type Venezuela\'s iconic grilled cornmeal bread',
              ["arepa", "la arepa"],
              "la arepa",
              { hint: "a-r-e-p-a" }
            ),
            makeSpeak(1005, 5, "Quiero una arepa reina pepiada", "I want a chicken & avocado arepa", ["quiero una arepa reina pepiada", "una arepa reina pepiada"]),
          ],
        },
        {
          id: 1006,
          unitId: 102,
          title: "Café & Drinks",
          topic: "Order guayoyo, marrón, chicha, and papelón",
          order: 2,
          challenges: [
            makeSelect(1006, 1, 'Which coffee order is a smooth, light black coffee?', [
              { text: "el guayoyo", correct: true },
              { text: "la chicha", correct: false },
              { text: "las tajadas", correct: false },
            ]),
            makeAssist(
              1006,
              2,
              "el papelón con limón",
              [
                { text: "refreshing sugarcane limeade", correct: true },
                { text: "espresso with milk", correct: false },
                { text: "fried sweet plantains", correct: false },
              ],
              { speakText: "el papelón con limón" }
            ),
            makeSelect(1006, 3, 'How do you order coffee with milk in Caracas?', [
              { text: "un marrón", correct: true },
              { text: "una cola", correct: false },
              { text: "un pabellón", correct: false },
            ]),
            makeWordBank(
              1006,
              4,
              'Build: "I want a guayoyo, please"',
              ["Quiero", "un", "guayoyo", "por", "favor"],
              [{ text: "chao" }, { text: "metro" }],
              undefined,
              { speakText: "Quiero un guayoyo, por favor", displayAnswer: "Quiero un guayoyo, por favor" }
            ),
          ],
        },
        {
          id: 1007,
          unitId: 102,
          title: "Criollo Favorites",
          topic: "Pabellón, caraotas, tajadas, and hallacas",
          order: 3,
          challenges: [
            makeSelect(1007, 1, 'In Venezuela, what are black beans called?', [
              { text: "las caraotas", correct: true },
              { text: "los tequeños", correct: false },
              { text: "las chamas", correct: false },
            ]),
            makeAssist(
              1007,
              2,
              "las tajadas",
              [
                { text: "fried sweet plantain slices", correct: true },
                { text: "salty white cheese", correct: false },
                { text: "corn empanadas", correct: false },
              ],
              { speakText: "las tajadas" }
            ),
            makeSelect(1007, 3, 'What is the traditional Venezuelan Christmas corn parcel wrapped in plantain leaves?', [
              { text: "la hallaca", correct: true },
              { text: "la cachapa", correct: false },
              { text: "el guayoyo", correct: false },
            ]),
            makeType(
              1007,
              4,
              'Type the name of Venezuela\'s national dish (beef, beans, rice & plantains)',
              ["pabellon", "pabellón", "el pabellon", "el pabellón", "pabellon criollo", "pabellón criollo"],
              "el pabellón criollo",
              { hint: "Starts with P..." }
            ),
          ],
        },
        {
          id: 1008,
          unitId: 102,
          title: "At the Arepera",
          topic: "Order a full Venezuelan meal",
          order: 4,
          challenges: [
            makeWordBank(
              1008,
              1,
              'Order: "One reina pepiada arepa, please"',
              ["Una", "arepa", "reina", "pepiada", "por", "favor"],
              [{ text: "carro" }, { text: "pana" }],
              undefined,
              {
                speakText: "Una arepa reina pepiada, por favor",
                displayAnswer: "Una arepa reina pepiada, por favor",
              }
            ),
            makeAssist(
              1008,
              2,
              "Los tequeños están buenísimos",
              [
                { text: "The cheese sticks are delicious", correct: true },
                { text: "The coffee is too cold", correct: false },
                { text: "We need two more chairs", correct: false },
              ],
              { speakText: "Los tequeños están buenísimos" }
            ),
            makeType(
              1008,
              3,
              'Translate to English: "Quiero un guayoyo"',
              ["i want a guayoyo", "i want a black coffee", "i want coffee", "i want a light black coffee"],
              "I want a guayoyo (light black coffee)",
              { speakText: "Quiero un guayoyo" }
            ),
          ],
        },
      ],
    },
    {
      id: 103,
      courseId: 1,
      title: "Unit 3",
      description: "Vida Diaria y Callejear: transit, home life, and timing",
      accentColor: "bg-amber-500",
      cefrLevel: "A1+",
      cefrOutcome: "After completing Unit 3, you'll reach CEFR A1+ — navigating Caracas transit, talking about home life, numbers, and daily plans.",
      order: 3,
      grammarTip:
        "Everyday nouns in Venezuela differ from Spain! You'll hear 'carro' (car), 'camionetica' (minibus), 'cola' (traffic jam or waiting line), 'nevera' (fridge), 'corotos' (stuff/things), and 'ahorita' (right now — or soon!).",
      vocab: [
        { term: "el carro", meaning: "the car" },
        { term: "la camionetica", meaning: "the minibus / local bus" },
        { term: "la cola", meaning: "traffic jam / queue" },
        { term: "la nevera", meaning: "the refrigerator" },
        { term: "los corotos", meaning: "stuff / belongings / things" },
        { term: "ahorita", meaning: "right now / in a little while" },
        { term: "la rumba", meaning: "party / night out" },
        { term: "el metro", meaning: "the subway" },
      ],
      lessons: [
        {
          id: 1009,
          unitId: 103,
          title: "Getting Around Town",
          topic: "Navigate cars, camioneticas, and la cola",
          order: 1,
          challenges: [
            makeSelect(1009, 1, 'What do Venezuelans call a traffic jam or a waiting line?', [
              { text: "la cola", correct: true },
              { text: "la rumba", correct: false },
              { text: "la arepa", correct: false },
            ]),
            makeAssist(
              1009,
              2,
              "la camionetica",
              [
                { text: "the local minibus", correct: true },
                { text: "the airport", correct: false },
                { text: "the refrigerator", correct: false },
              ],
              { speakText: "la camionetica" }
            ),
            makeSelect(1009, 3, 'How do you say "the car" in Venezuelan Spanish?', [
              { text: "el carro", correct: true },
              { text: "el guayoyo", correct: false },
              { text: "el coroto", correct: false },
            ]),
            makeWordBank(
              1009,
              4,
              'Build: "There is a lot of traffic today"',
              ["Hay", "mucha", "cola", "hoy"],
              [{ text: "arepa" }, { text: "pana" }],
              undefined,
              { speakText: "Hay mucha cola hoy" }
            ),
            makeSpeak(1009, 5, "Hay mucha cola hoy", "There is a lot of traffic today", ["hay mucha cola hoy", "mucha cola hoy"]),
          ],
        },
        {
          id: 1010,
          unitId: 103,
          title: "Around the House",
          topic: "Nevera, cuarto, corotos, and llave",
          order: 2,
          challenges: [
            makeSelect(1010, 1, 'What is the Venezuelan word for "stuff / things / belongings"?', [
              { text: "los corotos", correct: true },
              { text: "las caraotas", correct: false },
              { text: "los chamos", correct: false },
            ]),
            makeAssist(
              1010,
              2,
              "la nevera",
              [
                { text: "the refrigerator", correct: true },
                { text: "the key", correct: false },
                { text: "the bedroom", correct: false },
              ],
              { speakText: "la nevera" }
            ),
            makeSelect(1010, 3, 'Which word means "the bedroom"?', [
              { text: "el cuarto", correct: true },
              { text: "la cola", correct: false },
              { text: "el metro", correct: false },
            ]),
            makeType(
              1010,
              4,
              'Type the Venezuelan word for "things / stuff" (plural)',
              ["corotos", "los corotos"],
              "los corotos",
              { hint: "c-o-r-o-t-o-s" }
            ),
          ],
        },
        {
          id: 1011,
          unitId: 103,
          title: "Numbers & Venezuelan Time",
          topic: "Count and understand ahorita",
          order: 3,
          challenges: [
            makeAssist(
              1011,
              1,
              "ahorita",
              [
                { text: "right now / in a moment", correct: true },
                { text: "last week", correct: false },
                { text: "never", correct: false },
              ],
              { speakText: "ahorita" }
            ),
            makeSelect(1011, 2, 'Which number is "five"?', [
              { text: "uno", correct: false },
              { text: "tres", correct: false },
              { text: "cinco", correct: true },
            ]),
            makeWordBank(
              1011,
              3,
              'Build: "I am coming right now"',
              ["Ya", "voy", "ahorita"],
              [{ text: "mañana" }, { text: "nevera" }],
              undefined,
              { speakText: "Ya voy ahorita" }
            ),
            makeType(
              1011,
              4,
              'Type "tomorrow" in Spanish',
              ["manana", "mañana"],
              "mañana",
              { hint: "Starts with m..." }
            ),
          ],
        },
        {
          id: 1012,
          unitId: 103,
          title: "Daily Situations",
          topic: "Chat about traffic, transit, and plans",
          order: 4,
          challenges: [
            makeWordBank(
              1012,
              1,
              'Build: "Let\'s go to the party tomorrow"',
              ["Vamos", "para", "la", "rumba", "mañana"],
              [{ text: "cola" }, { text: "nevera" }],
              undefined,
              { speakText: "Vamos para la rumba mañana" }
            ),
            makeAssist(
              1012,
              2,
              "Voy en el metro ahorita",
              [
                { text: "I'm on the subway right now", correct: true },
                { text: "I left my keys at home", correct: false },
                { text: "Let's eat arepas later", correct: false },
              ],
              { speakText: "Voy en el metro ahorita" }
            ),
            makeType(
              1012,
              3,
              'Translate to English: "Hay mucha cola hoy"',
              ["there is a lot of traffic today", "there is lots of traffic today", "there is heavy traffic today", "there is a long line today"],
              "There is a lot of traffic today",
              { speakText: "Hay mucha cola hoy" }
            ),
          ],
        },
      ],
    },
    {
      id: 104,
      courseId: 1,
      title: "Unit 4",
      description: "Expresiones Criollas: authentic Venezuelan idioms and vibes",
      accentColor: "bg-rose-500",
      cefrLevel: "A2",
      cefrOutcome: "After completing Unit 4, you'll reach CEFR A2 — using authentic Venezuelan idioms (modismos), reactions, and weather expressions.",
      order: 4,
      grammarTip:
        "Venezuelan idioms bring every conversation to life: 'de pana' means 'seriously / for real', 'echarle pichón' means 'to put your heart into it / work hard', 'estar mosca' means 'stay alert!', and a torrential tropical rainstorm is 'un palo de agua'!",
      vocab: [
        { term: "¡Qué fino!", meaning: "How nice! / Cool!" },
        { term: "¡Brutal!", meaning: "Awesome! / Incredible!" },
        { term: "de pana", meaning: "seriously / for real / honestly" },
        { term: "echarle pichón", meaning: "to work hard / go for it!" },
        { term: "estar mosca", meaning: "to stay sharp / watch out" },
        { term: "sin pena", meaning: "don't be shy / feel free" },
        { term: "el palo de agua", meaning: "heavy tropical downpour" },
        { term: "la brisa", meaning: "breeze" },
      ],
      lessons: [
        {
          id: 1013,
          unitId: 104,
          title: "Positive Vibes",
          topic: "React with ¡Qué fino!, ¡Brutal!, and ¡Buenísimo!",
          order: 1,
          challenges: [
            makeSelect(1013, 1, 'How do Venezuelans enthusiastically say "How nice / So cool!"?', [
              { text: "¡Qué fino!", correct: true },
              { text: "¡Qué cola!", correct: false },
              { text: "Con permiso", correct: false },
            ]),
            makeAssist(
              1013,
              2,
              "¡Brutal!",
              [
                { text: "Awesome! / Mind-blowing!", correct: true },
                { text: "Too expensive", correct: false },
                { text: "Very sleepy", correct: false },
              ],
              { speakText: "¡Brutal!" }
            ),
            makeSelect(1013, 3, 'Which phrase invites a guest with "Don\'t be shy / Make yourself at home"?', [
              { text: "Sin pena", correct: true },
              { text: "Estar mosca", correct: false },
              { text: "A la cola", correct: false },
            ]),
            makeType(
              1013,
              4,
              'Type the Venezuelan phrase for "For real / Seriously"',
              ["de pana"],
              "de pana",
              { hint: "de ..." }
            ),
            makeSpeak(1013, 5, "¡Qué fino, de pana!", "How cool, for real!", ["que fino de pana", "qué fino de pana", "que fino"]),
          ],
        },
        {
          id: 1014,
          unitId: 104,
          title: "Everyday Idioms",
          topic: "Master echarle pichón and estar mosca",
          order: 2,
          challenges: [
            makeAssist(
              1014,
              1,
              "echarle pichón",
              [
                { text: "to put in full effort / go for it", correct: true },
                { text: "to take a nap", correct: false },
                { text: "to buy groceries", correct: false },
              ],
              { speakText: "echarle pichón" }
            ),
            makeSelect(1014, 2, 'Which expression means "Stay alert / Keep your eyes peeled"?', [
              { text: "estar mosca", correct: true },
              { text: "hablar bajito", correct: false },
              { text: "tomar guayoyo", correct: false },
            ]),
            makeWordBank(
              1014,
              3,
              'Build: "We have to go for it!"',
              ["Hay", "que", "echarle", "pichón"],
              [{ text: "mosca" }, { text: "nevera" }],
              undefined,
              { speakText: "Hay que echarle pichón" }
            ),
            makeType(
              1014,
              4,
              'Translate to English: "sin pena"',
              ["dont be shy", "don't be shy", "no shame", "feel free", "without shyness"],
              "Don't be shy",
              { speakText: "sin pena" }
            ),
          ],
        },
        {
          id: 1015,
          unitId: 104,
          title: "Weather & Feelings",
          topic: "Tropical rainstorms, heat, and good moods",
          order: 3,
          challenges: [
            makeSelect(1015, 1, 'What do Venezuelans call a sudden, heavy tropical downpour?', [
              { text: "un palo de agua", correct: true },
              { text: "un papelón", correct: false },
              { text: "una cachapa", correct: false },
            ]),
            makeAssist(
              1015,
              2,
              "¡Qué calor hace hoy!",
              [
                { text: "It's so hot today!", correct: true },
                { text: "It's snowing today!", correct: false },
                { text: "I'm very hungry!", correct: false },
              ],
              { speakText: "¡Qué calor hace hoy!" }
            ),
            makeSelect(1015, 3, 'Which phrase means "I am happy"?', [
              { text: "Estoy contento", correct: true },
              { text: "Estoy cansado", correct: false },
              { text: "Tengo sueño", correct: false },
            ]),
            makeWordBank(
              1015,
              4,
              'Build: "A huge downpour fell!"',
              ["Cayó", "un", "palo", "de", "agua"],
              [{ text: "café" }, { text: "rumba" }],
              undefined,
              { speakText: "Cayó un palo de agua" }
            ),
          ],
        },
        {
          id: 1016,
          unitId: 104,
          title: "Talk Like a Pana",
          topic: "Combine Venezuelan idioms smoothly",
          order: 4,
          challenges: [
            makeWordBank(
              1016,
              1,
              'Build: "For real, it is delicious!"',
              ["De", "pana", "está", "buenísimo"],
              [{ text: "cola" }, { text: "carro" }],
              undefined,
              { speakText: "De pana está buenísimo" }
            ),
            makeAssist(
              1016,
              2,
              "Estate mosca con la lluvia",
              [
                { text: "Watch out for the rain", correct: true },
                { text: "Enjoy the sunny beach", correct: false },
                { text: "Order two more arepas", correct: false },
              ],
              { speakText: "Estate mosca con la lluvia" }
            ),
            makeType(
              1016,
              3,
              'Translate to English: "¡Qué fino!"',
              ["how nice", "so cool", "cool", "nice", "how cool"],
              "How nice! / So cool!",
              { speakText: "¡Qué fino!" }
            ),
          ],
        },
      ],
    },
    {
      id: 105,
      courseId: 1,
      title: "Unit 5",
      description: "Regiones y Verbos: beaches, Andes, Zulia voseo, and verbs",
      accentColor: "bg-blue-600",
      cefrLevel: "A2+",
      cefrOutcome: "After completing Unit 5, you'll reach CEFR A2+ — discussing travel across Venezuela's regions, conjugating verbs, and recognizing Zulia voseo.",
      order: 5,
      grammarTip:
        "Venezuela is rich in regional dialects! In Zulia (Maracaibo), speakers use 'voseo' — e.g. '¿Cómo estáis vos?' (How are you?) and exclaim '¡Qué molleja!' (Whoa!). Across the country, core -ar/-er/-ir verbs like viajar (travel), hablar (speak), and comer (eat) unlock full conversations.",
      vocab: [
        { term: "la playa", meaning: "the beach (e.g. Margarita, Los Roques)" },
        { term: "la montaña", meaning: "the mountain (e.g. Mérida, El Ávila)" },
        { term: "el salto", meaning: "the waterfall (e.g. Salto Ángel)" },
        { term: "viajar", meaning: "to travel" },
        { term: "hablar", meaning: "to speak" },
        { term: "rumbear", meaning: "to go out / party" },
        { term: "¿Cómo estáis vos?", meaning: "How are you? (Zulia voseo)" },
        { term: "¡Qué molleja!", meaning: "Whoa! / Unbelievable! (Maracaibo)" },
      ],
      lessons: [
        {
          id: 1017,
          unitId: 105,
          title: "Iconic Landscapes",
          topic: "Playas, El Ávila, Los Llanos, and Salto Ángel",
          order: 1,
          challenges: [
            makeSelect(1017, 1, 'Which word means "the beach" (like Los Roques or Margarita)?', [
              { text: "la playa", correct: true },
              { text: "el llano", correct: false },
              { text: "la montaña", correct: false },
            ]),
            makeAssist(
              1017,
              2,
              "el Salto Ángel",
              [
                { text: "Angel Falls (world's highest waterfall)", correct: true },
                { text: "The Caracas subway line", correct: false },
                { text: "A sweet corn pancake", correct: false },
              ],
              { speakText: "el Salto Ángel" }
            ),
            makeSelect(1017, 3, 'Which word means "the mountain" (like Mérida or El Ávila)?', [
              { text: "la montaña", correct: true },
              { text: "la isla", correct: false },
              { text: "la brisa", correct: false },
            ]),
            makeType(
              1017,
              4,
              'Type "the island" in Spanish',
              ["la isla", "isla"],
              "la isla",
              { hint: "la i..." }
            ),
            makeSpeak(1017, 5, "Quiero viajar a la playa", "I want to travel to the beach", ["quiero viajar a la playa", "viajar a la playa"]),
          ],
        },
        {
          id: 1018,
          unitId: 105,
          title: "Core Action Verbs",
          topic: "Hablar, viajar, comer, caminar, and rumbear",
          order: 2,
          challenges: [
            makeSelect(1018, 1, 'Which verb means "to travel"?', [
              { text: "viajar", correct: true },
              { text: "comer", correct: false },
              { text: "hablar", correct: false },
            ]),
            makeAssist(
              1018,
              2,
              "rumbear",
              [
                { text: "to go out and party", correct: true },
                { text: "to cook dinner", correct: false },
                { text: "to study for a test", correct: false },
              ],
              { speakText: "rumbear" }
            ),
            makeWordBank(
              1018,
              3,
              'Build: "I speak Venezuelan Spanish"',
              ["Yo", "hablo", "español", "venezolano"],
              [{ text: "como" }, { text: "playa" }],
              undefined,
              { speakText: "Yo hablo español venezolano" }
            ),
            makeType(
              1018,
              4,
              'Type "to eat" in Spanish',
              ["comer"],
              "comer"
            ),
          ],
        },
        {
          id: 1019,
          unitId: 105,
          title: "Regional Flavors",
          topic: "Maracaibo voseo, Andes, and Caracas",
          order: 3,
          challenges: [
            makeAssist(
              1019,
              1,
              "¿Cómo estáis vos?",
              [
                { text: "How are you? (Zulia / Maracaibo voseo)", correct: true },
                { text: "Where is the airport?", correct: false },
                { text: "What time is dinner?", correct: false },
              ],
              { speakText: "¿Cómo estáis vos?" }
            ),
            makeSelect(1019, 2, 'Which famous Maracaibo exclamation means "Whoa / No way!"?', [
              { text: "¡Qué molleja!", correct: true },
              { text: "A la orden", correct: false },
              { text: "Con permiso", correct: false },
            ]),
            makeSelect(1019, 3, 'What do Venezuelans affectionately call someone from Caracas?', [
              { text: "caraqueño", correct: true },
              { text: "guayoyo", correct: false },
              { text: "tequeño", correct: false },
            ]),
            makeType(
              1019,
              4,
              'Translate to English: "mi tierra"',
              ["my homeland", "my land", "my country", "my home"],
              "my homeland",
              { speakText: "mi tierra" }
            ),
          ],
        },
        {
          id: 1020,
          unitId: 105,
          title: "Venezuelan Checkpoint",
          topic: "Master everything from Units 1–5",
          order: 4,
          challenges: [
            makeWordBank(
              1020,
              1,
              'Build: "I want to travel to the beach"',
              ["Quiero", "viajar", "a", "la", "playa"],
              [{ text: "cola" }, { text: "nevera" }],
              undefined,
              { speakText: "Quiero viajar a la playa" }
            ),
            makeAssist(
              1020,
              2,
              "De pana, me encanta la arepa",
              [
                { text: "For real, I love arepas", correct: true },
                { text: "Watch out for the rain", correct: false },
                { text: "We are stuck in traffic", correct: false },
              ],
              { speakText: "De pana, me encanta la arepa" }
            ),
            makeWordBank(
              1020,
              3,
              'Build: "How cool to visit Venezuela!"',
              ["¡Qué", "fino", "conocer", "Venezuela!"],
              [{ text: "chao" }, { text: "carro" }],
              undefined,
              { speakText: "¡Qué fino conocer Venezuela!" }
            ),
            makeType(
              1020,
              4,
              'Translate to Venezuelan Spanish: "Hey buddy!"',
              ["epale pana", "¡épale pana!", "épale pana", "epale, pana", "¡épale, pana!"],
              "¡Épale, pana!"
            ),
          ],
        },
      ],
    },
  ],
};

// ============================================================================
// 2. JAPANESE COURSE (3 Units · 12 Lessons)
// ============================================================================
const japaneseCourse: Course = {
  id: 2,
  code: "jp",
  title: "Japanese",
  nativeTitle: "日本語",
  tagline: "Hiragana basics, polite expressions, Tokyo transit, and daily shopping.",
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
      cefrLevel: "A1",
      cefrOutcome: "After completing Unit 1, you'll reach CEFR A1 (JLPT N5 Foundations) — polite Japanese greetings, introductions, and food basics.",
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
            makeSpeak(2001, 5, "こんにちは、ありがとう", "Hello, thank you", ["こんにちは ありがとう", "こんにちはありがとう", "konnichiwa arigatou", "konnichiwa"], { subtext: "konnichiwa, arigatou" }),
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
      cefrLevel: "A1+",
      cefrOutcome: "After completing Unit 2, you'll reach CEFR A1+ (JLPT N5 Core) — navigating stations, numbers, and everyday -masu verbs.",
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
            makeSpeak(2005, 5, "えき へ いきます", "I go to the station", ["えきへいきます", "駅へ行きます", "eki e ikimasu"], { subtext: "eki e ikimasu" }),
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
    {
      id: 203,
      courseId: 2,
      title: "Unit 3",
      description: "Daily Life & Shopping: family, colors, and asking prices",
      accentColor: "bg-teal-600",
      cefrLevel: "A2",
      cefrOutcome: "After completing Unit 3, you'll reach CEFR A2 (JLPT N5+) — talking about family, days, colors, and shopping politely.",
      order: 3,
      grammarTip:
        "Use これ (kore — this) and それ (sore — that) when shopping! Ask 'これ は いくら です か' (kore wa ikura desu ka — How much is this?) and 'これ を ください' (This one, please).",
      vocab: [
        { term: "かぞく", pronunciation: "kazoku", meaning: "family" },
        { term: "おかあさん", pronunciation: "okaasan", meaning: "mother" },
        { term: "おとうさん", pronunciation: "otousan", meaning: "father" },
        { term: "いくら", pronunciation: "ikura", meaning: "how much" },
        { term: "これ", pronunciation: "kore", meaning: "this one" },
        { term: "あか / あお", pronunciation: "aka / ao", meaning: "red / blue" },
        { term: "きょう / あした", pronunciation: "kyou / ashita", meaning: "today / tomorrow" },
        { term: "おいしい", pronunciation: "oishii", meaning: "delicious" },
      ],
      lessons: [
        {
          id: 2009,
          unitId: 203,
          title: "Family",
          topic: "Talk about mother, father, and family",
          order: 1,
          challenges: [
            makeSelect(2009, 1, 'Which word means "family"?', [
              { text: "かぞく", pronunciation: "kazoku", correct: true },
              { text: "ともだち", pronunciation: "tomodachi", correct: false },
              { text: "がっこう", pronunciation: "gakkou", correct: false },
            ]),
            makeAssist(
              2009,
              2,
              "おかあさん",
              [
                { text: "mother", correct: true },
                { text: "father", correct: false },
                { text: "teacher", correct: false },
              ],
              { subtext: "okaasan", speakText: "おかあさん" }
            ),
            makeType(
              2009,
              3,
              'Type "father" in Japanese (Kana or Romaji)',
              ["おとうさん", "otousan"],
              "おとうさん (otousan)",
              { hint: "otousan" }
            ),
            makeSpeak(2009, 4, "これ は いくら です か", "How much is this?", ["これはいくらですか", "kore wa ikura desu ka"], { subtext: "kore wa ikura desu ka" }),
          ],
        },
        {
          id: 2010,
          unitId: 203,
          title: "Colors & Days",
          topic: "Red, blue, today, and tomorrow",
          order: 2,
          challenges: [
            makeSelect(2010, 1, 'Which word means "blue"?', [
              { text: "あお", pronunciation: "ao", correct: true },
              { text: "あか", pronunciation: "aka", correct: false },
              { text: "しろ", pronunciation: "shiro", correct: false },
            ]),
            makeAssist(
              2010,
              2,
              "あした",
              [
                { text: "tomorrow", correct: true },
                { text: "today", correct: false },
                { text: "yesterday", correct: false },
              ],
              { subtext: "ashita", speakText: "あした" }
            ),
            makeType(
              2010,
              3,
              'Type "today" in Japanese (Kana or Romaji)',
              ["きょう", "kyou"],
              "きょう (kyou)",
              { hint: "kyou" }
            ),
          ],
        },
        {
          id: 2011,
          unitId: 203,
          title: "At the Shop",
          topic: "Ask prices and pick items politely",
          order: 3,
          challenges: [
            makeSelect(2011, 1, 'Which word asks "how much?"', [
              { text: "いくら", pronunciation: "ikura", correct: true },
              { text: "どこ", pronunciation: "doko", correct: false },
              { text: "これ", pronunciation: "kore", correct: false },
            ]),
            makeWordBank(
              2011,
              2,
              'Build: "How much is this?"',
              ["これ", "は", "いくら", "です", "か"],
              [{ text: "みず", pronunciation: "mizu" }],
              { これ: "kore", は: "wa", いくら: "ikura", です: "desu", か: "ka" },
              { speakText: "これはいくらですか", displayAnswer: "これ は いくら です か" }
            ),
            makeAssist(
              2011,
              3,
              "おいしい です",
              [
                { text: "It is delicious", correct: true },
                { text: "It is far away", correct: false },
                { text: "It is expensive", correct: false },
              ],
              { subtext: "oishii desu", speakText: "おいしいです" }
            ),
          ],
        },
        {
          id: 2012,
          unitId: 203,
          title: "Unit 3 Checkpoint",
          topic: "Combine family, days, and shopping phrases",
          order: 4,
          challenges: [
            makeWordBank(
              2012,
              1,
              'Build: "This one, please"',
              ["これ", "を", "ください"],
              [{ text: "えき", pronunciation: "eki" }],
              { これ: "kore", を: "wo", ください: "kudasai" },
              { speakText: "これをください", displayAnswer: "これ を ください" }
            ),
            makeType(
              2012,
              2,
              'Type "delicious" in Japanese (Kana or Romaji)',
              ["おいしい", "oishii"],
              "おいしい (oishii)",
              { hint: "oishii" }
            ),
          ],
        },
      ],
    },
  ],
};

// ============================================================================
// 3. CHINESE (MANDARIN) COURSE (3 Units · 12 Lessons)
// ============================================================================
const chineseCourse: Course = {
  id: 3,
  code: "cn",
  title: "Chinese",
  nativeTitle: "中文",
  tagline: "Mandarin characters, Pinyin tones, travel, and family & shopping.",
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
      cefrLevel: "A1",
      cefrOutcome: "After completing Unit 1, you'll reach CEFR A1 (HSK 1 Foundations) — Mandarin greetings, tones, tea culture, and basic sentences.",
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
            makeSpeak(3001, 5, "你好，谢谢", "Hello, thank you", ["你好谢谢", "你好 谢谢", "ni hao xie xie", "nihao xiexie"], { subtext: "nǐ hǎo, xièxie" }),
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
      cefrLevel: "A1+",
      cefrOutcome: "After completing Unit 2, you'll reach CEFR A1+ (HSK 1 Core) — Chinese numbers, city travel, and everyday verbs.",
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
            makeSpeak(3005, 5, "我学习中文", "I study Chinese", ["我学习中文", "我 学习 中文", "wo xuexi zhongwen"], { subtext: "wǒ xuéxí Zhōngwén" }),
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
    {
      id: 303,
      courseId: 3,
      title: "Unit 3",
      description: "Family & Shopping: family words, days, and asking prices",
      accentColor: "bg-emerald-600",
      cefrLevel: "A2",
      cefrOutcome: "After completing Unit 3, you'll reach CEFR A2 (HSK 2 Prep) — talking about family, dates, and asking prices while shopping.",
      order: 3,
      grammarTip:
        "Use '多少钱' (duōshao qián) to ask 'How much money?' and '买' (mǎi) for 'to buy'. Time words like 今天 (today) and 明天 (tomorrow) come right before the verb!",
      vocab: [
        { term: "妈妈", pronunciation: "māma", meaning: "mom" },
        { term: "爸爸", pronunciation: "bàba", meaning: "dad" },
        { term: "今天 / 明天", pronunciation: "jīntiān / míngtiān", meaning: "today / tomorrow" },
        { term: "多少钱", pronunciation: "duōshao qián", meaning: "how much?" },
        { term: "买", pronunciation: "mǎi", meaning: "to buy" },
        { term: "这个", pronunciation: "zhège", meaning: "this one" },
        { term: "很好吃", pronunciation: "hěn hǎochī", meaning: "very delicious" },
        { term: "家", pronunciation: "jiā", meaning: "home / family" },
      ],
      lessons: [
        {
          id: 3009,
          unitId: 303,
          title: "Family Members",
          topic: "Mom, dad, and home",
          order: 1,
          challenges: [
            makeSelect(3009, 1, 'Which word means "mom"?', [
              { text: "妈妈", pronunciation: "māma", correct: true },
              { text: "爸爸", pronunciation: "bàba", correct: false },
              { text: "朋友", pronunciation: "péngyou", correct: false },
            ]),
            makeAssist(
              3009,
              2,
              "爸爸",
              [
                { text: "dad", correct: true },
                { text: "mom", correct: false },
                { text: "student", correct: false },
              ],
              { subtext: "bàba", speakText: "爸爸" }
            ),
            makeType(
              3009,
              3,
              'Type "home / family" in Chinese (汉字 or Pinyin)',
              ["家", "jia", "jiā"],
              "家 (jiā)",
              { hint: "jia" }
            ),
            makeSpeak(3009, 4, "这个多少钱", "How much is this?", ["这个多少钱", "这个 多少 钱", "zhege duoshao qian"], { subtext: "zhège duōshao qián" }),
          ],
        },
        {
          id: 3010,
          unitId: 303,
          title: "Time & Days",
          topic: "Talk about today and tomorrow",
          order: 2,
          challenges: [
            makeSelect(3010, 1, 'Which word means "today"?', [
              { text: "今天", pronunciation: "jīntiān", correct: true },
              { text: "明天", pronunciation: "míngtiān", correct: false },
              { text: "机场", pronunciation: "jīchǎng", correct: false },
            ]),
            makeAssist(
              3010,
              2,
              "明天",
              [
                { text: "tomorrow", correct: true },
                { text: "today", correct: false },
                { text: "water", correct: false },
              ],
              { subtext: "míngtiān", speakText: "明天" }
            ),
            makeWordBank(
              3010,
              3,
              'Build: "I study today"',
              ["我", "今天", "学习"],
              [{ text: "明天", pronunciation: "míngtiān" }],
              { 我: "wǒ", 今天: "jīntiān", 学习: "xuéxí" },
              { speakText: "我今天学习", displayAnswer: "我 今天 学习" }
            ),
          ],
        },
        {
          id: 3011,
          unitId: 303,
          title: "Shopping Basics",
          topic: "Ask prices and buy items",
          order: 3,
          challenges: [
            makeSelect(3011, 1, 'How do you ask "How much is it?"', [
              { text: "多少钱", pronunciation: "duōshao qián", correct: true },
              { text: "你好吗", pronunciation: "nǐ hǎo ma", correct: false },
              { text: "对不起", pronunciation: "duìbuqǐ", correct: false },
            ]),
            makeWordBank(
              3011,
              2,
              'Build: "How much is this?"',
              ["这个", "多少", "钱"],
              [{ text: "茶", pronunciation: "chá" }],
              { 这个: "zhège", 多少: "duōshao", 钱: "qián" },
              { speakText: "这个多少钱", displayAnswer: "这个 多少 钱" }
            ),
            makeAssist(
              3011,
              3,
              "很 好吃",
              [
                { text: "very delicious", correct: true },
                { text: "very big", correct: false },
                { text: "too far", correct: false },
              ],
              { subtext: "hěn hǎochī", speakText: "很好吃" }
            ),
          ],
        },
        {
          id: 3012,
          unitId: 303,
          title: "Unit 3 Checkpoint",
          topic: "Use family, time, and shopping phrases",
          order: 4,
          challenges: [
            makeWordBank(
              3012,
              1,
              'Build: "I buy apples tomorrow"',
              ["我", "明天", "买", "苹果"],
              [{ text: "水", pronunciation: "shuǐ" }],
              { 我: "wǒ", 明天: "míngtiān", 买: "mǎi", 苹果: "píngguǒ" },
              { speakText: "我明天买苹果", displayAnswer: "我 明天 买 苹果" }
            ),
            makeType(
              3012,
              2,
              'Type "to buy" in Chinese (汉字 or Pinyin)',
              ["买", "mai", "mǎi"],
              "买 (mǎi)",
              { hint: "mai" }
            ),
          ],
        },
      ],
    },
  ],
};

// ============================================================================
// 4. RUSSIAN COURSE (3 Units · 12 Lessons)
// ============================================================================
const russianCourse: Course = {
  id: 4,
  code: "ru",
  title: "Russian",
  nativeTitle: "Русский",
  tagline: "Master Cyrillic script, friendly greetings, travel, and everyday café chat.",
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
      cefrLevel: "A1",
      cefrOutcome: "After completing Unit 1, you'll reach CEFR A1 (TRKI-A1 Foundations) — reading Cyrillic greetings, café staples, and first sentences.",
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
            makeSpeak(4001, 5, "Привет, спасибо", "Hi, thank you", ["привет спасибо", "privet spasibo"], { subtext: "privet, spasibo" }),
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
      cefrLevel: "A1+",
      cefrOutcome: "After completing Unit 2, you'll reach CEFR A1+ (TRKI-A1 Core) — counting, using Russian trains/stations, and conjugating verbs.",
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
            makeSpeak(4005, 5, "Я говорю по-русски", "I speak Russian", ["я говорю по русски", "я говорю по-русски", "ya govoryu po russki"], { subtext: "ya govoryu po-russki" }),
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
    {
      id: 403,
      courseId: 4,
      title: "Unit 3",
      description: "Family & Café Chat: family, weather, and ordering politely",
      accentColor: "bg-indigo-500",
      cefrLevel: "A2",
      cefrOutcome: "After completing Unit 3, you'll reach CEFR A2 (TRKI-A2 Prep) — discussing family, weather, and ordering politely at a café.",
      order: 3,
      grammarTip:
        "To ask 'How much does this cost?' say 'Сколько это стоит?' (Skolko eto stoit?). For polite requests in cafés, 'Можно кофе, пожалуйста?' (May I have coffee, please?) works everywhere!",
      vocab: [
        { term: "семья", pronunciation: "semya", meaning: "family" },
        { term: "мама / папа", pronunciation: "mama / papa", meaning: "mom / dad" },
        { term: "сегодня / завтра", pronunciation: "segodnya / zavtra", meaning: "today / tomorrow" },
        { term: "холодно / тепло", pronunciation: "kholodno / teplo", meaning: "cold / warm" },
        { term: "Сколько стоит?", pronunciation: "skolko stoit?", meaning: "How much does it cost?" },
        { term: "вкусно", pronunciation: "vkusno", meaning: "delicious" },
        { term: "дом", pronunciation: "dom", meaning: "home / house" },
        { term: "хорошо", pronunciation: "khorosho", meaning: "good / okay" },
      ],
      lessons: [
        {
          id: 4009,
          unitId: 403,
          title: "Family & Home",
          topic: "Mom, dad, family, and house",
          order: 1,
          challenges: [
            makeSelect(4009, 1, 'Which word means "family"?', [
              { text: "семья", pronunciation: "semya", correct: true },
              { text: "город", pronunciation: "gorod", correct: false },
              { text: "вокзал", pronunciation: "vokzal", correct: false },
            ]),
            makeAssist(
              4009,
              2,
              "дом",
              [
                { text: "house / home", correct: true },
                { text: "train", correct: false },
                { text: "coffee", correct: false },
              ],
              { subtext: "dom", speakText: "дом" }
            ),
            makeType(
              4009,
              3,
              'Type "house / home" in Russian (Cyrillic or Latin)',
              ["дом", "dom"],
              "дом (dom)",
              { hint: "dom" }
            ),
            makeSpeak(4009, 4, "Сколько это стоит?", "How much does this cost?", ["сколько это стоит", "skolko eto stoit"], { subtext: "skolko eto stoit?" }),
          ],
        },
        {
          id: 4010,
          unitId: 403,
          title: "Days & Weather",
          topic: "Today, tomorrow, cold, and warm",
          order: 2,
          challenges: [
            makeSelect(4010, 1, 'Which word means "cold"?', [
              { text: "холодно", pronunciation: "kholodno", correct: true },
              { text: "тепло", pronunciation: "teplo", correct: false },
              { text: "вкусно", pronunciation: "vkusno", correct: false },
            ]),
            makeAssist(
              4010,
              2,
              "Сегодня тепло",
              [
                { text: "Today is warm", correct: true },
                { text: "Tomorrow is cold", correct: false },
                { text: "It is very good", correct: false },
              ],
              { subtext: "segodnya teplo", speakText: "Сегодня тепло" }
            ),
            makeType(
              4010,
              3,
              'Type "tomorrow" in Russian (Cyrillic or Latin)',
              ["завтра", "zavtra"],
              "завтра (zavtra)",
              { hint: "zavtra" }
            ),
          ],
        },
        {
          id: 4011,
          unitId: 403,
          title: "Ordering & Shopping",
          topic: "Ask prices and compliment the food",
          order: 3,
          challenges: [
            makeSelect(4011, 1, 'How do you say "delicious"?', [
              { text: "вкусно", pronunciation: "vkusno", correct: true },
              { text: "холодно", pronunciation: "kholodno", correct: false },
              { text: "пока", pronunciation: "poka", correct: false },
            ]),
            makeWordBank(
              4011,
              2,
              'Build: "How much does this cost?"',
              ["Сколько", "это", "стоит?"],
              [{ text: "чай", pronunciation: "chay" }],
              { Сколько: "skolko", это: "eto", "стоит?": "stoit?" },
              { speakText: "Сколько это стоит?", displayAnswer: "Сколько это стоит?" }
            ),
            makeAssist(
              4011,
              3,
              "Очень вкусно!",
              [
                { text: "Very delicious!", correct: true },
                { text: "Very cold!", correct: false },
                { text: "See you tomorrow!", correct: false },
              ],
              { subtext: "ochen vkusno!", speakText: "Очень вкусно!" }
            ),
          ],
        },
        {
          id: 4012,
          unitId: 403,
          title: "Unit 3 Checkpoint",
          topic: "Put your Russian café and family phrases together",
          order: 4,
          challenges: [
            makeWordBank(
              4012,
              1,
              'Build: "Coffee, please"',
              ["Кофе", "пожалуйста"],
              [{ text: "вокзал", pronunciation: "vokzal" }],
              { Кофе: "kofe", пожалуйста: "pozhaluysta" },
              { speakText: "Кофе, пожалуйста", displayAnswer: "Кофе, пожалуйста" }
            ),
            makeType(
              4012,
              2,
              'Type "good / okay" in Russian (Cyrillic or Latin)',
              ["хорошо", "khorosho", "horosho"],
              "хорошо (khorosho)",
              { hint: "khorosho" }
            ),
          ],
        },
      ],
    },
  ],
};

export const CURRICULUM: Course[] = [
  venezuelanSpanishCourse,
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

export function findUnitById(unitId: number): {
  course: Course;
  unit: Unit;
} | undefined {
  for (const course of CURRICULUM) {
    for (const unit of course.units) {
      if (unit.id === unitId) {
        return { course, unit };
      }
    }
  }
  return undefined;
}

/**
 * Builds a hard test-out challenge set for a unit by starting from the unit's
 * final checkpoint lesson and adding challenging TYPE / WORD_BANK / ASSIST
 * questions from earlier lessons in the module (up to 6 questions total).
 */
export function buildHardTestOutChallenges(unit: Unit): Challenge[] {
  if (unit.lessons.length === 0) return [];

  const finalLesson = unit.lessons[unit.lessons.length - 1];
  const picked: Challenge[] = [...finalLesson.challenges];
  const pickedIds = new Set(picked.map((ch) => ch.id));

  const earlierChallenges = unit.lessons
    .slice(0, -1)
    .flatMap((lesson) => lesson.challenges);

  // Prioritize harder challenge types first: TYPE -> WORD_BANK -> ASSIST -> SELECT
  const priorityOrder: Record<ChallengeType, number> = {
    TYPE: 0,
    SPEAK: 1,
    WORD_BANK: 2,
    ASSIST: 3,
    SELECT: 4,
  };

  const sortedEarlier = [...earlierChallenges].sort(
    (a, b) => priorityOrder[a.type] - priorityOrder[b.type]
  );

  const targetCount = Math.min(6, Math.max(finalLesson.challenges.length, 5));
  for (const ch of sortedEarlier) {
    if (picked.length >= targetCount) break;
    if (!pickedIds.has(ch.id)) {
      picked.push(ch);
      pickedIds.add(ch.id);
    }
  }

  return picked;
}

export function getCourseCefrSummary(
  course: Course,
  completedChallengeIds: number[]
): { currentLevel: string; maxLevel: string } {
  const completedSet = new Set(completedChallengeIds);
  let currentLevel = "Pre-A1";
  for (const unit of course.units) {
    const allDone =
      unit.lessons.length > 0 &&
      unit.lessons.every(
        (l) =>
          l.challenges.length > 0 &&
          l.challenges.every((ch) => completedSet.has(ch.id))
      );
    if (allDone) {
      currentLevel = unit.cefrLevel;
    }
  }
  const maxLevel =
    course.units[course.units.length - 1]?.cefrLevel ?? "A1";
  return { currentLevel, maxLevel };
}

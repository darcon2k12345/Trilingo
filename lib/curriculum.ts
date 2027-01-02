import { UNIT1_LESSON_EXPANSIONS } from "./unit1-expansions";

export type ChallengeType = "SELECT" | "ASSIST" | "WORD_BANK" | "TYPE" | "SPEAK" | "MATCH_PAIRS" | "VOICE_REPLY";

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
  // For TYPE, SPEAK, VOICE_REPLY challenges
  acceptedAnswers?: string[];
  displayAnswer?: string;
  hint?: string;
  // For MATCH_PAIRS challenges
  matchPairs?: { id: string; target: string; pronunciation?: string; english: string }[];
  // For VOICE_REPLY challenges
  replyPromptEnglish?: string;
  sampleReply?: string;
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


function makeMatchPairs(
  lessonId: number,
  order: number,
  question: string,
  pairs: { target: string; pronunciation?: string; english: string }[]
): Challenge {
  const challengeId = nextChallengeId++;
  return {
    id: challengeId,
    lessonId,
    type: "MATCH_PAIRS",
    question,
    order,
    matchPairs: pairs.map((p, idx) => ({
      id: `${challengeId}-p${idx}`,
      ...p,
    })),
    challengeOptions: [],
  };
}

function makeVoiceReply(
  lessonId: number,
  order: number,
  speakerQuestion: string,
  replyPromptEnglish: string,
  acceptedAnswers: string[],
  sampleReply: string,
  meta?: { subtext?: string; hint?: string }
): Challenge {
  const challengeId = nextChallengeId++;
  return {
    id: challengeId,
    lessonId,
    type: "VOICE_REPLY",
    question: speakerQuestion,
    questionSubtext: meta?.subtext ?? null,
    speakText: speakerQuestion,
    order,
    replyPromptEnglish,
    acceptedAnswers,
    sampleReply,
    displayAnswer: sampleReply,
    hint: meta?.hint,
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
        { term: "el hombre", meaning: "the man" },
        { term: "la mujer", meaning: "the woman" },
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
            makeMatchPairs(1001, 7, "Match each Venezuelan phrase to its English meaning", [
              { target: "¡Épale!", english: "Hey there!" },
              { target: "¿Qué más?", english: "What's up?" },
              { target: "¡Chévere!", english: "Cool / Awesome!" },
              { target: "A la orden", english: "You're welcome" },
            ]),
            makeVoiceReply(
              1001,
              8,
              "¡Épale, pana! ¿Qué más? ¿Todo bien?",
              "Hey buddy! What's up? All good? — Reply in Venezuelan Spanish (say 'Todo chévere' or 'Todo bien, gracias')!",
              ["todo chevere", "todo chévere", "chevere", "chévere", "todo bien", "todo bien gracias", "muy bien", "bien gracias"],
              "¡Todo chévere, gracias!",
              { hint: "Try saying: Todo chévere" }
            ),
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
              { text: "el pana", correct: true, imageSrc: "/robot.svg" },
              { text: "el hombre", correct: false, imageSrc: "/man.svg" },
              { text: "la mujer", correct: false, imageSrc: "/woman.svg" },
            ]),
            makeSelect(1002, 2, 'In Venezuela, which word means "the young woman / girl"?', [
              { text: "el chamo", correct: false, imageSrc: "/boy.svg" },
              { text: "la chama", correct: true, imageSrc: "/girl.svg" },
              { text: "el hombre", correct: false, imageSrc: "/man.svg" },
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
              { text: "la mujer", correct: true, imageSrc: "/woman.svg" },
              { text: "el niño", correct: false, imageSrc: "/boy.svg" },
              { text: "el zombie", correct: false, imageSrc: "/zombie.svg" },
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
        {
          id: 1021,
          unitId: 101,
          title: "Introductions & Origins",
          topic: "Say where you're from and reply by voice",
          order: 5,
          challenges: [
            makeSelect(1021, 1, 'How do you ask "Where are you from?" warmly?', [
              { text: "¿De dónde eres?", correct: true },
              { text: "¿Dónde está la cola?", correct: false },
              { text: "¿Cuánto cuesta?", correct: false },
            ]),
            makeMatchPairs(1021, 2, "Match the introduction sentences", [
              { target: "Mucho gusto, pana", english: "Nice to meet you, buddy" },
              { target: "Soy de Caracas", english: "I am from Caracas" },
              { target: "Me llamo Sofía", english: "My name is Sofía" },
              { target: "Nos vemos pronto", english: "See you soon" },
            ]),
            makeWordBank(1021, 3, 'Build: "Nice to meet you, I am from Venezuela"', ["Mucho", "gusto,", "soy", "de", "Venezuela"], [{ text: "chao" }, { text: "metro" }], undefined, { speakText: "Mucho gusto, soy de Venezuela" }),
            makeVoiceReply(1021, 4, "¡Épale! Mucho gusto. ¿Cómo te llamas tú?", "Hey! Nice to meet you. What is your name? — Reply with 'Me llamo ...' or 'Mucho gusto'!", ["me llamo", "mucho gusto", "soy", "hola mucho gusto"], "Mucho gusto, me llamo Alex.", { hint: "Start with: Me llamo..." }),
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
        {
          id: 1022,
          unitId: 102,
          title: "Market Fruits & Flavors",
          topic: "Cambur, lechosa, patilla, and parchita",
          order: 5,
          challenges: [
            makeSelect(1022, 1, 'What do Venezuelans call a banana?', [
              { text: "el cambur", correct: true },
              { text: "la lechosa", correct: false },
              { text: "la patilla", correct: false },
            ]),
            makeMatchPairs(1022, 2, "Match the Venezuelan fruit names", [
              { target: "el cambur", english: "banana" },
              { target: "la lechosa", english: "papaya" },
              { target: "la patilla", english: "watermelon" },
              { target: "la parchita", english: "passion fruit" },
            ]),
            makeSpeak(1022, 3, "Dame un jugo de parchita, por favor", "Give me a passion fruit juice, please", ["dame un jugo de parchita por favor", "un jugo de parchita", "jugo de parchita"]),
            makeVoiceReply(1022, 4, "¡A la orden! ¿De qué quieres tu jugo natural hoy?", "At your service! What flavor natural juice do you want today? — Reply with parchita, patilla, lechosa, or cambur!", ["parchita", "jugo de parchita", "patilla", "lechosa", "cambur", "de parchita", "quiero de parchita"], "De parchita, por favor.", { hint: "Say: De parchita, por favor" }),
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
        {
          id: 1023,
          unitId: 103,
          title: "Asking Directions",
          topic: "Find corners, plazas, and bus stops",
          order: 5,
          challenges: [
            makeMatchPairs(1023, 1, "Match the street direction phrases", [
              { target: "sigue derecho", english: "go straight ahead" },
              { target: "cruza a la derecha", english: "turn right" },
              { target: "a la izquierda", english: "to the left" },
              { target: "en la esquina", english: "on the corner" },
            ]),
            makeAssist(1023, 2, "La parada está en la esquina", [
              { text: "The bus stop is on the corner", correct: true },
              { text: "The fridge is in the kitchen", correct: false },
              { text: "The party starts tomorrow", correct: false },
            ], { speakText: "La parada está en la esquina" }),
            makeVoiceReply(1023, 3, "Disculpa, pana, ¿cómo llego al metro?", "Excuse me buddy, how do I get to the subway? — Reply with 'Sigue derecho' or 'En la esquina'!", ["sigue derecho", "derecho", "a la derecha", "a la izquierda", "en la esquina", "cruza a la derecha"], "Sigue derecho y cruza a la derecha.", { hint: "Try: Sigue derecho" }),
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
        {
          id: 1024,
          unitId: 104,
          title: "Plans, Moods & Reactions",
          topic: "Express energy, fatigue, and weekend plans",
          order: 5,
          challenges: [
            makeMatchPairs(1024, 1, "Match the Venezuelan everyday sentences", [
              { target: "Tengo mucha flojera hoy", english: "I feel super lazy today" },
              { target: "Estoy pelando esta semana", english: "I'm broke this week" },
              { target: "Vamos a rumbear el sábado", english: "Let's go out Saturday" },
              { target: "¡Qué molleja de calor!", english: "Whoa, what crazy heat!" },
            ]),
            makeSpeak(1024, 2, "De pana, hoy estoy súper contento", "Seriously, today I am super happy", ["de pana hoy estoy super contento", "hoy estoy super contento", "estoy contento"]),
            makeVoiceReply(1024, 3, "¿Qué hacemos este fin de semana, pana?", "What should we do this weekend, buddy? — Reply with 'Vamos a la playa' or 'Vamos a comer arepas'!", ["vamos a la playa", "la playa", "vamos a comer", "arepas", "vamos a rumbear", "rumba", "comer arepas"], "¡Vamos a la playa y a comer arepas!", { hint: "Say: Vamos a la playa" }),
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
        {
          id: 1025,
          unitId: 105,
          title: "Travel Bookings & Stories",
          topic: "Plan trips across Venezuela's regions",
          order: 5,
          challenges: [
            makeMatchPairs(1025, 1, "Match the Venezuelan travel sentences", [
              { target: "Quiero conocer Los Roques", english: "I want to visit Los Roques" },
              { target: "Subimos al teleférico de Mérida", english: "We went up the Mérida cable car" },
              { target: "El Salto Ángel es impresionante", english: "Angel Falls is breathtaking" },
              { target: "¿Cómo estáis vos en Maracaibo?", english: "How are you in Maracaibo?" },
            ]),
            makeVoiceReply(1025, 2, "¿Qué parte de Venezuela te gustaría visitar primero?", "Which part of Venezuela would you like to visit first? — Reply with Los Roques, Mérida, Margarita, or Caracas!", ["los roques", "merida", "mérida", "margarita", "caracas", "canaima", "salto angel", "la playa"], "Quiero conocer Los Roques y Mérida.", { hint: "Say: Quiero conocer Los Roques" }),
          ],
        },
      ],
    },
    {
      id: 106,
      courseId: 1,
      title: "Unit 6",
      description: "Cultura, Música y Conversación: joropo, opinions, work, and B1 fluency",
      accentColor: "bg-indigo-500",
      cefrLevel: "B1",
      cefrOutcome: "After completing Unit 6, you'll reach CEFR B1 — discussing Venezuelan music, work, stories, and sharing opinions naturally in conversation.",
      order: 6,
      grammarTip:
        "At B1 level, connect ideas smoothly with 'porque' (because), 'aunque' (although), and 'creo que...' (I think that...). In Venezuelan culture, music like 'joropo', 'gaita zuliana', and instruments like 'el cuatro' and 'las maracas' spark great conversations!",
      vocab: [
        { term: "el cuatro", meaning: "traditional Venezuelan four-string guitar" },
        { term: "el joropo", meaning: "national folk music and dance" },
        { term: "la gaita zuliana", meaning: "festive Zulia music played at year-end" },
        { term: "el béisbol", meaning: "baseball (Venezuela's favorite sport)" },
        { term: "creo que...", meaning: "I think that..." },
        { term: "me parece brutal", meaning: "it seems awesome to me" },
        { term: "el trabajo / la oficina", meaning: "work / the office" },
        { term: "el cuento", meaning: "story / tale" },
      ],
      lessons: [
        {
          id: 1026,
          unitId: 106,
          title: "Music & Traditions",
          topic: "El cuatro, joropo, gaita, and béisbol",
          order: 1,
          challenges: [
            makeSelect(1026, 1, "What is Venezuela's traditional national folk music and dance?", [
              { text: "el joropo", correct: true },
              { text: "el guayoyo", correct: false },
              { text: "la nevera", correct: false },
            ]),
            makeMatchPairs(1026, 2, "Match Venezuelan cultural terms", [
              { target: "el cuatro", english: "four-string guitar" },
              { target: "el joropo", english: "traditional folk dance" },
              { target: "la gaita zuliana", english: "festive Zulia music" },
              { target: "el béisbol", english: "baseball" },
            ]),
            makeSpeak(1026, 3, "Me encanta escuchar gaita y joropo", "I love listening to gaita and joropo", ["me encanta escuchar gaita y joropo", "escuchar gaita y joropo"]),
          ],
        },
        {
          id: 1027,
          unitId: 106,
          title: "Work, Study & Goals",
          topic: "Talk about projects, studies, and ambitions",
          order: 2,
          challenges: [
            makeAssist(1027, 1, "Estoy echándole pichón al proyecto", [
              { text: "I'm working super hard on the project", correct: true },
              { text: "I'm canceling the trip today", correct: false },
              { text: "I forgot my keys on the bus", correct: false },
            ], { speakText: "Estoy echándole pichón al proyecto" }),
            makeWordBank(1027, 2, 'Build: "I study Spanish because I want to travel"', ["Estudio", "español", "porque", "quiero", "viajar"], [{ text: "cola" }, { text: "nevera" }], undefined, { speakText: "Estudio español porque quiero viajar" }),
            makeVoiceReply(1027, 3, "¿Por qué estás aprendiendo español venezolano?", "Why are you learning Venezuelan Spanish? — Reply by voice or typing!", ["porque quiero viajar", "quiero viajar", "me encanta venezuela", "tengo amigos", "tengo panas", "para hablar", "porque me gusta"], "Porque quiero viajar y hablar con mis panas.", { hint: "Try: Porque quiero viajar" }),
          ],
        },
        {
          id: 1028,
          unitId: 106,
          title: "Opinions & Debate",
          topic: "Share what you think naturally",
          order: 3,
          challenges: [
            makeMatchPairs(1028, 1, "Match opinion starters in Venezuelan Spanish", [
              { target: "De pana creo que...", english: "Honestly I think that..." },
              { target: "Me parece brutal", english: "It seems awesome to me" },
              { target: "Tienes toda la razón", english: "You are completely right" },
              { target: "Aunque hace calor...", english: "Although it is hot..." },
            ]),
            makeType(1028, 2, 'Translate to English: "Tienes toda la razón"', ["you are completely right", "you are totally right", "you are right", "youre right"], "You are completely right", { speakText: "Tienes toda la razón" }),
          ],
        },
        {
          id: 1029,
          unitId: 106,
          title: "Real-World Voice Dialogues",
          topic: "Hold a flowing Venezuelan conversation",
          order: 4,
          challenges: [
            makeVoiceReply(1029, 1, "¡Épale! ¿Prefieres la arepa reina pepiada o la cachapa con queso?", "Hey! Do you prefer the reina pepiada arepa or cachapa with cheese? — Reply in Spanish!", ["arepa", "reina pepiada", "prefiero la arepa", "cachapa", "prefiero la cachapa", "las dos", "ambas"], "Prefiero la arepa reina pepiada, ¡es brutal!", { hint: "Say: Prefiero la arepa reina pepiada" }),
            makeSpeak(1029, 2, "De pana que hablar con panas es lo mejor", "Honestly chatting with friends is the best", ["de pana que hablar con panas es lo mejor", "hablar con panas es lo mejor"]),
          ],
        },
        {
          id: 1030,
          unitId: 106,
          title: "Unit 6 B1 Capstone",
          topic: "Prove your B1 Venezuelan Spanish mastery",
          order: 5,
          challenges: [
            makeMatchPairs(1030, 1, "Final B1 sentence match", [
              { target: "Canta el cuatro al amanecer", english: "The cuatro plays at dawn" },
              { target: "Le echamos pichón cada día", english: "We give it our all every day" },
              { target: "Nos vemos en la playa pronto", english: "See you at the beach soon" },
              { target: "Me parece una idea genial", english: "It seems like a great idea to me" },
            ]),
            makeWordBank(1030, 2, 'Build: "I think Venezuela has amazing food"', ["Creo", "que", "Venezuela", "tiene", "comida", "brutal"], [{ text: "nevera" }, { text: "cola" }], undefined, { speakText: "Creo que Venezuela tiene comida brutal" }),
            makeVoiceReply(1030, 3, "¡Felicidades! ¿Cómo te sientes hablando español venezolano ahora?", "Congratulations! How do you feel speaking Venezuelan Spanish now? — Reply by voice!", ["muy bien", "contento", "feliz", "chevere", "chévere", "brutal", "super bien", "me siento bien"], "¡Me siento súper chévere y contento!", { hint: "Say: Me siento súper chévere" }),
          ],
        },
      ],
    },
    {
      id: 107,
      courseId: 1,
      title: "Unit 7",
      description: "Venezuelan Storytelling, Markets & B1+ Fluency",
      accentColor: "bg-teal-600",
      cefrLevel: "B1+",
      cefrOutcome: "Tell lively stories in past tenses, chat at Venezuelan stadiums & markets, discuss Chuao cacao & coffee, and debate ideas at B1+.",
      order: 7,
      grammarTip: "Combine the preterite (compré, voló) for sudden actions with the imperfect (estaba, olía) for background scenery to tell vivid Venezuelan stories!",
      vocab: [
        { term: "¡Qué nota!", meaning: "How awesome! / What a vibe! (VE)" },
        { term: "de ñapa", meaning: "as a free little extra bonus (VE)" },
        { term: "la parchita", meaning: "passion fruit (VE)" },
        { term: "el cambur", meaning: "banana (VE)" },
        { term: "recién colado", meaning: "freshly brewed (coffee)" },
        { term: "el terreno", meaning: "the playing field (baseball)" },
      ],
      lessons: [
        {
          id: 1031,
          unitId: 107,
          title: "Stadium & Baseball Slang",
          topic: "Cheer like a local Caracas fan",
          order: 1,
          challenges: [
            makeSelect(1031, 1, 'In Venezuela, what does "¡Qué nota!" mean?', [
              { text: "How awesome! / What a great vibe!", correct: true },
              { text: "Please bring the check", correct: false },
              { text: "It is raining heavily", correct: false },
            ]),
            makeMatchPairs(1031, 2, "Match Venezuelan ballpark phrases", [
              { target: "las entradas", english: "the tickets" },
              { target: "cerca del terreno", english: "close to the field" },
              { target: "las gradas", english: "the stadium stands" },
              { target: "¡Qué nota!", english: "How awesome!" },
            ]),
            makeSpeak(1031, 3, "En Venezuela el béisbol se vive con el corazón", "In Venezuela baseball is lived with all your heart", ["en venezuela el beisbol se vive con el corazon", "el beisbol se vive con el corazon"]),
          ],
        },
        {
          id: 1032,
          unitId: 107,
          title: "Chacao Market Fruits",
          topic: "Parchita, cambur, mango, and de ñapa",
          order: 2,
          challenges: [
            makeSelect(1032, 1, 'What is a "cambur" in Venezuelan Spanish?', [
              { text: "A banana", correct: true },
              { text: "A pineapple", correct: false },
              { text: "A watermelon", correct: false },
            ]),
            makeAssist(1032, 2, "Le regalo un cambur de ñapa", [
              { text: "I'm giving you a banana as a free little extra", correct: true },
              { text: "The market closes at noon", correct: false },
              { text: "How much is a kilo of cheese?", correct: false },
            ], { speakText: "Le regalo un cambur de ñapa" }),
            makeType(1032, 3, 'Type the Venezuelan word for "passion fruit"', ["parchita", "la parchita"], "la parchita"),
          ],
        },
        {
          id: 1033,
          unitId: 107,
          title: "Chuao Cacao & Andean Coffee",
          topic: "Discuss Venezuela's world-famous flavors",
          order: 3,
          challenges: [
            makeWordBank(1033, 1, 'Build: "A cup of freshly brewed coffee"', ["Una", "taza", "de", "café", "recién", "colado"], [{ text: "estadio" }, { text: "nevera" }], undefined, { speakText: "Una taza de café recién colado" }),
            makeType(1033, 2, 'Translate to English: "El cacao de Chuao es famoso"', ["chuao cacao is famous", "the cacao of chuao is famous", "cacao from chuao is famous"], "Chuao cacao is famous", { speakText: "El cacao de Chuao es famoso" }),
          ],
        },
        {
          id: 1034,
          unitId: 107,
          title: "Storytelling in the Past",
          topic: "Weave background & action together smoothly",
          order: 4,
          challenges: [
            makeMatchPairs(1034, 1, "Match past-tense storytelling lines", [
              { target: "El estadio estaba lleno", english: "The stadium was full" },
              { target: "Conseguí dos puestos", english: "I got two seats" },
              { target: "La pelota voló lejos", english: "The ball flew far" },
              { target: "Todo olía divino", english: "Everything smelled heavenly" },
            ]),
            makeSpeak(1034, 2, "Ayer fuimos al mercado y compramos mangos dulces", "Yesterday we went to the market and bought sweet mangoes", ["ayer fuimos al mercado y compramos mangos dulces", "fuimos al mercado y compramos mangos"]),
          ],
        },
        {
          id: 1035,
          unitId: 107,
          title: "Unit 7 B1+ Capstone",
          topic: "Full-speed Venezuelan Spanish mastery",
          order: 5,
          challenges: [
            makeVoiceReply(1035, 1, "¡Épale! ¿Qué fruta venezolana te provoca probar hoy — mango, parchita o cambur?", "Hey! Which Venezuelan fruit are you craving to try today — mango, passion fruit, or banana? — Reply in Spanish!", ["mango", "parchita", "cambur", "me provoca mango", "me provoca parchita", "quiero jugo de parchita", "todos", "todo"], "¡Me provoca un jugo de parchita bien frío!", { hint: "Say: Me provoca parchita" }),
            makeMatchPairs(1035, 2, "Final B1+ Venezuelan mastery match", [
              { target: "Un cambur de ñapa", english: "A banana as an extra bonus" },
              { target: "Café recién colado", english: "Freshly brewed coffee" },
              { target: "¡Qué nota de juego!", english: "What an awesome game!" },
              { target: "Sabor criollo", english: "Authentic Venezuelan flavor" },
            ]),
          ],
        },
      ],
    },
    {
      id: 108,
      courseId: 1,
      title: "Unit 8",
      description: "News, Tech, Idioms & Persuasion (B2)",
      accentColor: "bg-rose-500",
      cefrLevel: "B2",
      cefrOutcome: "Debate complex topics, follow Venezuelan news, work remotely, and use colorful local idioms naturally",
      order: 8,
      grammarTip: "At B2 level, pair the subjunctive with connectors like 'aunque' (even though), 'ojalá' (hopefully), and 'para que' (so that) to sound persuasive and natural in Venezuelan Spanish.",
      vocab: [
        { term: "El titular", meaning: "Headline (news)" },
        { term: "Trabajar a distancia", meaning: "To work remotely" },
        { term: "Echarle pichón", meaning: "To put in hard work / hustle (VE idiom)" },
        { term: "Dar en el clavo", meaning: "To hit the nail on the head" },
        { term: "Aunque sea difícil", meaning: "Even though it may be difficult" },
        { term: "La conexión se cayó", meaning: "The internet connection dropped" },
        { term: "En mi opinión", meaning: "In my opinion" },
        { term: "Sin rodeos", meaning: "Straight to the point / without beating around the bush" },
        { term: "Ojalá salga bien", meaning: "Hopefully it turns out well" },
        { term: "Ponerse las pilas", meaning: "To get focused / sharpen up (VE idiom)" },
      ],
      lessons: [
        {
          id: 1036,
          unitId: 108,
          title: "News & Current Events",
          topic: "Discuss headlines, economy, and community updates",
          order: 1,
          challenges: [
            makeSelect(1036, 1, 'What does "El titular" mean in a newspaper?', [
              { text: "The headline", correct: true },
              { text: "The weather map", correct: false },
              { text: "The book cover", correct: false },
            ]),
            makeAssist(1036, 2, '"¿Viste la noticia de hoy en la mañana?"', [
              { text: "Did you see today's news this morning?", correct: true },
              { text: "Did you buy the tickets for tonight?", correct: false },
              { text: "Are you cooking arepas this morning?", correct: false },
            ], { speakText: "¿Viste la noticia de hoy en la mañana?" }),
            makeWordBank(1036, 3, 'Build: "The report explains the whole situation"', ["El", "informe", "explica", "toda", "la", "situación"], [{ text: "playa" }, { text: "sopa" }], undefined, { speakText: "El informe explica toda la situación" }),
            makeType(1036, 4, 'Type "headline" in Spanish', ["titular", "el titular"], "el titular"),
            makeSpeak(1036, 5, "Leí un artículo muy interesante sobre energía limpia", "I read a very interesting article about clean energy", ["lei un articulo muy interesante sobre energia limpia", "leí un artículo muy interesante sobre energía limpia"]),
          ],
        },
        {
          id: 1037,
          unitId: 108,
          title: "Tech & Remote Work",
          topic: "Video calls, deadlines, and troubleshooting Wi-Fi",
          order: 2,
          challenges: [
            makeMatchPairs(1037, 1, "Match remote-work phrases", [
              { target: "Trabajar a distancia", english: "To work remotely" },
              { target: "La conexión se cayó", english: "The connection dropped" },
              { target: "Compartir pantalla", english: "To share screen" },
              { target: "Fecha límite", english: "Deadline" },
            ]),
            makeAssist(1037, 2, '"Disculpa, se me fue la señal un segundo."', [
              { text: "Sorry, my signal dropped for a second.", correct: true },
              { text: "Sorry, I forgot my jacket at home.", correct: false },
              { text: "Thanks, I already sent the invoice.", correct: false },
            ], { speakText: "Disculpa, se me fue la señal un segundo" }),
            makeWordBank(1037, 3, 'Build: "Can you share your screen now?"', ["¿Puedes", "compartir", "tu", "pantalla", "ahora?"], [{ text: "nevera" }, { text: "cambur" }], undefined, { speakText: "¿Puedes compartir tu pantalla ahora?" }),
            makeType(1037, 4, 'Type "to share screen" in Spanish', ["compartir pantalla", "compartir la pantalla"], "compartir pantalla"),
            makeSpeak(1037, 5, "Terminamos el proyecto antes de la fecha límite", "We finished the project before the deadline", ["terminamos el proyecto antes de la fecha limite", "terminamos el proyecto antes de la fecha límite"]),
          ],
        },
        {
          id: 1038,
          unitId: 108,
          title: "Venezuelan Idioms & Humor",
          topic: "Master vivid criollo idioms like echarle pichón",
          order: 3,
          challenges: [
            makeSelect(1038, 1, 'What does Venezuelan idiom "Echarle pichón" mean?', [
              { text: "To put in hard work / go for it", correct: true },
              { text: "To fall asleep early", correct: false },
              { text: "To lose your keys", correct: false },
            ]),
            makeMatchPairs(1038, 2, "Match Venezuelan & Spanish idioms", [
              { target: "Echarle pichón", english: "Put in hard work / hustle" },
              { target: "Ponerse las pilas", english: "Get focused / sharpen up" },
              { target: "Dar en el clavo", english: "Hit the nail on the head" },
              { target: "Sin rodeos", english: "Straight to the point" },
            ]),
            makeAssist(1038, 3, '"¡Chamo, ponte las pilas que ya empezamos!"', [
              { text: "Buddy, focus up because we are starting now!", correct: true },
              { text: "Buddy, turn off the lights before leaving!", correct: false },
              { text: "Buddy, buy two batteries at the store!", correct: false },
            ], { speakText: "¡Chamo, ponte las pilas que ya empezamos!" }),
            makeType(1038, 4, 'Type the Venezuelan idiom for "straight to the point"', ["sin rodeos"], "sin rodeos"),
            makeSpeak(1038, 5, "Hay que echarle pichón para lograr la meta", "You have to work hard to reach the goal", ["hay que echarle pichon para lograr la meta", "hay que echarle pichón para lograr la meta"]),
          ],
        },
        {
          id: 1039,
          unitId: 108,
          title: "Debating & Persuading",
          topic: "Use aunque, ojalá, and nuanced B2 connectors",
          order: 4,
          challenges: [
            makeWordBank(1039, 1, 'Build: "Even though it is hard, we can succeed"', ["Aunque", "sea", "difícil,", "podemos", "lograrlo"], [{ text: "arepa" }, { text: "metro" }], undefined, { speakText: "Aunque sea difícil, podemos lograrlo" }),
            makeAssist(1039, 2, '"En mi opinión, esa propuesta tiene mucho sentido."', [
              { text: "In my opinion, that proposal makes a lot of sense.", correct: true },
              { text: "In my city, the subway closes at midnight.", correct: false },
              { text: "On my way home, I met an old friend.", correct: false },
            ], { speakText: "En mi opinión, esa propuesta tiene mucho sentido" }),
            makeType(1039, 3, 'Translate to English: "Ojalá salga bien"', ["hopefully it turns out well", "i hope it turns out well", "hopefully it goes well", "i hope it goes well"], "Hopefully it turns out well", { speakText: "Ojalá salga bien" }),
            makeMatchPairs(1039, 4, "Match B2 debate connectors", [
              { target: "En mi opinión", english: "In my opinion" },
              { target: "Aunque sea difícil", english: "Even though it may be difficult" },
              { target: "Ojalá salga bien", english: "Hopefully it turns out well" },
              { target: "Por otro lado", english: "On the other hand" },
            ]),
            makeSpeak(1039, 5, "Estoy de acuerdo contigo, aunque debemos revisar los detalles", "I agree with you, although we should review the details", ["estoy de acuerdo contigo aunque debemos revisar los detalles"]),
          ],
        },
        {
          id: 1040,
          unitId: 108,
          title: "Unit 8 B2 Capstone",
          topic: "B2 Venezuelan Spanish fluency showcase",
          order: 5,
          challenges: [
            makeVoiceReply(1040, 1, "¡Épale! ¿Prefieres trabajar desde casa o en la oficina, y por qué?", "Hey! Do you prefer working from home or in the office, and why? — Reply in Spanish!", ["desde casa", "en casa", "oficina", "prefiero trabajar desde casa", "prefiero la oficina", "trabajar a distancia", "en mi opinion", "en mi opinión"], "¡En mi opinión, prefiero trabajar a distancia porque ahorro tiempo!", { hint: "Say: Prefiero trabajar desde casa" }),
            makeWordBank(1040, 2, 'Build: "Let us talk straight to the point"', ["Hablemos", "claro", "y", "sin", "rodeos"], [{ text: "playa" }, { text: "mango" }], undefined, { speakText: "Hablemos claro y sin rodeos" }),
            makeType(1040, 3, 'Type "in my opinion" in Spanish', ["en mi opinion", "en mi opinión"], "en mi opinión"),
            makeMatchPairs(1040, 4, "Final B2 Venezuelan Spanish review", [
              { target: "El titular", english: "Headline" },
              { target: "Echarle pichón", english: "Put in hard work" },
              { target: "Dar en el clavo", english: "Hit the nail on the head" },
              { target: "Ojalá salga bien", english: "Hopefully it turns out well" },
            ]),
            makeSpeak(1040, 5, "Ojalá salga bien la presentación de mañana", "Hopefully tomorrow's presentation turns out well", ["ojala salga bien la presentacion de manana", "ojalá salga bien la presentación de mañana"]),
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
            makeMatchPairs(2001, 6, "Match each Japanese phrase to its meaning", [
              { target: "こんにちは", pronunciation: "konnichiwa", english: "Hello" },
              { target: "おはよう", pronunciation: "ohayou", english: "Good morning" },
              { target: "ありがとう", pronunciation: "arigatou", english: "Thank you" },
              { target: "すみません", pronunciation: "sumimasen", english: "Excuse me / Sorry" },
            ]),
            makeVoiceReply(
              2001,
              7,
              "おはようございます！おげんき です か？",
              "Good morning! How are you? — Reply in Japanese (say 'げんき です' or 'おはよう')!",
              ["げんきです", "げんき です", "genki desu", "はい げんきです", "hai genki desu", "おはよう", "ohayou", "こんにちは", "konnichiwa"],
              "げんき です！ (genki desu!)",
              { subtext: "Ohayou gozaimasu! Ogenki desu ka?", hint: "Try saying: genki desu (げんき です)" }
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
        {
          id: 2013,
          unitId: 201,
          title: "Sentence Matching & Dialogue",
          topic: "Match Japanese phrases and reply by voice",
          order: 5,
          challenges: [
            makeMatchPairs(2013, 1, "Match the Japanese sentences to English", [
              { target: "わたし は がくせい です", pronunciation: "watashi wa gakusei desu", english: "I am a student" },
              { target: "みず を ください", pronunciation: "mizu wo kudasai", english: "Water, please" },
              { target: "おちゃ を のみます", pronunciation: "ocha wo nomimasu", english: "I drink green tea" },
              { target: "ありがとう ございます", pronunciation: "arigatou gozaimasu", english: "Thank you very much" },
            ]),
            makeVoiceReply(2013, 2, "いらっしゃいませ！なに を のみます か？", "Welcome! What will you drink? — Reply in Japanese (e.g. 'おちゃ を ください' or 'みず を ください')!", ["おちゃをください", "おちゃ を ください", "ocha wo kudasai", "みずをください", "みず を ください", "mizu wo kudasai", "おちゃ", "ocha"], "おちゃ を ください！ (Ocha wo kudasai!)", { subtext: "Irasshaimase! Nani wo nomimasu ka?", hint: "Try: ocha wo kudasai" }),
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
        {
          id: 2014,
          unitId: 202,
          title: "Tokyo Transit Conversations",
          topic: "Match travel sentences and ask directions",
          order: 5,
          challenges: [
            makeMatchPairs(2014, 1, "Match the Tokyo travel sentences", [
              { target: "えき へ いきます", pronunciation: "eki e ikimasu", english: "I go to the station" },
              { target: "ホテル は どこ です か", pronunciation: "hoteru wa doko desu ka", english: "Where is the hotel?" },
              { target: "すし を たべます", pronunciation: "sushi wo tabemasu", english: "I eat sushi" },
              { target: "にほんご を はなします", pronunciation: "nihongo wo hanashimasu", english: "I speak Japanese" },
            ]),
            makeVoiceReply(2014, 2, "きょう は どこ へ いきます か？", "Where are you going today? — Reply in Japanese (e.g. 'えき へ いきます' or 'がっこう へ いきます')!", ["えきへいきます", "えき へ いきます", "eki e ikimasu", "がっこうへいきます", "gakkou e ikimasu", "ホテルへいきます", "hoteru e ikimasu"], "えき へ いきます。(Eki e ikimasu.)", { subtext: "Kyou wa doko e ikimasu ka?", hint: "Try: eki e ikimasu" }),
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
        {
          id: 2015,
          unitId: 203,
          title: "Shopping Conversations",
          topic: "Ask prices and buy gifts smoothly",
          order: 5,
          challenges: [
            makeMatchPairs(2015, 1, "Match the shopping & family sentences", [
              { target: "これ は いくら です か", pronunciation: "kore wa ikura desu ka", english: "How much is this?" },
              { target: "これ を ください", pronunciation: "kore wo kudasai", english: "This one, please" },
              { target: "とても おいしい です", pronunciation: "totemo oishii desu", english: "It is very delicious" },
              { target: "かぞく と いきます", pronunciation: "kazoku to ikimasu", english: "I go with my family" },
            ]),
            makeVoiceReply(2015, 2, "この すし は どう です か？", "How is this sushi? — Reply in Japanese (say 'おいしい です'!) ", ["おいしいです", "おいしい です", "oishii desu", "とてもおいしいです", "totemo oishii desu", "oishii"], "おいしい です！(Oishii desu!)", { subtext: "Kono sushi wa dou desu ka?", hint: "Say: oishii desu" }),
          ],
        },
      ],
    },
    {
      id: 204,
      courseId: 2,
      title: "Unit 4",
      description: "Seasons, Hobbies & Real Conversation: weather, dining, and A2+ fluency",
      accentColor: "bg-rose-500",
      cefrLevel: "A2+",
      cefrOutcome: "After completing Unit 4, you'll reach CEFR A2+ — talking about hobbies, seasons, restaurant orders, and making plans with friends in Japanese.",
      order: 4,
      grammarTip:
        "Express hobbies with 'が すき です' (ga suki desu — I like ...), e.g. 'おんがく が すき です' (I like music). Invite friends with '-ましょう' (-mashou — Let's ...): 'いきましょう' (Let's go!).",
      vocab: [
        { term: "はる / なつ", pronunciation: "haru / natsu", meaning: "spring / summer" },
        { term: "あき / ふゆ", pronunciation: "aki / fuyu", meaning: "autumn / winter" },
        { term: "おんがく", pronunciation: "ongaku", meaning: "music" },
        { term: "えいが", pronunciation: "eiga", meaning: "movie" },
        { term: "すき です", pronunciation: "suki desu", meaning: "I like it" },
        { term: "いきましょう", pronunciation: "ikimashou", meaning: "let's go" },
        { term: "てんき", pronunciation: "tenki", meaning: "weather" },
        { term: "りょこう", pronunciation: "ryokou", meaning: "travel / trip" },
      ],
      lessons: [
        {
          id: 2016,
          unitId: 204,
          title: "Seasons & Weather",
          topic: "Spring, summer, autumn, winter, and weather",
          order: 1,
          challenges: [
            makeMatchPairs(2016, 1, "Match the Japanese seasons", [
              { target: "はる", pronunciation: "haru", english: "spring" },
              { target: "なつ", pronunciation: "natsu", english: "summer" },
              { target: "あき", pronunciation: "aki", english: "autumn" },
              { target: "ふゆ", pronunciation: "fuyu", english: "winter" },
            ]),
            makeSpeak(2016, 2, "きょう は いい てんき です", "Today is nice weather", ["きょうはいい天気です", "きょうはいいてんきです", "kyou wa ii tenki desu"], { subtext: "kyou wa ii tenki desu" }),
          ],
        },
        {
          id: 2017,
          unitId: 204,
          title: "Hobbies & Music",
          topic: "Share what you love doing",
          order: 2,
          challenges: [
            makeSelect(2017, 1, 'Which word means "music"?', [
              { text: "おんがく", pronunciation: "ongaku", correct: true },
              { text: "えいが", pronunciation: "eiga", correct: false },
              { text: "てんき", pronunciation: "tenki", correct: false },
            ]),
            makeVoiceReply(2017, 2, "なに が すき です か？", "What do you like? — Reply in Japanese (e.g. 'おんがく が すき です' or 'すし が すき です')!", ["おんがくがすきです", "ongaku ga suki desu", "すしがすきです", "sushi ga suki desu", "りょこうがすきです", "ryokou ga suki desu", "えいががすきです", "eiga ga suki desu"], "おんがく が すき です！(Ongaku ga suki desu!)", { subtext: "Nani ga suki desu ka?", hint: "Try: ongaku ga suki desu" }),
          ],
        },
        {
          id: 2018,
          unitId: 204,
          title: "Making Plans",
          topic: "Invite friends with -ましょう",
          order: 3,
          challenges: [
            makeWordBank(2018, 1, 'Build: "Let\'s go together tomorrow"', ["あした", "いっしょ", "に", "いきましょう"], [{ text: "ふゆ", pronunciation: "fuyu" }], { あした: "ashita", いっしょ: "issho", に: "ni", いきましょう: "ikimashou" }, { speakText: "あしたいっしょにいきましょう" }),
            makeType(2018, 2, 'Type "travel / trip" in Japanese (Kana or Romaji)', ["りょこう", "旅行", "ryokou"], "りょこう (ryokou)"),
          ],
        },
        {
          id: 2019,
          unitId: 204,
          title: "Unit 4 A2+ Capstone",
          topic: "Conversational Japanese review",
          order: 4,
          challenges: [
            makeMatchPairs(2019, 1, "Match the A2+ Japanese sentences", [
              { target: "はる が すき です", pronunciation: "haru ga suki desu", english: "I like spring" },
              { target: "えいが を みます", pronunciation: "eiga wo mimasu", english: "I watch a movie" },
              { target: "いっしょ に いきましょう", pronunciation: "issho ni ikimashou", english: "Let's go together" },
              { target: "りょこう は たのしい です", pronunciation: "ryokou wa tanoshii desu", english: "Travel is fun" },
            ]),
            makeVoiceReply(2019, 2, "あした いっしょ に えいが を みましょう か？", "Shall we watch a movie together tomorrow? — Reply with 'はい、いきましょう'!", ["はい いきましょう", "はい、いきましょう", "hai ikimashou", "いきましょう", "ikimashou", "いい です ね", "ii desu ne"], "はい、いきましょう！(Hai, ikimashou!)", { subtext: "Ashita issho ni eiga wo mimashou ka?", hint: "Say: hai ikimashou" }),
          ],
        },
      ],
    },
    {
      id: 205,
      courseId: 2,
      title: "Unit 5",
      description: "Japanese Stories, Dining & B1 Fluency",
      accentColor: "bg-emerald-600",
      cefrLevel: "B1",
      cefrOutcome: "Order confidently at ramen shops, ask permission with 〜てもいいですか, share opinions with とおもいます, and travel across Japan at B1.",
      order: 5,
      grammarTip: "Add 〜とおもいます (to omoimasu) to express 'I think...' and 〜てもいいですか (te mo ii desu ka) to politely ask 'May I...?'!",
      vocab: [
        { term: "〜とおもいます", pronunciation: "to omoimasu", meaning: "I think that..." },
        { term: "しんかんせん", pronunciation: "shinkansen", meaning: "bullet train" },
        { term: "ラーメン", pronunciation: "raamen", meaning: "ramen noodles" },
        { term: "いただきます", pronunciation: "itadakimasu", meaning: "thanks for the meal (before eating)" },
        { term: "だいじょうぶ", pronunciation: "daijoubu", meaning: "it's okay / all good" },
        { term: "さんぽ", pronunciation: "sanpo", meaning: "stroll / walk" },
      ],
      lessons: [
        {
          id: 2020,
          unitId: 205,
          title: "Ordering at a Ramen Shop",
          topic: "Miso ramen, gyoza, and いただきます",
          order: 1,
          challenges: [
            makeSelect(2020, 1, 'What do you say politely right before eating in Japan?', [
              { text: "いただきます", pronunciation: "itadakimasu", correct: true },
              { text: "さようなら", pronunciation: "sayounara", correct: false },
              { text: "おやすみ", pronunciation: "oyasumi", correct: false },
            ]),
            makeMatchPairs(2020, 2, "Match Japanese dining phrases", [
              { target: "いらっしゃいませ", pronunciation: "irasshaimase", english: "Welcome! (shop greeting)" },
              { target: "ふたり です", pronunciation: "futari desu", english: "Two people" },
              { target: "みそ ラーメン", pronunciation: "miso raamen", english: "miso ramen" },
              { target: "いただきます", pronunciation: "itadakimasu", english: "Let's eat / Thanks for the food" },
            ]),
            makeSpeak(2020, 3, "みそ ラーメン を ひとつ ください", "One miso ramen, please", ["みそラーメンをひとつください", "みそ ラーメン を ひとつ ください", "miso raamen wo hitotsu kudasai"], { subtext: "Miso raamen wo hitotsu kudasai" }),
          ],
        },
        {
          id: 2021,
          unitId: 205,
          title: "Bullet Train & Sightseeing",
          topic: "Shinkansen, Mount Fuji, and Kyoto temples",
          order: 2,
          challenges: [
            makeAssist(2021, 1, "まど から ふじさん が みえます", [
              { text: "You can see Mount Fuji from the window", correct: true },
              { text: "The museum is closed today", correct: false },
              { text: "Please turn left at the station", correct: false },
            ], { subtext: "Mado kara Fujisan ga miemasu", speakText: "まどからふじさんがみえます" }),
            makeType(2021, 2, 'Type "bullet train" in Japanese (Kana or Romaji)', ["しんかんせん", "新幹線", "shinkansen"], "しんかんせん (shinkansen)"),
          ],
        },
        {
          id: 2022,
          unitId: 205,
          title: "Asking Permission (〜てもいい)",
          topic: "Ask to pay by card or take photos",
          order: 3,
          challenges: [
            makeWordBank(2022, 1, 'Build: "May I pay by card?"', ["カード", "で", "はらっても", "いい", "です", "か？"], [{ text: "みず", pronunciation: "mizu" }], { カード: "kaado", で: "de", はらっても: "haratte mo", いい: "ii", です: "desu", "か？": "ka?" }, { speakText: "カードではらってもいいですか？" }),
            makeType(2022, 2, 'Type "it is okay / fine" in Japanese (Kana or Romaji)', ["だいじょうぶ", "大丈夫", "daijoubu"], "だいじょうぶ (daijoubu)"),
          ],
        },
        {
          id: 2023,
          unitId: 205,
          title: "Expressing Thoughts",
          topic: "Use とおもいます for natural B1 opinions",
          order: 4,
          challenges: [
            makeMatchPairs(2023, 1, "Match Japanese B1 expressions", [
              { target: "おいしい と おもいます", pronunciation: "oishii to omoimasu", english: "I think it is delicious" },
              { target: "ちょうど いい です", pronunciation: "choudo ii desu", english: "It fits just right" },
              { target: "また きます ね", pronunciation: "mata kimasu ne", english: "I will come again" },
              { target: "にわ を さんぽ します", pronunciation: "niwa wo sanpo shimasu", english: "Stroll through the garden" },
            ]),
            makeSpeak(2023, 2, "きょうと は とても うつくしい と おもいます", "I think Kyoto is very beautiful", ["きょうとはとてもうつくしいとおもいます", "kyouto wa totemo utsukushii to omoimasu"], { subtext: "Kyouto wa totemo utsukushii to omoimasu" }),
          ],
        },
        {
          id: 2024,
          unitId: 205,
          title: "Unit 5 B1 Capstone",
          topic: "Natural Japanese conversation",
          order: 5,
          challenges: [
            makeVoiceReply(2024, 1, "いらっしゃいませ！なに に します か？", "Welcome! What will you have? — Order in Japanese (e.g., 'ラーメン を ください' or 'おちゃ を ください')!", ["ラーメンをください", "ラーメン を ください", "raamen wo kudasai", "おちゃをください", "ocha wo kudasai", "みそラーメン"], "みそ ラーメン を ください！(Miso raamen wo kudasai!)", { subtext: "Irasshaimase! Nani ni shimasu ka?", hint: "Say: raamen wo kudasai" }),
            makeType(2024, 2, 'Type "ramen" in Japanese (Katakana or Romaji)', ["ラーメン", "らーめん", "raamen", "ramen"], "ラーメン (raamen)"),
          ],
        },
      ],
    },
    {
      id: 206,
      courseId: 2,
      title: "Unit 6",
      description: "Keigo, Work, News & Advice (B1+)",
      accentColor: "bg-blue-600",
      cefrLevel: "B1+",
      cefrOutcome: "Navigate polite Japanese workplace situations, follow weather news, and offer thoughtful advice",
      order: 6,
      grammarTip: "Use 〜たほうがいいです (ta hou ga ii desu) to give polite advice ('you had better / should...'), and polite keigo phrases like おねがいいたします and しつれいします at work.",
      vocab: [
        { term: "しつれいします", pronunciation: "shitsurei shimasu", meaning: "Excuse me (entering/leaving politely)" },
        { term: "かいぎ", pronunciation: "kaigi", meaning: "Meeting / conference" },
        { term: "てんきよほう", pronunciation: "tenki yohou", meaning: "Weather forecast" },
        { term: "やすんだ ほうが いい", pronunciation: "yasunda hou ga ii", meaning: "You should rest" },
        { term: "よてい", pronunciation: "yotei", meaning: "Schedule / plan" },
        { term: "しめきり", pronunciation: "shimekiri", meaning: "Deadline" },
        { term: "おせわに なります", pronunciation: "osewa ni narimasu", meaning: "Thank you for your support (business greeting)" },
        { term: "はれ のち くもり", pronunciation: "hare nochi kumori", meaning: "Sunny then cloudy" },
        { term: "メール を おくる", pronunciation: "meeru wo okuru", meaning: "To send an email" },
        { term: "そうだん します", pronunciation: "soudan shimasu", meaning: "To consult / discuss" },
      ],
      lessons: [
        {
          id: 2025,
          unitId: 206,
          title: "Polite Keigo Basics",
          topic: "Polite greetings for offices, shops, and elders",
          order: 1,
          challenges: [
            makeSelect(2025, 1, 'What do you say politely when entering a manager\'s room?', [
              { text: "しつれいします", pronunciation: "shitsurei shimasu", correct: true },
              { text: "いただきます", pronunciation: "itadakimasu", correct: false },
              { text: "おやすみなさい", pronunciation: "oyasuminasai", correct: false },
            ]),
            makeAssist(2025, 2, '"いつも おせわに なって おります。"', [
              { text: "Thank you always for your continued support.", correct: true },
              { text: "Where is the nearest subway exit?", correct: false },
              { text: "I ordered green tea and ramen.", correct: false },
            ], { subtext: "Itsumo osewa ni natte orimasu", speakText: "いつもおせわになっております" }),
            makeType(2025, 3, 'Type "excuse me (polite workplace)" in Japanese (Kana or Romaji)', ["しつれいします", "失礼します", "shitsurei shimasu"], "しつれいします (shitsurei shimasu)"),
            makeSpeak(2025, 4, "よろしく おねがい いたします", "Very pleased to work with you (formal)", ["よろしくおねがいいたします", "yoroshiku onegai itashimasu"], { subtext: "Yoroshiku onegai itashimasu" }),
            makeMatchPairs(2025, 5, "Match polite Japanese expressions", [
              { target: "しつれいします", pronunciation: "shitsurei shimasu", english: "Excuse me (entering/leaving)" },
              { target: "おせわに なります", pronunciation: "osewa ni narimasu", english: "Thank you for your support" },
              { target: "しょうしょう おまち ください", pronunciation: "shoushou omachi kudasai", english: "Please wait a moment" },
              { target: "かしこまりました", pronunciation: "kashikomarimashita", english: "Certainly / understood (formal)" },
            ]),
          ],
        },
        {
          id: 2026,
          unitId: 206,
          title: "Work & Meetings",
          topic: "Schedules, deadlines, and sending emails",
          order: 2,
          challenges: [
            makeSelect(2026, 1, 'What does "かいぎ" (kaigi) mean?', [
              { text: "Meeting / conference", correct: true },
              { text: "Train ticket", correct: false },
              { text: "Library", correct: false },
            ]),
            makeWordBank(2026, 2, 'Build: "The meeting starts at two o\'clock"', ["かいぎ", "は", "にじ", "から", "です"], [{ text: "ラーメン", pronunciation: "raamen" }], { かいぎ: "kaigi", は: "wa", にじ: "niji", から: "kara", です: "desu" }, { speakText: "かいぎはにじからです" }),
            makeType(2026, 3, 'Type "deadline" in Japanese (Kana or Romaji)', ["しめきり", "締め切り", "shimekiri"], "しめきり (shimekiri)"),
            makeAssist(2026, 4, '"あとで メール を おくります ね。"', [
              { text: "I will send you an email later.", correct: true },
              { text: "I forgot my umbrella on the train.", correct: false },
              { text: "Let us meet at the park tomorrow.", correct: false },
            ], { subtext: "Ato de meeru wo okurimasu ne", speakText: "あとでメールをおくりますね" }),
            makeSpeak(2026, 5, "らいしゅう の よてい を かくにん しましょう", "Let us confirm next week's schedule", ["らいしゅうのよていをかくにんしましょう", "raishuu no yotei wo kakunin shimashou"], { subtext: "Raishuu no yotei wo kakunin shimashou" }),
          ],
        },
        {
          id: 2027,
          unitId: 206,
          title: "News & Weather Reports",
          topic: "Understand daily weather and city bulletins",
          order: 3,
          challenges: [
            makeMatchPairs(2027, 1, "Match Japanese weather forecast words", [
              { target: "てんきよほう", pronunciation: "tenki yohou", english: "Weather forecast" },
              { target: "はれ のち くもり", pronunciation: "hare nochi kumori", english: "Sunny then cloudy" },
              { target: "つよい かぜ", pronunciation: "tsuyoi kaze", english: "Strong wind" },
              { target: "にわかあめ", pronunciation: "niwakaame", english: "Sudden rain shower" },
            ]),
            makeAssist(2027, 2, '"きょう の とうきょう は はれ のち くもり です。"', [
              { text: "Today Tokyo will be sunny, then cloudy.", correct: true },
              { text: "Today Tokyo has heavy snow all night.", correct: false },
              { text: "Tomorrow the bullet train is delayed.", correct: false },
            ], { subtext: "Kyou no Toukyou wa hare nochi kumori desu", speakText: "きょうのとうきょうははれのちくもりです" }),
            makeType(2027, 3, 'Type "weather forecast" in Japanese (Kana or Romaji)', ["てんきよほう", "天気予報", "tenki yohou", "tenkiyohou"], "てんきよほう (tenki yohou)"),
            makeSpeak(2027, 4, "かさ を もって いった ほうが いい です よ", "You should bring an umbrella with you", ["かさをもっていったほうがいいですよ", "kasa wo motte itta hou ga ii desu yo"], { subtext: "Kasa wo motte itta hou ga ii desu yo" }),
            makeWordBank(2027, 5, 'Build: "I watched the morning news"', ["あさ", "の", "ニュース", "を", "みました"], [{ text: "おちゃ", pronunciation: "ocha" }], { あさ: "asa", の: "no", ニュース: "nyuusu", を: "wo", みました: "mimashita" }, { speakText: "あさのニュースをみました" }),
          ],
        },
        {
          id: 2028,
          unitId: 206,
          title: "Giving Advice (〜たほうがいい)",
          topic: "Recommend smart choices politely",
          order: 4,
          challenges: [
            makeWordBank(2028, 1, 'Build: "You had better rest early"', ["はやく", "やすんだ", "ほうが", "いい", "です"], [{ text: "でんしゃ", pronunciation: "densha" }], { はやく: "hayaku", やすんだ: "yasunda", ほうが: "hou ga", いい: "ii", です: "desu" }, { speakText: "はやくやすんだほうがいいです" }),
            makeAssist(2028, 2, '"せんせい に そうだん した ほうが いい と おもいます。"', [
              { text: "I think you should consult the teacher.", correct: true },
              { text: "I think the station is very close.", correct: false },
              { text: "I bought souvenirs for the teacher.", correct: false },
            ], { subtext: "Sensei ni soudan shita hou ga ii to omoimasu", speakText: "せんせいにそうだんしたほうがいいとおもいます" }),
            makeType(2028, 3, 'Type "to consult / discuss" in Japanese (Kana or Romaji)', ["そうだん", "そうだんします", "相談", "soudan", "soudan shimasu"], "そうだんします (soudan shimasu)"),
            makeSpeak(2028, 4, "みず を たくさん のんだ ほうが いい です", "You should drink plenty of water", ["みずをたくさんのんだほうがいいです", "mizu wo takusan nonda hou ga ii desu"], { subtext: "Mizu wo takusan nonda hou ga ii desu" }),
            makeMatchPairs(2028, 5, "Match Japanese advice phrases", [
              { target: "やすんだ ほうが いい", pronunciation: "yasunda hou ga ii", english: "You should rest" },
              { target: "はやめに でる", pronunciation: "hayame ni deru", english: "Leave a bit early" },
              { target: "そうだん します", pronunciation: "soudan shimasu", english: "Consult / discuss" },
              { target: "き を つけて", pronunciation: "ki wo tsukete", english: "Take care / be careful" },
            ]),
          ],
        },
        {
          id: 2029,
          unitId: 206,
          title: "Unit 6 B1+ Capstone",
          topic: "Confident B1+ workplace & daily Japanese",
          order: 5,
          challenges: [
            makeVoiceReply(2029, 1, "あした の かいぎ は なんじ から が いい です か？", "What time works best for tomorrow's meeting? — Reply in Japanese (e.g., 'じゅうじ から が いい です' or 'にじ で おねがいします')!", ["じゅうじ", "にじ", "さんじ", "ごぜん", "ごご", "juuji", "niji", "sanji", "おねがいします", "onegaishimasu"], "じゅうじ から で おねがいします！(Juuji kara de onegaishimasu!)", { subtext: "Ashita no kaigi wa nanji kara ga ii desu ka?", hint: "Say: niji de onegaishimasu" }),
            makeType(2029, 2, 'Type "schedule / plan" in Japanese (Kana or Romaji)', ["よてい", "予定", "yotei"], "よてい (yotei)"),
            makeWordBank(2029, 3, 'Build: "Please wait just a moment"', ["しょうしょう", "おまち", "ください"], [{ text: "てんき", pronunciation: "tenki" }], { しょうしょう: "shoushou", おまち: "omachi", ください: "kudasai" }, { speakText: "しょうしょうおまちください" }),
            makeMatchPairs(2029, 4, "Final B1+ Japanese review", [
              { target: "かいぎ", pronunciation: "kaigi", english: "Meeting" },
              { target: "しめきり", pronunciation: "shimekiri", english: "Deadline" },
              { target: "てんきよほう", pronunciation: "tenki yohou", english: "Weather forecast" },
              { target: "よてい", pronunciation: "yotei", english: "Schedule" },
            ]),
            makeSpeak(2029, 5, "きょう は ほんとう に ありがとう ございました", "Thank you very much for today (formal)", ["きょうはほんとうにありがとうございました", "kyou wa hontou ni arigatou gozaimashita"], { subtext: "Kyou wa hontou ni arigatou gozaimashita" }),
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
            makeMatchPairs(3001, 6, "Match each Mandarin sentence to its meaning", [
              { target: "你好", pronunciation: "nǐ hǎo", english: "Hello" },
              { target: "谢谢", pronunciation: "xièxie", english: "Thank you" },
              { target: "再见", pronunciation: "zàijiàn", english: "Goodbye" },
              { target: "对不起", pronunciation: "duìbuqǐ", english: "Sorry" },
            ]),
            makeVoiceReply(
              3001,
              7,
              "你好！你今天好吗？",
              "Hello! How are you today? — Reply in Mandarin (say '我很好，谢谢' or '很好')!",
              ["我很好", "我很好谢谢", "我很好 谢谢", "很好", "wo hen hao", "wo hen hao xiexie", "hen hao", "你好", "ni hao"],
              "我很好，谢谢！(Wǒ hěn hǎo, xièxie!)",
              { subtext: "Nǐ hǎo! Nǐ jīntiān hǎo ma?", hint: "Try saying: wo hen hao xiexie" }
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
        {
          id: 3013,
          unitId: 301,
          title: "Sentence Matching & Teahouse Chat",
          topic: "Match Mandarin sentences and reply by voice",
          order: 5,
          challenges: [
            makeMatchPairs(3013, 1, "Match the Mandarin sentences to English", [
              { target: "我 喝 茶", pronunciation: "wǒ hē chá", english: "I drink tea" },
              { target: "你 好 吗", pronunciation: "nǐ hǎo ma", english: "How are you?" },
              { target: "我 是 学生", pronunciation: "wǒ shì xuésheng", english: "I am a student" },
              { target: "我 喜欢 苹果", pronunciation: "wǒ xǐhuan píngguǒ", english: "I like apples" },
            ]),
            makeVoiceReply(3013, 2, "你 喜欢 喝 茶 还是 喝 咖啡？", "Do you like drinking tea or coffee? — Reply in Mandarin (e.g. '我喜欢喝茶' or '我喝咖啡')!", ["我喜欢喝茶", "我喝茶", "wo xihuan he cha", "wo he cha", "我喜欢喝咖啡", "wo xihuan he kafei", "茶", "cha"], "我喜欢喝茶。(Wǒ xǐhuan hē chá.)", { subtext: "Nǐ xǐhuan hē chá háishi hē kāfēi?", hint: "Say: wo xihuan he cha" }),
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
        {
          id: 3014,
          unitId: 302,
          title: "Travel Sentences & Voice Reply",
          topic: "Combine verbs and travel destinations",
          order: 5,
          challenges: [
            makeMatchPairs(3014, 1, "Match the Chinese travel sentences", [
              { target: "我 去 机场", pronunciation: "wǒ qù jīchǎng", english: "I go to the airport" },
              { target: "我 学习 中文", pronunciation: "wǒ xuéxí Zhōngwén", english: "I study Chinese" },
              { target: "她 吃 米饭", pronunciation: "tā chī mǐfàn", english: "She eats rice" },
              { target: "我 去 酒店", pronunciation: "wǒ qù jiǔdiàn", english: "I go to the hotel" },
            ]),
            makeVoiceReply(3014, 2, "你 今天 去 哪里？", "Where are you going today? — Reply in Mandarin (e.g. '我去学校' or '我去机场')!", ["我去学校", "wo qu xuexiao", "我去机场", "wo qu jichang", "我去酒店", "wo qu jiudian"], "我去学校。(Wǒ qù xuéxiào.)", { subtext: "Nǐ jīntiān qù nǎlǐ?", hint: "Say: wo qu xuexiao" }),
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
        {
          id: 3015,
          unitId: 303,
          title: "Market Bargaining & Chat",
          topic: "Match shopping phrases and reply out loud",
          order: 5,
          challenges: [
            makeMatchPairs(3015, 1, "Match the shopping sentences", [
              { target: "这个 多少钱", pronunciation: "zhège duōshao qián", english: "How much is this?" },
              { target: "很 好吃", pronunciation: "hěn hǎochī", english: "Very delicious" },
              { target: "我 明天 买 苹果", pronunciation: "wǒ míngtiān mǎi píngguǒ", english: "I buy apples tomorrow" },
              { target: "我 今天 学习", pronunciation: "wǒ jīntiān xuéxí", english: "I study today" },
            ]),
            makeVoiceReply(3015, 2, "这个 苹果 好吃 吗？", "Is this apple delicious? — Reply in Mandarin (say '很好吃'!) ", ["很好吃", "好吃", "hen haochi", "haochi", "很 好吃"], "很好吃！(Hěn hǎochī!)", { subtext: "Zhège píngguǒ hǎochī ma?", hint: "Say: hen haochi" }),
          ],
        },
      ],
    },
    {
      id: 304,
      courseId: 3,
      title: "Unit 4",
      description: "Weather, Hobbies & Real Conversation: seasons, dining, and A2+ fluency",
      accentColor: "bg-blue-600",
      cefrLevel: "A2+",
      cefrOutcome: "After completing Unit 4, you'll reach CEFR A2+ — talking about weather, hobbies, weekend plans, and natural everyday conversations in Mandarin.",
      order: 4,
      grammarTip:
        "Use '会' (huì) for learned skills ('我会说中文' — I can speak Chinese) and '一起' (yìqǐ — together) to make plans ('我们一起去吧' — Let's go together!).",
      vocab: [
        { term: "天气", pronunciation: "tiānqì", meaning: "weather" },
        { term: "热 / 冷", pronunciation: "rè / lěng", meaning: "hot / cold" },
        { term: "音乐", pronunciation: "yīnyuè", meaning: "music" },
        { term: "电影", pronunciation: "diànyǐng", meaning: "movie" },
        { term: "一起", pronunciation: "yìqǐ", meaning: "together" },
        { term: "会说中文", pronunciation: "huì shuō Zhōngwén", meaning: "can speak Chinese" },
        { term: "旅行", pronunciation: "lǚxíng", meaning: "travel" },
        { term: "周末", pronunciation: "zhōumò", meaning: "weekend" },
      ],
      lessons: [
        {
          id: 3016,
          unitId: 304,
          title: "Weather & Seasons",
          topic: "Describe hot, cold, and nice weather",
          order: 1,
          challenges: [
            makeMatchPairs(3016, 1, "Match the Mandarin weather phrases", [
              { target: "天气 很 好", pronunciation: "tiānqì hěn hǎo", english: "The weather is very nice" },
              { target: "今天 很 热", pronunciation: "jīntiān hěn rè", english: "Today is very hot" },
              { target: "明天 很 冷", pronunciation: "míngtiān hěn lěng", english: "Tomorrow is very cold" },
              { target: "我 喜欢 旅行", pronunciation: "wǒ xǐhuan lǚxíng", english: "I like traveling" },
            ]),
            makeSpeak(3016, 2, "今天天气很好", "Today the weather is very nice", ["今天天气很好", "今天 天气 很 好", "jintian tianqi hen hao"], { subtext: "jīntiān tiānqì hěn hǎo" }),
          ],
        },
        {
          id: 3017,
          unitId: 304,
          title: "Hobbies & Movies",
          topic: "Music, movies, and weekend fun",
          order: 2,
          challenges: [
            makeSelect(3017, 1, 'Which word means "music"?', [
              { text: "音乐", pronunciation: "yīnyuè", correct: true },
              { text: "电影", pronunciation: "diànyǐng", correct: false },
              { text: "天气", pronunciation: "tiānqì", correct: false },
            ]),
            makeVoiceReply(3017, 2, "周末 你 喜欢 做 什么？", "What do you like to do on the weekend? — Reply in Mandarin (e.g. '我喜欢听音乐' or '我喜欢看电影')!", ["听音乐", "我喜欢听音乐", "ting yinyue", "wo xihuan ting yinyue", "看电影", "我喜欢看电影", "kan dianying", "wo xihuan kan dianying", "旅行", "luxing"], "我喜欢听音乐和看电影。(Wǒ xǐhuan tīng yīnyuè hé kàn diànyǐng.)", { subtext: "Zhōumò nǐ xǐhuan zuò shénme?", hint: "Try: wo xihuan kan dianying" }),
          ],
        },
        {
          id: 3018,
          unitId: 304,
          title: "Making Plans Together",
          topic: "Use 一起 (together) and 会 (can)",
          order: 3,
          challenges: [
            makeWordBank(3018, 1, 'Build: "Let\'s go together tomorrow"', ["我们", "明天", "一起", "去"], [{ text: "冷", pronunciation: "lěng" }], { 我们: "wǒmen", 明天: "míngtiān", 一起: "yìqǐ", 去: "qù" }, { speakText: "我们明天一起去" }),
            makeType(3018, 2, 'Type "weekend" in Chinese (汉字 or Pinyin)', ["周末", "zhoumo", "zhōumò"], "周末 (zhōumò)"),
          ],
        },
        {
          id: 3019,
          unitId: 304,
          title: "Unit 4 A2+ Capstone",
          topic: "Conversational Mandarin mastery",
          order: 4,
          challenges: [
            makeMatchPairs(3019, 1, "Match the A2+ Mandarin sentences", [
              { target: "我 会 说 中文", pronunciation: "wǒ huì shuō Zhōngwén", english: "I can speak Chinese" },
              { target: "我们 一起 吃 饭", pronunciation: "wǒmen yìqǐ chī fàn", english: "We eat a meal together" },
              { target: "周末 去 旅行", pronunciation: "zhōumò qù lǚxíng", english: "Go traveling on the weekend" },
              { target: "今天 天气 很 好", pronunciation: "jīntiān tiānqì hěn hǎo", english: "Today's weather is nice" },
            ]),
            makeVoiceReply(3019, 2, "你 会 说 中文 吗？", "Can you speak Chinese? — Reply with '我会说一点中文' or '我会说中文'!", ["我会说中文", "我会说一点中文", "wo hui shuo zhongwen", "wo hui shuo yidian zhongwen", "会", "hui"], "我会说中文！(Wǒ huì shuō Zhōngwén!)", { subtext: "Nǐ huì shuō Zhōngwén ma?", hint: "Say: wo hui shuo zhongwen" }),
          ],
        },
      ],
    },
    {
      id: 305,
      courseId: 3,
      title: "Unit 5",
      description: "Mandarin Stories, Opinions & B1 Fluency",
      accentColor: "bg-teal-600",
      cefrLevel: "B1",
      cefrOutcome: "Share opinions with 我觉得, talk about completed actions with 了, explore night markets, and navigate B1 Mandarin chats.",
      order: 5,
      grammarTip: "Use 我觉得 (wǒ juéde — I feel/think) to share opinions and 了 (le) after verbs to mark completed experiences!",
      vocab: [
        { term: "我觉得", pronunciation: "wǒ juéde", meaning: "I think / I feel" },
        { term: "昨天", pronunciation: "zuótiān", meaning: "yesterday" },
        { term: "夜市", pronunciation: "yèshì", meaning: "night market" },
        { term: "饺子", pronunciation: "jiǎozi", meaning: "dumplings" },
        { term: "奶茶", pronunciation: "nǎichá", meaning: "milk tea" },
        { term: "天气预报", pronunciation: "tiānqì yùbào", meaning: "weather forecast" },
      ],
      lessons: [
        {
          id: 3020,
          unitId: 305,
          title: "Sharing Opinions (我觉得)",
          topic: "Express what you think and prefer",
          order: 1,
          challenges: [
            makeSelect(3020, 1, 'How do you say "I think / I feel" in Mandarin?', [
              { text: "我觉得", pronunciation: "wǒ juéde", correct: true },
              { text: "多少钱", pronunciation: "duōshao qián", correct: false },
              { text: "不客气", pronunciation: "bú kèqi", correct: false },
            ]),
            makeMatchPairs(3020, 2, "Match Mandarin opinion & planning phrases", [
              { target: "我觉得很好", pronunciation: "wǒ juéde hěn hǎo", english: "I think it is great" },
              { target: "好主意！", pronunciation: "hǎo zhǔyi!", english: "Great idea!" },
              { target: "太棒了！", pronunciation: "tài bàng le!", english: "Awesome!" },
              { target: "放心吧", pronunciation: "fàngxīn ba", english: "Don't worry" },
            ]),
            makeSpeak(3020, 3, "我觉得这个主意很好", "I think this idea is great", ["我觉得这个主意很好", "wo juede zhege zhuyi hen hao"], { subtext: "Wǒ juéde zhège zhǔyi hěn hǎo" }),
          ],
        },
        {
          id: 3021,
          unitId: 305,
          title: "Night Market Street Food",
          topic: "Order dumplings, milk tea, and snacks",
          order: 2,
          challenges: [
            makeAssist(3021, 1, "请给我一份饺子和一杯奶茶", [
              { text: "Please give me one order of dumplings and a milk tea", correct: true },
              { text: "Where is the train station?", correct: false },
              { text: "Good night, see you tomorrow", correct: false },
            ], { subtext: "Qǐng gěi wǒ yí fèn jiǎozi hé yì bēi nǎichá", speakText: "请给我一份饺子和一杯奶茶" }),
            makeType(3021, 2, 'Type "dumplings" in Chinese (汉字 or Pinyin)', ["饺子", "jiaozi", "jiǎozi"], "饺子 (jiǎozi)"),
          ],
        },
        {
          id: 3022,
          unitId: 305,
          title: "Past Actions with 了",
          topic: "Describe what you did yesterday",
          order: 3,
          challenges: [
            makeWordBank(3022, 1, 'Build: "Yesterday I went to the park"', ["昨天", "我", "去了", "公园"], [{ text: "明天", pronunciation: "míngtiān" }], { 昨天: "zuótiān", 我: "wǒ", 去了: "qù le", 公园: "gōngyuán" }, { speakText: "昨天我去了公园" }),
            makeType(3022, 2, 'Type "yesterday" in Chinese (汉字 or Pinyin)', ["昨天", "zuotian", "zuótiān"], "昨天 (zuótiān)"),
          ],
        },
        {
          id: 3023,
          unitId: 305,
          title: "Trips & Weather Forecasts",
          topic: "Book tickets online and pack for the beach",
          order: 4,
          challenges: [
            makeMatchPairs(3023, 1, "Match Mandarin trip phrases", [
              { target: "订火车票", pronunciation: "dìng huǒchēpiào", english: "book train tickets" },
              { target: "天气预报", pronunciation: "tiānqì yùbào", english: "weather forecast" },
              { target: "新鲜海鲜", pronunciation: "xīnxiān hǎixiān", english: "fresh seafood" },
              { target: "去海边玩", pronunciation: "qù hǎibiān wán", english: "go enjoy the beach" },
            ]),
            makeSpeak(3023, 2, "下周我们去海边旅行吧", "Let's take a trip to the beach next week", ["下周我们去海边旅行吧", "xiazhou women qu haibian lvxing ba", "xiazhou women qu haibian luxing ba"], { subtext: "Xiàzhōu wǒmen qù hǎibiān lǚxíng ba" }),
          ],
        },
        {
          id: 3024,
          unitId: 305,
          title: "Unit 5 B1 Capstone",
          topic: "Fluent B1 Mandarin conversation",
          order: 5,
          challenges: [
            makeVoiceReply(3024, 1, "你觉得夜市的小吃怎么样？", "What do you think of night market snacks? — Reply in Mandarin (e.g., '我觉得很好吃' or '太香了')!", ["我觉得很好吃", "很好吃", "太好吃了", "太香了", "wo juede hen haochi", "hen haochi", "tai haochi le"], "我觉得很好吃！(Wǒ juéde hěn hǎochī!)", { subtext: "Nǐ juéde yèshì de xiǎochī zěnmeyàng?", hint: "Say: wo juede hen haochi" }),
            makeType(3024, 2, 'Type "milk tea" in Chinese (汉字 or Pinyin)', ["奶茶", "naicha", "nǎichá"], "奶茶 (nǎichá)"),
          ],
        },
      ],
    },
    {
      id: 306,
      courseId: 3,
      title: "Unit 6",
      description: "Modern Tech, Work & Idioms (B1+)",
      accentColor: "bg-amber-500",
      cefrLevel: "B1+",
      cefrOutcome: "Navigate modern Chinese city tech, workplace discussions, comparisons, and classic 4-character idioms (成语)",
      order: 6,
      grammarTip: "Use 虽然...但是... (suīrán... dànshì... 'although... but...') for balanced arguments, and weave 4-character idioms (成语 chéngyǔ) like 马马虎虎 or 半途而废 into B1+ speech.",
      vocab: [
        { term: "扫码支付", pronunciation: "sǎomǎ zhīfù", meaning: "QR code payment" },
        { term: "开会", pronunciation: "kāihuì", meaning: "To have a meeting" },
        { term: "项目进度", pronunciation: "xiàngmù jìndù", meaning: "Project progress" },
        { term: "虽然...但是...", pronunciation: "suīrán... dànshì...", meaning: "Although... yet..." },
        { term: "马马虎虎", pronunciation: "mǎmǎhūhū", meaning: "So-so / careless (idiom)" },
        { term: "一举两得", pronunciation: "yìjǔ liǎngdé", meaning: "Kill two birds with one stone (idiom)" },
        { term: "共享单车", pronunciation: "gòngxiǎng dānchē", meaning: "Shared bicycle" },
        { term: "效率很高", pronunciation: "xiàolǜ hěn gāo", meaning: "Very efficient" },
        { term: "合作愉快", pronunciation: "hézuò yúkuài", meaning: "Pleasure working together" },
        { term: "有道理", pronunciation: "yǒu dàolǐ", meaning: "Makes sense / reasonable" },
      ],
      lessons: [
        {
          id: 3025,
          unitId: 306,
          title: "Modern City & Tech",
          topic: "QR payments, shared bikes, and high-speed living",
          order: 1,
          challenges: [
            makeSelect(3025, 1, 'What does "扫码支付" (sǎomǎ zhīfù) mean?', [
              { text: "QR code payment", correct: true },
              { text: "Airport check-in", correct: false },
              { text: "Paper map", correct: false },
            ]),
            makeAssist(3025, 2, '"现在骑共享单车去地铁站非常方便。"', [
              { text: "Riding a shared bike to the subway station is very convenient now.", correct: true },
              { text: "Ordering hot pot at midnight is very spicy.", correct: false },
              { text: "The museum opens at nine on Sunday.", correct: false },
            ], { subtext: "Xiànzài qí gòngxiǎng dānchē qù dìtiězhàn fēicháng fāngbiàn", speakText: "现在骑共享单车去地铁站非常方便" }),
            makeType(3025, 3, 'Type "QR code payment" in Chinese (汉字 or Pinyin)', ["扫码支付", "saoma zhifu", "sǎomǎ zhīfù"], "扫码支付 (sǎomǎ zhīfù)"),
            makeSpeak(3025, 4, "我可以扫码支付吗？", "Can I pay by scanning a QR code?", ["我可以扫码支付吗", "wo keyi saoma zhifu ma"], { subtext: "Wǒ kěyǐ sǎomǎ zhīfù ma?" }),
            makeMatchPairs(3025, 5, "Match modern Chinese city words", [
              { target: "扫码支付", pronunciation: "sǎomǎ zhīfù", english: "QR code payment" },
              { target: "共享单车", pronunciation: "gòngxiǎng dānchē", english: "Shared bicycle" },
              { target: "外卖", pronunciation: "wàimài", english: "Food delivery" },
              { target: "无线网络", pronunciation: "wúxiàn wǎngluò", english: "Wi-Fi / wireless network" },
            ]),
          ],
        },
        {
          id: 3026,
          unitId: 306,
          title: "Workplace Mandarin",
          topic: "Meetings, project updates, and team collaboration",
          order: 2,
          challenges: [
            makeWordBank(3026, 1, 'Build: "We have a meeting at three this afternoon"', ["今天", "下午", "三点", "我们", "开会"], [{ text: "奶茶", pronunciation: "nǎichá" }], { 今天: "jīntiān", 下午: "xiàwǔ", 三点: "sān diǎn", 我们: "wǒmen", 开会: "kāihuì" }, { speakText: "今天下午三点我们开会" }),
            makeAssist(3026, 2, '"这个项目的进度比计划快多了。"', [
              { text: "This project's progress is much faster than planned.", correct: true },
              { text: "This restaurant's noodles are very salty.", correct: false },
              { text: "The train leaves from platform four.", correct: false },
            ], { subtext: "Zhège xiàngmù de jìndù bǐ jìhuà kuài duō le", speakText: "这个项目的进度比计划快多了" }),
            makeType(3026, 3, 'Type "to have a meeting" in Chinese (汉字 or Pinyin)', ["开会", "kaihui", "kāihuì"], "开会 (kāihuì)"),
            makeSpeak(3026, 4, "祝我们合作愉快", "Wishing us a pleasant collaboration", ["祝我们合作愉快", "zhu women hezuo yukuai"], { subtext: "Zhù wǒmen hézuò yúkuài" }),
            makeMatchPairs(3026, 5, "Match workplace Mandarin terms", [
              { target: "开会", pronunciation: "kāihuì", english: "Have a meeting" },
              { target: "项目进度", pronunciation: "xiàngmù jìndù", english: "Project progress" },
              { target: "效率很高", pronunciation: "xiàolǜ hěn gāo", english: "Very efficient" },
              { target: "合作愉快", pronunciation: "hézuò yúkuài", english: "Pleasure working together" },
            ]),
          ],
        },
        {
          id: 3027,
          unitId: 306,
          title: "Popular Idioms (成语)",
          topic: "Use classic 4-character Mandarin idioms",
          order: 3,
          challenges: [
            makeSelect(3027, 1, 'What does the idiom "一举两得" (yìjǔ liǎngdé) mean?', [
              { text: "Kill two birds with one stone", correct: true },
              { text: "Lose your passport", correct: false },
              { text: "Wait in a long line", correct: false },
            ]),
            makeMatchPairs(3027, 2, "Match famous Chinese idioms (成语)", [
              { target: "一举两得", pronunciation: "yìjǔ liǎngdé", english: "Two birds with one stone" },
              { target: "马马虎虎", pronunciation: "mǎmǎhūhū", english: "So-so / just okay" },
              { target: "半途而废", pronunciation: "bàntú érfèi", english: "Give up halfway" },
              { target: "人山人海", pronunciation: "rénshān rénhǎi", english: "Huge crowd of people" },
            ]),
            makeAssist(3027, 3, '"学语言千万不要半途而废。"', [
              { text: "Never give up halfway when learning a language.", correct: true },
              { text: "Always drink warm tea after dinner.", correct: false },
              { text: "The mountain trail is closed in winter.", correct: false },
            ], { subtext: "Xué yǔyán qiānwàn búyào bàntú érfèi", speakText: "学语言千万不要半途而废" }),
            makeType(3027, 4, 'Type the idiom for "so-so / just okay" in Chinese (汉字 or Pinyin)', ["马马虎虎", "mamahuhu", "mǎmǎhūhū"], "马马虎虎 (mǎmǎhūhū)"),
            makeSpeak(3027, 5, "这样做真是一举两得", "Doing it this way truly kills two birds with one stone", ["这样做真是一举两得", "zheyang zuo zhenshi yiju liangde"], { subtext: "Zhèyàng zuò zhēnshì yìjǔ liǎngdé" }),
          ],
        },
        {
          id: 3028,
          unitId: 306,
          title: "Comparing & Debating",
          topic: "Express balanced viewpoints with 虽然...但是...",
          order: 4,
          challenges: [
            makeWordBank(3028, 1, 'Build: "Although it is difficult, it is very interesting"', ["虽然", "有点难，", "但是", "很有意思"], [{ text: "火车", pronunciation: "huǒchē" }], { 虽然: "suīrán", "有点难，": "yǒudiǎn nán,", 但是: "dànshì", 很有意思: "hěn yǒuyìsi" }, { speakText: "虽然有点难，但是很有意思" }),
            makeAssist(3028, 2, '"我觉得你说得非常有道理。"', [
              { text: "I think what you said makes a lot of sense.", correct: true },
              { text: "I think the weather will rain all weekend.", correct: false },
              { text: "I think we forgot to order dumplings.", correct: false },
            ], { subtext: "Wǒ juéde nǐ shuō de fēicháng yǒu dàolǐ", speakText: "我觉得你说得非常有道理" }),
            makeType(3028, 3, 'Type "makes sense / reasonable" in Chinese (汉字 or Pinyin)', ["有道理", "you daoli", "yǒu dàolǐ", "youdaoli"], "有道理 (yǒu dàolǐ)"),
            makeSpeak(3028, 4, "虽然路有点远，但是风景太美了", "Although the road is a bit far, the scenery is gorgeous", ["虽然路有点远但是风景太美了", "suiran lu youdian yuan danshi fengjing tai mei le"], { subtext: "Suīrán lù yǒudiǎn yuǎn, dànshì fēngjǐng tài měi le" }),
            makeMatchPairs(3028, 5, "Match Mandarin debate connectors", [
              { target: "虽然...但是...", pronunciation: "suīrán... dànshì...", english: "Although... yet..." },
              { target: "有道理", pronunciation: "yǒu dàolǐ", english: "Makes sense" },
              { target: "另一方面", pronunciation: "lìng yì fāngmiàn", english: "On the other hand" },
              { target: "总的来说", pronunciation: "zǒng de lái shuō", english: "Generally speaking" },
            ]),
          ],
        },
        {
          id: 3029,
          unitId: 306,
          title: "Unit 6 B1+ Capstone",
          topic: "Confident B1+ Mandarin fluency",
          order: 5,
          challenges: [
            makeVoiceReply(3029, 1, "你觉得学中文最有意思的地方是什么？", "What do you think is the most interesting part of learning Chinese? — Reply in Mandarin (e.g., '我觉得汉字很有意思' or '我觉得成语很有意思')!", ["汉字", "成语", "很有意思", "太有意思了", "文化", "hanzi", "chengyu", "hen youyisi", "wo juede hen youyisi"], "我觉得成语和文化都很有意思！(Wǒ juéde chéngyǔ hé wénhuà dōu hěn yǒuyìsi!)", { subtext: "Nǐ juéde xué Zhōngwén zuì yǒuyìsi de dìfang shì shénme?", hint: "Say: wo juede hen youyisi" }),
            makeType(3029, 2, 'Type "very efficient" in Chinese (汉字 or Pinyin)', ["效率很高", "xiaolv hen gao", "xiaolu hen gao", "xiàolǜ hěn gāo"], "效率很高 (xiàolǜ hěn gāo)"),
            makeWordBank(3029, 3, 'Build: "Generally speaking, this plan makes sense"', ["总的来说，", "这个计划", "很有道理"], [{ text: "包子", pronunciation: "bāozi" }], { "总的来说，": "zǒng de lái shuō,", 这个计划: "zhège jìhuà", 很有道理: "hěn yǒu dàolǐ" }, { speakText: "总的来说，这个计划很有道理" }),
            makeMatchPairs(3029, 4, "Final B1+ Mandarin mastery match", [
              { target: "扫码支付", pronunciation: "sǎomǎ zhīfù", english: "QR payment" },
              { target: "一举两得", pronunciation: "yìjǔ liǎngdé", english: "Two birds with one stone" },
              { target: "合作愉快", pronunciation: "hézuò yúkuài", english: "Pleasure working together" },
              { target: "有道理", pronunciation: "yǒu dàolǐ", english: "Makes sense" },
            ]),
            makeSpeak(3029, 5, "今天的团队合作效率很高", "Today's team collaboration was very efficient", ["今天的团队合作效率很高", "jintian de tuandui hezuo xiaolv hen gao", "jintian de tuandui hezuo xiaolu hen gao"], { subtext: "Jīntiān de tuánduì hézuò xiàolǜ hěn gāo" }),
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
            makeMatchPairs(4001, 6, "Match each Russian expression to its meaning", [
              { target: "Привет", pronunciation: "privet", english: "Hi / Hello" },
              { target: "Спасибо", pronunciation: "spasibo", english: "Thank you" },
              { target: "Доброе утро", pronunciation: "dobroye utro", english: "Good morning" },
              { target: "Пока", pronunciation: "poka", english: "Goodbye" },
            ]),
            makeVoiceReply(
              4001,
              7,
              "Привет, друг! Как дела сегодня?",
              "Hi friend! How are you today? — Reply in Russian (say 'Хорошо, спасибо' or 'Всё хорошо')!",
              ["хорошо", "хорошо спасибо", "все хорошо", "всё хорошо", "khorosho", "khorosho spasibo", "vsyo khorosho", "horosho"],
              "Хорошо, спасибо! (Khorosho, spasibo!)",
              { subtext: "Privet, drug! Kak dela segodnya?", hint: "Try saying: khorosho spasibo" }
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
        {
          id: 4013,
          unitId: 401,
          title: "Café Sentence Matching & Voice",
          topic: "Match Russian sentences and reply out loud",
          order: 5,
          challenges: [
            makeMatchPairs(4013, 1, "Match the Russian sentences to English", [
              { target: "Я пью чай", pronunciation: "ya pyu chay", english: "I drink tea" },
              { target: "Доброе утро, друг", pronunciation: "dobroye utro, drug", english: "Good morning, friend" },
              { target: "Я люблю кофе", pronunciation: "ya lyublyu kofe", english: "I love coffee" },
              { target: "Как дела?", pronunciation: "kak dela?", english: "How are you?" },
            ]),
            makeVoiceReply(4013, 2, "Что вы хотите пить — чай или кофе?", "What would you like to drink — tea or coffee? — Reply in Russian (e.g. 'Чай, пожалуйста' or 'Я люблю кофе')!", ["чай пожалуйста", "чай", "chay pozhaluysta", "chay", "кофе пожалуйста", "кофе", "kofe pozhaluysta", "я пью чай", "я люблю кофе"], "Чай, пожалуйста! (Chay, pozhaluysta!)", { subtext: "Chto vy khotite pit — chay ili kofe?", hint: "Say: chay pozhaluysta" }),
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
        {
          id: 4014,
          unitId: 402,
          title: "Station Dialogues & Matching",
          topic: "Match travel sentences and answer questions",
          order: 5,
          challenges: [
            makeMatchPairs(4014, 1, "Match the Russian travel sentences", [
              { target: "Где вокзал?", pronunciation: "gde vokzal?", english: "Where is the station?" },
              { target: "Я говорю по-русски", pronunciation: "ya govoryu po-russki", english: "I speak Russian" },
              { target: "Я читаю книгу", pronunciation: "ya chitayu knigu", english: "I am reading a book" },
              { target: "Спасибо за чай", pronunciation: "spasibo za chay", english: "Thank you for the tea" },
            ]),
            makeVoiceReply(4014, 2, "Вы говорите по-русски?", "Do you speak Russian? — Reply in Russian (say 'Да, я говорю по-русски'!) ", ["да я говорю по русски", "да я говорю по-русски", "я говорю по русски", "da ya govoryu po russki", "ya govoryu po russki", "да немного"], "Да, я говорю по-русски! (Da, ya govoryu po-russki!)", { subtext: "Vy govorite po-russki?", hint: "Say: da ya govoryu po russki" }),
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
        {
          id: 4015,
          unitId: 403,
          title: "Weather & Café Conversations",
          topic: "Match everyday sentences and respond by voice",
          order: 5,
          challenges: [
            makeMatchPairs(4015, 1, "Match the Russian weather & café sentences", [
              { target: "Сегодня тепло", pronunciation: "segodnya teplo", english: "Today is warm" },
              { target: "Сколько это стоит?", pronunciation: "skolko eto stoit?", english: "How much does this cost?" },
              { target: "Очень вкусно!", pronunciation: "ochen vkusno!", english: "Very delicious!" },
              { target: "Кофе, пожалуйста", pronunciation: "kofe, pozhaluysta", english: "Coffee, please" },
            ]),
            makeVoiceReply(4015, 2, "Какая погода сегодня — тепло или холодно?", "How is the weather today — warm or cold? — Reply in Russian ('Сегодня тепло' or 'Сегодня холодно')!", ["сегодня тепло", "тепло", "segodnya teplo", "teplo", "сегодня холодно", "холодно", "kholodno"], "Сегодня тепло! (Segodnya teplo!)", { subtext: "Kakaya pogoda segodnya — teplo ili kholodno?", hint: "Say: segodnya teplo" }),
          ],
        },
      ],
    },
    {
      id: 404,
      courseId: 4,
      title: "Unit 4",
      description: "Seasons, Hobbies & Real Conversation: culture, dining, and A2+ fluency",
      accentColor: "bg-amber-500",
      cefrLevel: "A2+",
      cefrOutcome: "After completing Unit 4, you'll reach CEFR A2+ — talking about seasons, music, hobbies, and making weekend plans in Russian.",
      order: 4,
      grammarTip:
        "Use 'Я хочу...' (Ya khochu... — I want...) + infinitive to talk about plans ('Я хочу путешествовать' — I want to travel), and 'Давай...' (Davay... — Let's...) to invite friends!",
      vocab: [
        { term: "весна / лето", pronunciation: "vesna / leto", meaning: "spring / summer" },
        { term: "осень / зима", pronunciation: "osen / zima", meaning: "autumn / winter" },
        { term: "музыка", pronunciation: "muzyka", meaning: "music" },
        { term: "кино", pronunciation: "kino", meaning: "cinema / movie" },
        { term: "вместе", pronunciation: "vmeste", meaning: "together" },
        { term: "путешествовать", pronunciation: "puteshestvovat", meaning: "to travel" },
        { term: "выходные", pronunciation: "vykhodnyye", meaning: "weekend" },
        { term: "давай пойдём", pronunciation: "davay poydyom", meaning: "let's go" },
      ],
      lessons: [
        {
          id: 4016,
          unitId: 404,
          title: "Seasons & Nature",
          topic: "Spring, summer, autumn, and winter",
          order: 1,
          challenges: [
            makeMatchPairs(4016, 1, "Match the Russian seasons", [
              { target: "весна", pronunciation: "vesna", english: "spring" },
              { target: "лето", pronunciation: "leto", english: "summer" },
              { target: "осень", pronunciation: "osen", english: "autumn" },
              { target: "зима", pronunciation: "zima", english: "winter" },
            ]),
            makeSpeak(4016, 2, "Я люблю тёплое лето", "I love warm summer", ["я люблю теплое лето", "я люблю тёплое лето", "ya lyublyu tyoploye leto"], { subtext: "ya lyublyu tyoploye leto" }),
          ],
        },
        {
          id: 4017,
          unitId: 404,
          title: "Hobbies & Culture",
          topic: "Music, cinema, and books",
          order: 2,
          challenges: [
            makeSelect(4017, 1, 'Which word means "music"?', [
              { text: "музыка", pronunciation: "muzyka", correct: true },
              { text: "кино", pronunciation: "kino", correct: false },
              { text: "зима", pronunciation: "zima", correct: false },
            ]),
            makeVoiceReply(4017, 2, "Что ты любишь делать в выходные?", "What do you like doing on the weekend? — Reply in Russian ('Я люблю музыку', 'Я люблю кино', or 'Я читаю книги')!", ["я люблю музыку", "музыку", "ya lyublyu muzyku", "я люблю кино", "кино", "kino", "читаю книги", "путешествовать"], "Я люблю музыку и кино! (Ya lyublyu muzyku i kino!)", { subtext: "Chto ty lyubish delat v vykhodnyye?", hint: "Try: ya lyublyu muzyku" }),
          ],
        },
        {
          id: 4018,
          unitId: 404,
          title: "Making Plans",
          topic: "Invite friends with Давай пойдём",
          order: 3,
          challenges: [
            makeWordBank(4018, 1, 'Build: "Let\'s go to the cinema together"', ["Давай", "пойдём", "в", "кино", "вместе"], [{ text: "зима", pronunciation: "zima" }], { Давай: "davay", пойдём: "poydyom", в: "v", кино: "kino", вместе: "vmeste" }, { speakText: "Давай пойдём в кино вместе" }),
            makeType(4018, 2, 'Type "together" in Russian (Cyrillic or Latin)', ["вместе", "vmeste"], "вместе (vmeste)"),
          ],
        },
        {
          id: 4019,
          unitId: 404,
          title: "Unit 4 A2+ Capstone",
          topic: "Conversational Russian mastery",
          order: 4,
          challenges: [
            makeMatchPairs(4019, 1, "Match the A2+ Russian sentences", [
              { target: "Я хочу путешествовать", pronunciation: "ya khochu puteshestvovat", english: "I want to travel" },
              { target: "Давай пойдём вместе", pronunciation: "davay poydyom vmeste", english: "Let's go together" },
              { target: "Зимой очень холодно", pronunciation: "zimoy ochen kholodno", english: "In winter it is very cold" },
              { target: "Я люблю русскую музыку", pronunciation: "ya lyublyu russkuyu muzyku", english: "I love Russian music" },
            ]),
            makeVoiceReply(4019, 2, "Давай пойдём пить чай завтра?", "Shall we go drink tea tomorrow? — Reply with 'Да, конечно!' or 'Хорошо, давай!'", ["да конечно", "конечно", "da konechno", "хорошо давай", "давай", "khorosho davay", "да с удовольствием"], "Да, конечно! Давай! (Da, konechno! Davay!)", { subtext: "Davay poydyom pit chay zavtra?", hint: "Say: da konechno" }),
          ],
        },
      ],
    },
    {
      id: 405,
      courseId: 4,
      title: "Unit 5",
      description: "Russian Stories, Opinions & B1 Fluency",
      accentColor: "bg-indigo-500",
      cefrLevel: "B1",
      cefrOutcome: "Express opinions, recount past trips, handle doctor/pharmacy visits, and hold natural B1 Russian conversations.",
      order: 5,
      grammarTip: "Use «Я думаю, что...» (I think that...) and past tense verbs ending in -л / -ла / -ли to tell stories naturally in Russian!",
      vocab: [
        { term: "Я думаю, что...", pronunciation: "ya dumayu, chto...", meaning: "I think that..." },
        { term: "вчера", pronunciation: "vchera", meaning: "yesterday" },
        { term: "отлично", pronunciation: "otlichno", meaning: "excellent / great" },
        { term: "интересный", pronunciation: "interesnyy", meaning: "interesting" },
        { term: "аптека", pronunciation: "apteka", meaning: "pharmacy" },
        { term: "согласен / согласна", pronunciation: "soglasen / soglasna", meaning: "I agree" },
      ],
      lessons: [
        {
          id: 4020,
          unitId: 405,
          title: "Sharing Opinions",
          topic: "Say I think, I agree, and interesting",
          order: 1,
          challenges: [
            makeSelect(4020, 1, 'How do you say "I think that..." in Russian?', [
              { text: "Я думаю, что...", pronunciation: "ya dumayu, chto...", correct: true },
              { text: "Сколько стоит?", pronunciation: "skolko stoit?", correct: false },
              { text: "Где вокзал?", pronunciation: "gde vokzal?", correct: false },
            ]),
            makeMatchPairs(4020, 2, "Match Russian opinion phrases", [
              { target: "Я думаю, что...", pronunciation: "ya dumayu, chto...", english: "I think that..." },
              { target: "Отличная идея!", pronunciation: "otlichnaya ideya!", english: "Great idea!" },
              { target: "Очень интересно", pronunciation: "ochen interesno", english: "Very interesting" },
              { target: "Я согласен", pronunciation: "ya soglasen", english: "I agree" },
            ]),
            makeSpeak(4020, 3, "Я думаю, что это отличная идея", "I think that is a great idea", ["я думаю что это отличная идея", "ya dumayu chto eto otlichnaya ideya"], { subtext: "Ya dumayu, chto eto otlichnaya ideya" }),
          ],
        },
        {
          id: 4021,
          unitId: 405,
          title: "Talking About Yesterday",
          topic: "Past tense verbs (-л / -ла / -ли)",
          order: 2,
          challenges: [
            makeAssist(4021, 1, "Вчера я гулял в парке", [
              { text: "Yesterday I walked in the park", correct: true },
              { text: "Tomorrow I fly home", correct: false },
              { text: "Today I work late", correct: false },
            ], { subtext: "Vchera ya gulyal v parke", speakText: "Вчера я гулял в парке" }),
            makeType(4021, 2, 'Type "yesterday" in Russian (Cyrillic or Latin)', ["вчера", "vchera"], "вчера (vchera)"),
          ],
        },
        {
          id: 4022,
          unitId: 405,
          title: "Health & Everyday Help",
          topic: "Ask for a pharmacy or help politely",
          order: 3,
          challenges: [
            makeSelect(4022, 1, 'What does "аптека" (apteka) mean?', [
              { text: "Pharmacy", correct: true },
              { text: "Airport", correct: false },
              { text: "Bakery", correct: false },
            ]),
            makeWordBank(4022, 2, 'Build: "Where is the nearest pharmacy?"', ["Где", "ближайшая", "аптека?"], [{ text: "чай", pronunciation: "chay" }], { Где: "gde", ближайшая: "blizhayshaya", "аптека?": "apteka?" }, { speakText: "Где ближайшая аптека?" }),
          ],
        },
        {
          id: 4023,
          unitId: 405,
          title: "Markets & Cooking",
          topic: "Fresh berries, homemade cheese, and dinner",
          order: 4,
          challenges: [
            makeMatchPairs(4023, 1, "Match Russian market words", [
              { target: "свежие ягоды", pronunciation: "svezhiye yagody", english: "fresh berries" },
              { target: "домашний сыр", pronunciation: "domashniy syr", english: "homemade cheese" },
              { target: "вкусный ужин", pronunciation: "vkusnyy uzhin", english: "delicious dinner" },
              { target: "тёплые блины", pronunciation: "tyoplyye bliny", english: "warm blini pancakes" },
            ]),
            makeSpeak(4023, 2, "Можно попробовать кусочек сыра?", "May I try a piece of cheese?", ["можно попробовать кусочек сыра", "mozhno poprobovat kusochek syra"], { subtext: "Mozhno poprobovat kusochek syra?" }),
          ],
        },
        {
          id: 4024,
          unitId: 405,
          title: "Unit 5 B1 Capstone",
          topic: "Confident B1 Russian dialogue",
          order: 5,
          challenges: [
            makeVoiceReply(4024, 1, "Что ты делал вчера вечером?", "What did you do last night? — Reply in Russian (e.g., 'Вчера я гулял в парке' or 'Я читал книгу')!", ["вчера я гулял", "я гулял в парке", "я читал книгу", "я пил чай", "vchera ya gulyal", "ya chital knigu", "ya pil chay", "отлично"], "Вчера я гулял в парке и пил чай!", { subtext: "Chto ty delal vchera vecherom?", hint: "Say: ya chital knigu" }),
            makeType(4024, 2, 'Type "excellent / great" in Russian (Cyrillic or Latin)', ["отлично", "otlichno"], "отлично (otlichno)"),
          ],
        },
      ],
    },
    {
      id: 406,
      courseId: 4,
      title: "Unit 6",
      description: "Cinema, Work, Travel & Nuance (B1+)",
      accentColor: "bg-emerald-600",
      cefrLevel: "B1+",
      cefrOutcome: "Discuss Russian films and culture, collaborate on work projects, tell vivid travel stories, and express nuanced opinions",
      order: 6,
      grammarTip: "Use хотя (khotya — 'although') and по-моему (po-moyemu — 'in my opinion') to link nuanced clauses in B1+ Russian, and pair imperfective vs. perfective verbs to show background vs. completed events.",
      vocab: [
        { term: "впечатление", pronunciation: "vpechatleniye", meaning: "Impression" },
        { term: "совещание", pronunciation: "soveshchaniye", meaning: "Meeting / briefing" },
        { term: "срок сдачи", pronunciation: "srok sdachi", meaning: "Deadline" },
        { term: "по-моему", pronunciation: "po-moyemu", meaning: "In my opinion" },
        { term: "хотя", pronunciation: "khotya", meaning: "Although / even though" },
        { term: "выставка", pronunciation: "vystavka", meaning: "Exhibition" },
        { term: "незабываемый", pronunciation: "nezabyvayemyy", meaning: "Unforgettable" },
        { term: "договориться", pronunciation: "dogovoritsya", meaning: "To agree / arrange" },
        { term: "командировка", pronunciation: "komandirovka", meaning: "Business trip" },
        { term: "с другой стороны", pronunciation: "s drugoy storony", meaning: "On the other hand" },
      ],
      lessons: [
        {
          id: 4025,
          unitId: 406,
          title: "Russian Cinema & Arts",
          topic: "Review films, exhibitions, and theater nights",
          order: 1,
          challenges: [
            makeSelect(4025, 1, 'What does "выставка" (vystavka) mean?', [
              { text: "Exhibition", correct: true },
              { text: "Train platform", correct: false },
              { text: "Receipt", correct: false },
            ]),
            makeAssist(4025, 2, '"Этот фильм произвёл на меня сильное впечатление."', [
              { text: "This film made a strong impression on me.", correct: true },
              { text: "This train arrives at platform nine.", correct: false },
              { text: "This cafe serves hot tea and pancakes.", correct: false },
            ], { subtext: "Etot film proizvyol na menya silnoye vpechatleniye", speakText: "Этот фильм произвёл на меня сильное впечатление" }),
            makeType(4025, 3, 'Type "exhibition" in Russian (Cyrillic or Latin)', ["выставка", "vystavka"], "выставка (vystavka)"),
            makeSpeak(4025, 4, "В субботу мы идём на новую выставку в центре", "On Saturday we are going to a new exhibition downtown", ["в субботу мы идем на новую выставку в центре", "в субботу мы идём на новую выставку в центре", "v subbotu my idyom na novuyu vystavku v tsentre"], { subtext: "V subbotu my idyom na novuyu vystavku v tsentre" }),
            makeMatchPairs(4025, 5, "Match Russian cinema & arts terms", [
              { target: "выставка", pronunciation: "vystavka", english: "Exhibition" },
              { target: "впечатление", pronunciation: "vpechatleniye", english: "Impression" },
              { target: "сюжет фильма", pronunciation: "syuzhet filma", english: "Plot of the film" },
              { target: "спектакль", pronunciation: "spektakl", english: "Stage play / performance" },
            ]),
          ],
        },
        {
          id: 4026,
          unitId: 406,
          title: "Work & Projects",
          topic: "Briefings, deadlines, and business trips",
          order: 2,
          challenges: [
            makeWordBank(4026, 1, 'Build: "The meeting starts at ten in the morning"', ["Совещание", "начинается", "в", "десять", "утра"], [{ text: "суп", pronunciation: "sup" }], { Совещание: "soveshchaniye", начинается: "nachinayetsya", в: "v", десять: "desyat", утра: "utra" }, { speakText: "Совещание начинается в десять утра" }),
            makeAssist(4026, 2, '"Нам нужно закончить проект до срока сдачи."', [
              { text: "We need to finish the project before the deadline.", correct: true },
              { text: "We need to buy warm coats before winter.", correct: false },
              { text: "We decided to visit Moscow next summer.", correct: false },
            ], { subtext: "Nam nuzhno zakonchit proyekt do sroka sdachi", speakText: "Нам нужно закончить проект до срока сдачи" }),
            makeType(4026, 3, 'Type "business trip" in Russian (Cyrillic or Latin)', ["командировка", "komandirovka"], "командировка (komandirovka)"),
            makeSpeak(4026, 4, "Давайте договоримся о времени встречи", "Let us agree on a time for the meeting", ["давайте договоримся о времени встречи", "davayte dogovorimsya o vremeni vstrechi"], { subtext: "Davayte dogovorimsya o vremeni vstrechi" }),
            makeMatchPairs(4026, 5, "Match Russian workplace vocabulary", [
              { target: "совещание", pronunciation: "soveshchaniye", english: "Meeting / briefing" },
              { target: "срок сдачи", pronunciation: "srok sdachi", english: "Deadline" },
              { target: "командировка", pronunciation: "komandirovka", english: "Business trip" },
              { target: "договориться", pronunciation: "dogovoritsya", english: "Agree / arrange" },
            ]),
          ],
        },
        {
          id: 4027,
          unitId: 406,
          title: "Travel Stories",
          topic: "Share unforgettable journeys across Russia",
          order: 3,
          challenges: [
            makeSelect(4027, 1, 'What does "незабываемый" (nezabyvayemyy) mean?', [
              { text: "Unforgettable", correct: true },
              { text: "Expensive", correct: false },
              { text: "Delayed", correct: false },
            ]),
            makeAssist(4027, 2, '"Поездка на озеро Байкал была незабываемой!"', [
              { text: "The trip to Lake Baikal was unforgettable!", correct: true },
              { text: "The museum near the river is closed!", correct: false },
              { text: "The night train ticket costs fifty rubles!", correct: false },
            ], { subtext: "Poyezdka na ozero Baykal byla nezabyvayemoy", speakText: "Поездка на озеро Байкал была незабываемой" }),
            makeType(4027, 3, 'Type "unforgettable" in Russian (Cyrillic or Latin)', ["незабываемый", "nezabyvayemyy", "nezabyvaemyy"], "незабываемый (nezabyvayemyy)"),
            makeSpeak(4027, 4, "Мы гуляли по набережной до самого заката", "We strolled along the embankment until sunset", ["мы гуляли по набережной до самого заката", "my gulyali po naberezhnoy do samogo zakata"], { subtext: "My gulyali po naberezhnoy do samogo zakata" }),
            makeWordBank(4027, 5, 'Build: "I took many photos during the trip"', ["Я", "сделал", "много", "фотографий", "в", "поездке"], [{ text: "чай", pronunciation: "chay" }], { Я: "ya", сделал: "sdelal", много: "mnogo", фотографий: "fotografiy", в: "v", поездке: "poyezdke" }, { speakText: "Я сделал много фотографий в поездке" }),
          ],
        },
        {
          id: 4028,
          unitId: 406,
          title: "Expressing Nuance",
          topic: "Balance arguments with хотя and по-моему",
          order: 4,
          challenges: [
            makeWordBank(4028, 1, 'Build: "In my opinion, this idea is great"', ["По-моему,", "эта", "идея", "отличная"], [{ text: "зима", pronunciation: "zima" }], { "По-моему,": "po-moyemu,", эта: "eta", идея: "ideya", отличная: "otlichnaya" }, { speakText: "По-моему, эта идея отличная" }),
            makeAssist(4028, 2, '"Хотя задача сложная, мы обязательно справимся."', [
              { text: "Although the task is difficult, we will definitely manage.", correct: true },
              { text: "Because the store is closed, we will walk home.", correct: false },
              { text: "Whenever it rains, I drink black tea.", correct: false },
            ], { subtext: "Khotya zadacha slozhnaya, my obyazatelno spravimsya", speakText: "Хотя задача сложная, мы обязательно справимся" }),
            makeType(4028, 3, 'Type "in my opinion" in Russian (Cyrillic or Latin)', ["по-моему", "по моему", "po-moyemu", "po moyemu", "pomoemu"], "по-моему (po-moyemu)"),
            makeSpeak(4028, 4, "С другой стороны, у нас ещё есть время", "On the other hand, we still have time", ["с другой стороны у нас еще есть время", "с другой стороны у нас ещё есть время", "s drugoy storony u nas yeshchyo yest vremya"], { subtext: "S drugoy storony, u nas yeshchyo yest vremya" }),
            makeMatchPairs(4028, 5, "Match Russian B1+ nuance connectors", [
              { target: "по-моему", pronunciation: "po-moyemu", english: "In my opinion" },
              { target: "хотя", pronunciation: "khotya", english: "Although" },
              { target: "с другой стороны", pronunciation: "s drugoy storony", english: "On the other hand" },
              { target: "в конце концов", pronunciation: "v kontse kontsov", english: "In the end / after all" },
            ]),
          ],
        },
        {
          id: 4029,
          unitId: 406,
          title: "Unit 6 B1+ Capstone",
          topic: "Nuanced B1+ Russian mastery",
          order: 5,
          challenges: [
            makeVoiceReply(4029, 1, "Какое путешествие было самым незабываемым в твоей жизни?", "Which trip was the most unforgettable in your life? — Reply in Russian (e.g., 'Поездка на Байкал' or 'По-моему, поездка в горы')!", ["поездка", "горы", "море", "байкал", "москва", "по-моему", "отличная", "незабываемая", "poyezdka", "gory", "more", "baikal", "po-moyemu"], "По-моему, поездка к морю была незабываемой!", { subtext: "Kakoye puteshestviye bylo samym nezabyvayemym v tvoyey zhizni?", hint: "Say: Po-moyemu, poyezdka v gory" }),
            makeType(4029, 2, 'Type "although" in Russian (Cyrillic or Latin)', ["хотя", "khotya"], "хотя (khotya)"),
            makeWordBank(4029, 3, 'Build: "Let us agree on the details tomorrow"', ["Давайте", "договоримся", "о", "деталях", "завтра"], [{ text: "театр", pronunciation: "teatr" }], { Давайте: "davayte", договоримся: "dogovorimsya", о: "o", деталях: "detalyakh", завтра: "zavtra" }, { speakText: "Давайте договоримся о деталях завтра" }),
            makeMatchPairs(4029, 4, "Final B1+ Russian mastery match", [
              { target: "впечатление", pronunciation: "vpechatleniye", english: "Impression" },
              { target: "совещание", pronunciation: "soveshchaniye", english: "Meeting / briefing" },
              { target: "незабываемый", pronunciation: "nezabyvayemyy", english: "Unforgettable" },
              { target: "по-моему", pronunciation: "po-moyemu", english: "In my opinion" },
            ]),
            makeSpeak(4029, 5, "Хотя дорога была долгой, путешествие мне очень понравилось", "Although the road was long, I really loved the journey", ["хотя дорога была долгой путешествие мне очень понравилось", "khotya doroga byla dolgoy puteshestviye mne ochen ponravilos"], { subtext: "Khotya doroga byla dolgoy, puteshestviye mne ochen ponravilos" }),
          ],
        },
      ],
    },
  ],
};

// ---------- Lesson Depth Enrichment (Guarantees 10–12 varied challenges per lesson) ----------

function cleanAnswerVariants(term: string, pronunciation?: string): string[] {
  const variants = new Set<string>();
  const add = (raw?: string) => {
    if (!raw) return;
    const trimmed = raw.trim();
    if (!trimmed) return;
    variants.add(trimmed);
    const noParens = trimmed.replace(/\([^)]*\)/g, "").trim();
    if (noParens) variants.add(noParens);
    const stripped = noParens
      .replace(/[¡!¿?.,。？！、«»"'…]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (stripped) variants.add(stripped);
  };
  add(term);
  add(pronunciation);
  // If meaning/term has slash alternatives like "a / b", include each side
  if (term.includes("/")) {
    term.split("/").forEach((part) => add(part));
  }
  return Array.from(variants);
}

function enrichCourseLessons(course: Course): Course {
  const MIN_CHALLENGES_UNIT_1 = 11;
  const MIN_CHALLENGES_PER_LESSON = 10;
  const langLabel =
    course.code === "es"
      ? "Venezuelan Spanish"
      : course.code === "jp"
        ? "Japanese (Kana or Romaji)"
        : course.code === "cn"
          ? "Chinese (汉字 or Pinyin)"
          : "Russian (Cyrillic or Latin)";

  const units = course.units.map((unit) => {
    const vocab = unit.vocab;
    if (vocab.length < 3) return unit;
    const minTarget = unit.order === 1 ? MIN_CHALLENGES_UNIT_1 : MIN_CHALLENGES_PER_LESSON;

    const lessons = unit.lessons.map((lesson) => {
      const handcraftedExtras = UNIT1_LESSON_EXPANSIONS[lesson.id] ?? [];
      const baseChallenges: Challenge[] = [
        ...lesson.challenges,
        ...handcraftedExtras,
      ].map((ch, i) => ({ ...ch, order: i + 1 }));

      if (baseChallenges.length >= minTarget) {
        return {
          ...lesson,
          challenges: baseChallenges,
        };
      }

      const existingTexts = new Set(
        baseChallenges.map((ch) => ch.question.toLowerCase())
      );
      const extras: Challenge[] = [];
      let extraIdx = 0;

      const pickVocab = (offset: number): VocabEntry =>
        vocab[(lesson.order * 2 + offset) % vocab.length];

      const makeDetId = () => 900000 + lesson.id * 15 + extraIdx;
      const makeDetOptId = (optIdx: number) =>
        9500000 + lesson.id * 120 + extraIdx * 10 + optIdx;

      const hasType = (t: ChallengeType) =>
        baseChallenges.some((c) => c.type === t) ||
        extras.some((c) => c.type === t);

      // 1. Add a MATCH_PAIRS rapid vocab match if lesson lacks one
      if (
        baseChallenges.length + extras.length < minTarget &&
        !hasType("MATCH_PAIRS") &&
        vocab.length >= 4
      ) {
        const start = (lesson.order - 1) % vocab.length;
        const chosen: VocabEntry[] = [];
        for (let i = 0; i < 4; i++) {
          chosen.push(vocab[(start + i) % vocab.length]);
        }
        const cid = makeDetId();
        extras.push({
          id: cid,
          lessonId: lesson.id,
          type: "MATCH_PAIRS",
          question: `Match key ${unit.title} expressions`,
          order: baseChallenges.length + extras.length + 1,
          matchPairs: chosen.map((v, idx) => ({
            id: `${cid}-p${idx}`,
            target: v.term,
            pronunciation: v.pronunciation,
            english: v.meaning,
          })),
          challengeOptions: [],
        });
        extraIdx++;
      }

      // 2. Add a SPEAK pronunciation drill if lesson lacks one
      if (
        baseChallenges.length + extras.length < minTarget &&
        !hasType("SPEAK")
      ) {
        const v = pickVocab(0);
        const cid = makeDetId();
        extras.push({
          id: cid,
          lessonId: lesson.id,
          type: "SPEAK",
          question: v.term,
          questionSubtext: v.pronunciation ?? null,
          speakText: v.term,
          speakAudioSrc: v.audioSrc ?? null,
          order: baseChallenges.length + extras.length + 1,
          acceptedAnswers: cleanAnswerVariants(v.term, v.pronunciation),
          displayAnswer: v.pronunciation
            ? `${v.term} (${v.pronunciation})`
            : v.term,
          hint: v.meaning,
          challengeOptions: [],
        });
        extraIdx++;
      }

      // 3. Fill remaining slots up to minTarget with 5 varied exercise templates
      let cursor = 1;
      let guard = 0;
      while (
        baseChallenges.length + extras.length < minTarget &&
        guard < 40
      ) {
        guard++;
        const v = pickVocab(cursor++);
        const slot = (guard - 1) % 5;
        const cid = makeDetId();

        if (slot === 0) {
          // Listening ASSIST challenge (target -> English)
          const q = `"${v.term}"`;
          if (existingTexts.has(q.toLowerCase())) continue;
          existingTexts.add(q.toLowerCase());
          const d1 = vocab[(vocab.indexOf(v) + 1) % vocab.length];
          const d2 = vocab[(vocab.indexOf(v) + 2) % vocab.length];
          const rawOpts = [
            { text: v.meaning, correct: true },
            { text: d1.meaning, correct: false },
            { text: d2.meaning, correct: false },
          ];
          const shift = (lesson.id + extraIdx) % 3;
          const rotated = rawOpts.map((_, i) => rawOpts[(i + shift) % 3]);
          extras.push({
            id: cid,
            lessonId: lesson.id,
            type: "ASSIST",
            question: q,
            questionSubtext: v.pronunciation ?? null,
            speakText: v.term,
            speakAudioSrc: v.audioSrc ?? null,
            order: baseChallenges.length + extras.length + 1,
            challengeOptions: rotated.map((opt, oi) => ({
              id: makeDetOptId(oi),
              challengeId: cid,
              text: opt.text,
              pronunciation: null,
              correct: opt.correct,
              imageSrc: null,
              audioSrc: null,
            })),
          });
          extraIdx++;
        } else if (slot === 1) {
          // Active TYPE recall challenge
          const q = `Type "${v.meaning}" in ${langLabel}`;
          if (existingTexts.has(q.toLowerCase())) continue;
          existingTexts.add(q.toLowerCase());
          extras.push({
            id: cid,
            lessonId: lesson.id,
            type: "TYPE",
            question: q,
            questionSubtext: null,
            speakText: null,
            order: baseChallenges.length + extras.length + 1,
            acceptedAnswers: cleanAnswerVariants(v.term, v.pronunciation),
            displayAnswer: v.pronunciation
              ? `${v.term} (${v.pronunciation})`
              : v.term,
            hint: v.pronunciation
              ? `Starts with "${v.pronunciation.slice(0, 3)}..."`
              : `Starts with "${v.term.slice(0, 3)}..."`,
            challengeOptions: [],
          });
          extraIdx++;
        } else if (slot === 2) {
          // Target-phrase SELECT recognition challenge (English -> target)
          const q = `Which expression means "${v.meaning}"?`;
          if (existingTexts.has(q.toLowerCase())) continue;
          existingTexts.add(q.toLowerCase());
          const d1 = vocab[(vocab.indexOf(v) + 2) % vocab.length];
          const d2 = vocab[(vocab.indexOf(v) + 3) % vocab.length];
          const rawOpts = [
            { text: v.term, pronunciation: v.pronunciation ?? null, correct: true },
            { text: d1.term, pronunciation: d1.pronunciation ?? null, correct: false },
            { text: d2.term, pronunciation: d2.pronunciation ?? null, correct: false },
          ];
          const shift = (lesson.id + extraIdx + 1) % 3;
          const rotated = rawOpts.map((_, i) => rawOpts[(i + shift) % 3]);
          extras.push({
            id: cid,
            lessonId: lesson.id,
            type: "SELECT",
            question: q,
            order: baseChallenges.length + extras.length + 1,
            challengeOptions: rotated.map((opt, oi) => ({
              id: makeDetOptId(oi),
              challengeId: cid,
              text: opt.text,
              pronunciation: opt.pronunciation,
              correct: opt.correct,
              imageSrc: null,
              audioSrc: null,
            })),
          });
          extraIdx++;
        } else if (slot === 3) {
          // Spoken pronunciation drill on a fresh vocab entry
          const speakKey = `speak:${v.term.toLowerCase()}`;
          if (
            existingTexts.has(v.term.toLowerCase()) ||
            existingTexts.has(speakKey)
          ) {
            continue;
          }
          existingTexts.add(speakKey);
          extras.push({
            id: cid,
            lessonId: lesson.id,
            type: "SPEAK",
            question: v.term,
            questionSubtext: v.pronunciation ?? null,
            speakText: v.term,
            speakAudioSrc: v.audioSrc ?? null,
            order: baseChallenges.length + extras.length + 1,
            acceptedAnswers: cleanAnswerVariants(v.term, v.pronunciation),
            displayAnswer: v.pronunciation
              ? `${v.term} (${v.pronunciation})`
              : v.term,
            hint: v.meaning,
            challengeOptions: [],
          });
          extraIdx++;
        } else {
          // Meaning recognition SELECT challenge (target -> English)
          const q = `What does "${v.term}" mean?`;
          if (existingTexts.has(q.toLowerCase())) continue;
          existingTexts.add(q.toLowerCase());
          const d1 = vocab[(vocab.indexOf(v) + 1) % vocab.length];
          const d2 = vocab[(vocab.indexOf(v) + 3) % vocab.length];
          const rawOpts = [
            { text: v.meaning, correct: true },
            { text: d1.meaning, correct: false },
            { text: d2.meaning, correct: false },
          ];
          const shift = (lesson.id + extraIdx + 2) % 3;
          const rotated = rawOpts.map((_, i) => rawOpts[(i + shift) % 3]);
          extras.push({
            id: cid,
            lessonId: lesson.id,
            type: "SELECT",
            question: q,
            questionSubtext: v.pronunciation ?? null,
            speakText: v.term,
            order: baseChallenges.length + extras.length + 1,
            challengeOptions: rotated.map((opt, oi) => ({
              id: makeDetOptId(oi),
              challengeId: cid,
              text: opt.text,
              pronunciation: null,
              correct: opt.correct,
              imageSrc: null,
              audioSrc: null,
            })),
          });
          extraIdx++;
        }
      }

      return {
        ...lesson,
        challenges: [...baseChallenges, ...extras],
      };
    });

    return {
      ...unit,
      lessons,
    };
  });

  return {
    ...course,
    units,
  };
}

export const CURRICULUM: Course[] = [
  enrichCourseLessons(venezuelanSpanishCourse),
  enrichCourseLessons(japaneseCourse),
  enrichCourseLessons(chineseCourse),
  enrichCourseLessons(russianCourse),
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

  // Prioritize harder challenge types first: VOICE_REPLY -> TYPE -> SPEAK -> MATCH_PAIRS -> WORD_BANK -> ASSIST -> SELECT
  const priorityOrder: Record<ChallengeType, number> = {
    VOICE_REPLY: 0,
    TYPE: 1,
    SPEAK: 2,
    MATCH_PAIRS: 3,
    WORD_BANK: 4,
    ASSIST: 5,
    SELECT: 6,
  };

  const sortedEarlier = [...earlierChallenges].sort(
    (a, b) => priorityOrder[a.type] - priorityOrder[b.type]
  );

  const targetCount = Math.min(10, Math.max(finalLesson.challenges.length, 10));
  for (const ch of sortedEarlier) {
    if (picked.length >= targetCount) break;
    if (!pickedIds.has(ch.id)) {
      picked.push(ch);
      pickedIds.add(ch.id);
    }
  }

  return picked;
}

/**
 * Builds a harder, no-hints "Ace a Lesson" challenge set for any lesson:
 * - Strips hints & pronunciation transliteration aids across all challenges
 * - Upgrades easy multiple-choice SELECT items into active TYPE recall
 * - Adds an extra distractor tile to WORD_BANK challenges
 * - Orders hardest recall exercises cleanly (up to 10 challenges per Ace run)
 */
export function buildAceLessonChallenges(lesson: Lesson, unit?: Unit): Challenge[] {
  const transformed: Challenge[] = lesson.challenges.map((ch, idx) => {
    if (ch.type === "SELECT") {
      const correctOpt = ch.challengeOptions.find((o) => o.correct);
      const wordCount = correctOpt ? correctOpt.text.trim().split(/\s+/).length : 99;
      if (correctOpt && wordCount <= 4) {
        // Upgrade multiple choice into strict typed recall with zero hints
        const accepted = cleanAnswerVariants(
          correctOpt.text,
          correctOpt.pronunciation ?? undefined
        );
        return {
          ...ch,
          type: "TYPE",
          question: ch.question
            .replace(/^Which (one|phrase|expression) /i, "Type what ")
            .replace(/^What does /i, "Type what "),
          questionSubtext: null,
          hint: undefined,
          acceptedAnswers: accepted,
          displayAnswer: correctOpt.pronunciation
            ? `${correctOpt.text} (${correctOpt.pronunciation})`
            : correctOpt.text,
          challengeOptions: [],
        };
      }
      return {
        ...ch,
        questionSubtext: null,
        hint: undefined,
        challengeOptions: ch.challengeOptions.map((o) => ({
          ...o,
          pronunciation: null,
        })),
      };
    }

    if (ch.type === "ASSIST") {
      return {
        ...ch,
        questionSubtext: null,
        hint: undefined,
        challengeOptions: ch.challengeOptions.map((o) => ({
          ...o,
          pronunciation: null,
        })),
      };
    }

    if (ch.type === "WORD_BANK") {
      const strippedBank = (ch.wordBank ?? []).map((item) => ({
        text: item.text,
      }));
      // Add an extra distractor from unit vocab if available
      const extraVocab = unit?.vocab[(lesson.order + idx) % Math.max(1, unit.vocab.length)];
      if (
        extraVocab &&
        extraVocab.term.split(/\s+/).length === 1 &&
        !strippedBank.some((b) => b.text === extraVocab.term)
      ) {
        strippedBank.push({ text: extraVocab.term });
      }
      return {
        ...ch,
        questionSubtext: null,
        hint: undefined,
        wordBank: strippedBank,
      };
    }

    if (ch.type === "MATCH_PAIRS") {
      return {
        ...ch,
        questionSubtext: null,
        hint: undefined,
        matchPairs: (ch.matchPairs ?? []).map((p) => ({
          ...p,
          pronunciation: undefined,
        })),
      };
    }

    if (ch.type === "SPEAK") {
      return {
        ...ch,
        // Hide transliteration subtext in Ace Mode so learner reads native script or listens
        questionSubtext: null,
      };
    }

    if (ch.type === "VOICE_REPLY") {
      return {
        ...ch,
        questionSubtext: null,
        hint: undefined,
      };
    }

    // TYPE
    return {
      ...ch,
      questionSubtext: null,
      hint: undefined,
    };
  });

  // Sort hardest active-recall exercises first while keeping deterministic order
  const acePriority: Record<ChallengeType, number> = {
    TYPE: 0,
    WORD_BANK: 1,
    VOICE_REPLY: 2,
    SPEAK: 3,
    MATCH_PAIRS: 4,
    ASSIST: 5,
    SELECT: 6,
  };

  return transformed
    .map((ch, idx) => ({ ch, idx }))
    .sort(
      (a, b) => acePriority[a.ch.type] - acePriority[b.ch.type] || a.idx - b.idx
    )
    .slice(0, 10)
    .map(({ ch }) => ch);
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

import type { Challenge, ChallengeOption } from "./curriculum";

interface OptionDraft {
  text: string;
  pronunciation?: string;
  correct: boolean;
  imageSrc?: string | null;
  audioSrc?: string | null;
}

class ExpansionBuilder {
  private lessonId: number;
  private idx = 0;
  public readonly list: Challenge[] = [];

  constructor(lessonId: number) {
    this.lessonId = lessonId;
  }

  private nextId(): number {
    return 700000 + this.lessonId * 30 + this.idx++;
  }

  private optId(cIdx: number, optIdx: number): number {
    return 7500000 + this.lessonId * 150 + cIdx * 10 + optIdx;
  }

  select(question: string, options: OptionDraft[]): this {
    const cIdx = this.idx;
    const challengeId = this.nextId();
    const mapped: ChallengeOption[] = options.map((opt, oi) => ({
      id: this.optId(cIdx, oi),
      challengeId,
      text: opt.text,
      pronunciation: opt.pronunciation ?? null,
      correct: opt.correct,
      imageSrc: opt.imageSrc ?? null,
      audioSrc: opt.audioSrc ?? null,
    }));
    this.list.push({
      id: challengeId,
      lessonId: this.lessonId,
      type: "SELECT",
      question,
      order: 100 + cIdx,
      challengeOptions: mapped,
    });
    return this;
  }

  assist(
    prompt: string,
    options: OptionDraft[],
    meta?: { subtext?: string; speakText?: string; speakAudioSrc?: string }
  ): this {
    const cIdx = this.idx;
    const challengeId = this.nextId();
    const mapped: ChallengeOption[] = options.map((opt, oi) => ({
      id: this.optId(cIdx, oi),
      challengeId,
      text: opt.text,
      pronunciation: opt.pronunciation ?? null,
      correct: opt.correct,
      imageSrc: null,
      audioSrc: opt.audioSrc ?? null,
    }));
    this.list.push({
      id: challengeId,
      lessonId: this.lessonId,
      type: "ASSIST",
      question: prompt,
      questionSubtext: meta?.subtext ?? null,
      speakText: meta?.speakText ?? prompt.replace(/"/g, ""),
      speakAudioSrc: meta?.speakAudioSrc ?? null,
      order: 100 + cIdx,
      challengeOptions: mapped,
    });
    return this;
  }

  wordBank(
    question: string,
    correctTokens: string[],
    distractors: { text: string; pronunciation?: string }[],
    tokenPronunciations?: Record<string, string>,
    meta?: { subtext?: string; speakText?: string; displayAnswer?: string }
  ): this {
    const cIdx = this.idx;
    const challengeId = this.nextId();
    const bank: { text: string; pronunciation?: string }[] = [
      ...correctTokens.map((t) => ({
        text: t,
        pronunciation: tokenPronunciations?.[t],
      })),
      ...distractors,
    ];
    const seeded = bank
      .map((item, i) => ({
        item,
        weight: ((i * 37 + challengeId * 17) % 29) + (i % 3),
      }))
      .sort((a, b) => a.weight - b.weight)
      .map((e) => e.item);

    this.list.push({
      id: challengeId,
      lessonId: this.lessonId,
      type: "WORD_BANK",
      question,
      questionSubtext: meta?.subtext ?? null,
      speakText: meta?.speakText ?? null,
      order: 100 + cIdx,
      wordBank: seeded,
      correctTokens,
      displayAnswer: meta?.displayAnswer ?? correctTokens.join(" "),
      challengeOptions: [],
    });
    return this;
  }

  type(
    question: string,
    acceptedAnswers: string[],
    displayAnswer: string,
    meta?: { subtext?: string; speakText?: string; hint?: string }
  ): this {
    const cIdx = this.idx;
    const challengeId = this.nextId();
    this.list.push({
      id: challengeId,
      lessonId: this.lessonId,
      type: "TYPE",
      question,
      questionSubtext: meta?.subtext ?? null,
      speakText: meta?.speakText ?? null,
      order: 100 + cIdx,
      acceptedAnswers,
      displayAnswer,
      hint: meta?.hint,
      challengeOptions: [],
    });
    return this;
  }

  speak(
    targetPhrase: string,
    englishMeaning: string,
    acceptedAnswers: string[],
    meta?: { subtext?: string; speakAudioSrc?: string }
  ): this {
    const cIdx = this.idx;
    const challengeId = this.nextId();
    this.list.push({
      id: challengeId,
      lessonId: this.lessonId,
      type: "SPEAK",
      question: targetPhrase,
      questionSubtext: meta?.subtext ?? null,
      speakText: targetPhrase,
      speakAudioSrc: meta?.speakAudioSrc ?? null,
      order: 100 + cIdx,
      acceptedAnswers,
      displayAnswer: meta?.subtext ? `${targetPhrase} (${meta.subtext})` : targetPhrase,
      hint: englishMeaning,
      challengeOptions: [],
    });
    return this;
  }

  matchPairs(
    question: string,
    pairs: { target: string; pronunciation?: string; english: string }[]
  ): this {
    const cIdx = this.idx;
    const challengeId = this.nextId();
    this.list.push({
      id: challengeId,
      lessonId: this.lessonId,
      type: "MATCH_PAIRS",
      question,
      order: 100 + cIdx,
      matchPairs: pairs.map((p, pi) => ({
        id: `${challengeId}-p${pi}`,
        ...p,
      })),
      challengeOptions: [],
    });
    return this;
  }

  voiceReply(
    speakerQuestion: string,
    replyPromptEnglish: string,
    acceptedAnswers: string[],
    sampleReply: string,
    meta?: { subtext?: string; hint?: string }
  ): this {
    const cIdx = this.idx;
    const challengeId = this.nextId();
    this.list.push({
      id: challengeId,
      lessonId: this.lessonId,
      type: "VOICE_REPLY",
      question: speakerQuestion,
      questionSubtext: meta?.subtext ?? null,
      speakText: speakerQuestion,
      order: 100 + cIdx,
      replyPromptEnglish,
      acceptedAnswers,
      sampleReply,
      displayAnswer: sampleReply,
      hint: meta?.hint,
      challengeOptions: [],
    });
    return this;
  }
}

/**
 * Hand-crafted expansions for ALL 20 Unit 1 lessons across Venezuelan Spanish,
 * Japanese, Chinese, and Russian so every Unit 1 lesson delivers 11–12 rich,
 * progressive exercises without shifting any existing challenge IDs.
 */
export const UNIT1_LESSON_EXPANSIONS: Record<number, Challenge[]> = {
  // =========================================================================
  // VENEZUELAN SPANISH — UNIT 1 (Lessons 1001, 1002, 1003, 1004, 1021)
  // =========================================================================
  1001: new ExpansionBuilder(1001)
    .assist(
      "¡Buenas tardes, pana!",
      [
        { text: "Good afternoon, buddy!", correct: true },
        { text: "Good night, friend!", correct: false },
        { text: "See you next week!", correct: false },
      ],
      { speakText: "¡Buenas tardes, pana!" }
    )
    .select('How do you warmly say "Good evening / Good night" in Spanish?', [
      { text: "Buenas noches", correct: true },
      { text: "Buenos días", correct: false },
      { text: "Hasta luego", correct: false },
    ])
    .wordBank(
      'Build: "Everything is great today"',
      ["Todo", "chévere", "hoy"],
      [{ text: "chao" }, { text: "noche" }],
      undefined,
      { speakText: "Todo chévere hoy", displayAnswer: "Todo chévere hoy" }
    )
    .type(
      'Type the friendly Venezuelan greeting "Hey there!"',
      ["epale", "épale", "¡épale!", "!epale!"],
      "¡Épale!",
      { hint: "Starts with É..." }
    ).list,

  1002: new ExpansionBuilder(1002)
    .wordBank(
      'Build: "My friend is very cool"',
      ["Mi", "pana", "es", "muy", "chévere"],
      [{ text: "buenas" }, { text: "adiós" }],
      undefined,
      { speakText: "Mi pana es muy chévere", displayAnswer: "Mi pana es muy chévere" }
    )
    .assist(
      "Ella es mi amiga y mi pana.",
      [
        { text: "She is my friend and my buddy.", correct: true },
        { text: "He is my teacher from Caracas.", correct: false },
        { text: "They are eating arepas.", correct: false },
      ],
      { speakText: "Ella es mi amiga y mi pana." }
    )
    .select('How do you refer to "a young guy" in Venezuelan Spanish?', [
      { text: "un chamo", correct: true },
      { text: "una chama", correct: false },
      { text: "una mujer", correct: false },
    ])
    .matchPairs("Match Venezuelan people words to English", [
      { target: "el pana", english: "close friend / buddy" },
      { target: "el chamo", english: "guy / young man" },
      { target: "la chama", english: "girl / young woman" },
      { target: "el hombre", english: "the man" },
    ])
    .speak(
      "Mi pana es muy chévere",
      "My buddy is very cool",
      ["mi pana es muy chevere", "mi pana es muy chévere", "mi pana es chevere"]
    )
    .voiceReply(
      "¡Épale! ¿Quién es ese chamo?",
      "Hey! Who is that guy? — Reply in Spanish (say 'Es mi pana' or 'Es mi amigo')!",
      ["es mi pana", "mi pana", "es mi amigo", "mi amigo", "un pana"],
      "¡Es mi pana!",
      { hint: "Try saying: Es mi pana" }
    ).list,

  1003: new ExpansionBuilder(1003)
    .select('Someone says "¡Muchas gracias!" — how do Venezuelans warmly reply?', [
      { text: "¡A la orden!", correct: true },
      { text: "¿Qué más?", correct: false },
      { text: "Buenas noches", correct: false },
    ])
    .assist(
      "Con permiso, voy pasando.",
      [
        { text: "Excuse me, I'm coming through.", correct: true },
        { text: "Thank you, see you tomorrow.", correct: false },
        { text: "Good morning, how are you?", correct: false },
      ],
      { speakText: "Con permiso, voy pasando." }
    )
    .wordBank(
      'Build: "Thank you very much, you\'re welcome"',
      ["Muchas", "gracias,", "a", "la", "orden"],
      [{ text: "chamo" }, { text: "tarde" }],
      undefined,
      { speakText: "Muchas gracias, a la orden", displayAnswer: "Muchas gracias, a la orden" }
    )
    .select('Which phrase means "Please" in Spanish?', [
      { text: "Por favor", correct: true },
      { text: "Con permiso", correct: false },
      { text: "A la orden", correct: false },
    ])
    .matchPairs("Match polite Venezuelan expressions", [
      { target: "A la orden", english: "You're welcome / Happy to help" },
      { target: "Con permiso", english: "Excuse me (passing by)" },
      { target: "Por favor", english: "Please" },
      { target: "Muchas gracias", english: "Thank you very much" },
    ])
    .speak(
      "Muchas gracias, a la orden",
      "Thank you very much, happy to help",
      ["muchas gracias a la orden", "a la orden", "muchas gracias"]
    )
    .voiceReply(
      "¡Muchas gracias por tu ayuda, pana!",
      "Thank you so much for your help, buddy! — Reply politely in Venezuelan Spanish (say 'A la orden' or 'De nada')!",
      ["a la orden", "siempre a la orden", "de nada", "con mucho gusto", "a la orden pana"],
      "¡Siempre a la orden, pana!",
      { hint: "Try saying: A la orden" }
    ).list,

  1004: new ExpansionBuilder(1004)
    .select('How do you say "See you later!" casually in Venezuela?', [
      { text: "¡Nos vemos luego!", correct: true },
      { text: "Con permiso", correct: false },
      { text: "Buenos días", correct: false },
    ])
    .assist(
      "¡Chao, pana! ¡Que te vaya chévere!",
      [
        { text: "Bye, buddy! Hope it goes great for you!", correct: true },
        { text: "Hello friend, where is the coffee?", correct: false },
        { text: "Excuse me, what time is it?", correct: false },
      ],
      { speakText: "¡Chao, pana! ¡Que te vaya chévere!" }
    )
    .wordBank(
      'Build: "Good morning, how is everything?"',
      ["Buenos", "días,", "¿cómo", "está", "todo?"],
      [{ text: "chao" }, { text: "noche" }],
      undefined,
      { speakText: "Buenos días, ¿cómo está todo?", displayAnswer: "Buenos días, ¿cómo está todo?" }
    )
    .type(
      'Type "Thank you" in Spanish',
      ["gracias", "muchas gracias"],
      "Gracias",
      { hint: "g-r-a-c-i-a-s" }
    )
    .matchPairs("Match the Unit 1 conversation phrases", [
      { target: "¡Épale, pana!", english: "Hey, buddy!" },
      { target: "Todo chévere", english: "All good / Everything's great" },
      { target: "Con permiso", english: "Excuse me" },
      { target: "¡Nos vemos!", english: "See you!" },
    ])
    .assist(
      "¿Todo bien por allá, chamo?",
      [
        { text: "Is everything good over there, buddy?", correct: true },
        { text: "Do you want coffee with milk?", correct: false },
        { text: "Where does the bus stop?", correct: false },
      ],
      { speakText: "¿Todo bien por allá, chamo?" }
    )
    .voiceReply(
      "¡Chao, pana! ¡Nos vemos mañana!",
      "Bye, buddy! See you tomorrow! — Say goodbye warmly in Spanish (e.g. 'Chao, nos vemos' or 'Hasta mañana')!",
      ["chao", "chao nos vemos", "nos vemos", "hasta manana", "hasta mañana", "chao pana", "nos vemos manana", "nos vemos mañana"],
      "¡Chao, pana! ¡Hasta mañana!",
      { hint: "Try saying: Chao, nos vemos" }
    ).list,

  1021: new ExpansionBuilder(1021)
    .assist(
      "Me llamo Carlos y soy de Maracaibo.",
      [
        { text: "My name is Carlos and I am from Maracaibo.", correct: true },
        { text: "I live with my friend in Mérida.", correct: false },
        { text: "Nice to meet you, good evening.", correct: false },
      ],
      { speakText: "Me llamo Carlos y soy de Maracaibo." }
    )
    .select('How do you say "Nice to meet you!" when introduced to someone?', [
      { text: "¡Mucho gusto!", correct: true },
      { text: "¡A la orden!", correct: false },
      { text: "¿Qué más?", correct: false },
    ])
    .wordBank(
      'Build: "Where are you from, friend?"',
      ["¿De", "dónde", "eres,", "pana?"],
      [{ text: "llamo" }, { text: "chao" }],
      undefined,
      { speakText: "¿De dónde eres, pana?", displayAnswer: "¿De dónde eres, pana?" }
    )
    .type(
      'Type "Nice to meet you" in Spanish',
      ["mucho gusto", "¡mucho gusto!"],
      "Mucho gusto",
      { hint: "Mucho ..." }
    )
    .select('Which sentence means "I live in Caracas"?', [
      { text: "Vivo en Caracas.", correct: true },
      { text: "Voy a Caracas.", correct: false },
      { text: "Hablo español.", correct: false },
    ])
    .speak(
      "Mucho gusto, soy de Caracas",
      "Nice to meet you, I am from Caracas",
      ["mucho gusto soy de caracas", "mucho gusto", "soy de caracas"]
    )
    .assist(
      "¡Qué chévere conocerte! Bienvenido a Venezuela.",
      [
        { text: "So cool to meet you! Welcome to Venezuela.", correct: true },
        { text: "Excuse me, where is the airport?", correct: false },
        { text: "Good night, see you next month.", correct: false },
      ],
      { speakText: "¡Qué chévere conocerte! Bienvenido a Venezuela." }
    ).list,

  // =========================================================================
  // JAPANESE — UNIT 1 (Lessons 2001, 2002, 2003, 2004, 2013)
  // =========================================================================
  2001: new ExpansionBuilder(2001)
    .select('Which phrase means "Good evening" in Japanese?', [
      { text: "こんばんは", pronunciation: "konbanwa", correct: true },
      { text: "おはよう", pronunciation: "ohayou", correct: false },
      { text: "さようなら", pronunciation: "sayounara", correct: false },
    ])
    .assist(
      "おやすみなさい",
      [
        { text: "Good night", correct: true },
        { text: "Good morning", correct: false },
        { text: "Thank you very much", correct: false },
      ],
      { subtext: "oyasuminasai", speakText: "おやすみなさい" }
    )
    .wordBank(
      'Build: "Good morning!" (polite)',
      ["おはよう", "ございます"],
      [
        { text: "さようなら", pronunciation: "sayounara" },
        { text: "みず", pronunciation: "mizu" },
      ],
      { おはよう: "ohayou", ございます: "gozaimasu" },
      { speakText: "おはようございます", displayAnswer: "おはよう ございます (ohayou gozaimasu)" }
    )
    .type(
      'Type "Thank you" in Japanese (Kana or Romaji)',
      ["ありがとう", "arigatou", "arigato"],
      "ありがとう (arigatou)",
      { hint: "arigatou" }
    )
    .assist(
      "また あした！",
      [
        { text: "See you tomorrow!", correct: true },
        { text: "Excuse me!", correct: false },
        { text: "Nice to meet you!", correct: false },
      ],
      { subtext: "mata ashita!", speakText: "またあした" }
    ).list,

  2002: new ExpansionBuilder(2002)
    .select('Which word means "boy" in Japanese?', [
      { text: "おとこのこ", pronunciation: "otokonoko", correct: true, imageSrc: "/boy.svg" },
      { text: "おんなのこ", pronunciation: "onnanoko", correct: false, imageSrc: "/girl.svg" },
      { text: "せんせい", pronunciation: "sensei", correct: false, imageSrc: "/man.svg" },
    ])
    .assist(
      "ともだち は やさしい です。",
      [
        { text: "My friend is kind.", correct: true },
        { text: "The teacher drinks green tea.", correct: false },
        { text: "The boy eats sushi.", correct: false },
      ],
      { subtext: "tomodachi wa yasashii desu", speakText: "ともだちはやさしいです" }
    )
    .wordBank(
      'Build: "This is my friend"',
      ["こちら", "は", "ともだち", "です"],
      [
        { text: "おちゃ", pronunciation: "ocha" },
        { text: "を", pronunciation: "wo" },
      ],
      { こちら: "kochira", は: "wa", ともだち: "tomodachi", です: "desu" },
      { speakText: "こちらはともだちです", displayAnswer: "こちら は ともだち です" }
    )
    .select('Which word means "student" in Japanese?', [
      { text: "がくせい", pronunciation: "gakusei", correct: true },
      { text: "せんせい", pronunciation: "sensei", correct: false },
      { text: "おんな", pronunciation: "onna", correct: false },
    ])
    .matchPairs("Match Japanese people words to English", [
      { target: "ともだち", pronunciation: "tomodachi", english: "friend" },
      { target: "せんせい", pronunciation: "sensei", english: "teacher" },
      { target: "がくせい", pronunciation: "gakusei", english: "student" },
      { target: "おんなのこ", pronunciation: "onnanoko", english: "girl" },
    ])
    .speak(
      "せんせい、おはようございます",
      "Good morning, teacher",
      ["せんせい おはようございます", "せんせいおはようございます", "sensei ohayou gozaimasu", "sensei ohayo gozaimasu"],
      { subtext: "sensei, ohayou gozaimasu" }
    )
    .voiceReply(
      "こんにちは！あなた は がくせい です か？",
      "Hello! Are you a student? — Reply in Japanese (say 'はい、がくせい です' or 'はい')!",
      ["はい がくせいです", "はいがくせいです", "hai gakusei desu", "がくせいです", "gakusei desu", "はい", "hai"],
      "はい、がくせい です！(Hai, gakusei desu!)",
      { subtext: "Konnichiwa! Anata wa gakusei desu ka?", hint: "Try: hai, gakusei desu" }
    ).list,

  2003: new ExpansionBuilder(2003)
    .select('How do you say "delicious" in Japanese?', [
      { text: "おいしい", pronunciation: "oishii", correct: true },
      { text: "すみません", pronunciation: "sumimasen", correct: false },
      { text: "ともだち", pronunciation: "tomodachi", correct: false },
    ])
    .assist(
      "すし は おいしい です！",
      [
        { text: "Sushi is delicious!", correct: true },
        { text: "Water, please!", correct: false },
        { text: "I am a teacher!", correct: false },
      ],
      { subtext: "sushi wa oishii desu!", speakText: "すしはおいしいです" }
    )
    .wordBank(
      'Build: "I eat sushi"',
      ["すし", "を", "たべます"],
      [
        { text: "のみます", pronunciation: "nomimasu" },
        { text: "みず", pronunciation: "mizu" },
      ],
      { すし: "sushi", を: "wo", たべます: "tabemasu" },
      { speakText: "すしをたべます", displayAnswer: "すし を たべます (sushi wo tabemasu)" }
    )
    .type(
      'Type "green tea" in Japanese (Kana or Romaji)',
      ["おちゃ", "ocha"],
      "おちゃ (ocha)",
      { hint: "ocha" }
    )
    .matchPairs("Match Japanese food & drink words", [
      { target: "みず", pronunciation: "mizu", english: "water" },
      { target: "おちゃ", pronunciation: "ocha", english: "green tea" },
      { target: "すし", pronunciation: "sushi", english: "sushi" },
      { target: "ごはん", pronunciation: "gohan", english: "rice / meal" },
    ])
    .speak(
      "みず を ください",
      "Water, please",
      ["みずをください", "みず を ください", "mizu wo kudasai", "mizu o kudasai"],
      { subtext: "mizu wo kudasai" }
    )
    .select('What do you say right before eating a meal in Japan?', [
      { text: "いただきます", pronunciation: "itadakimasu", correct: true },
      { text: "さようなら", pronunciation: "sayounara", correct: false },
      { text: "おやすみなさい", pronunciation: "oyasuminasai", correct: false },
    ]).list,

  2004: new ExpansionBuilder(2004)
    .select('How do you say "Nice to meet you" for the very first time?', [
      { text: "はじめまして", pronunciation: "hajimemashite", correct: true },
      { text: "いただきます", pronunciation: "itadakimasu", correct: false },
      { text: "おはよう", pronunciation: "ohayou", correct: false },
    ])
    .assist(
      "どうぞ よろしく おねがいします。",
      [
        { text: "Pleased to meet you / Please treat me well.", correct: true },
        { text: "Excuse me, where is the station?", correct: false },
        { text: "Good night, see you soon.", correct: false },
      ],
      { subtext: "douzo yoroshiku onegaishimasu", speakText: "どうぞよろしくおねがいします" }
    )
    .type(
      'Type "Excuse me / Sorry" in Japanese (Kana or Romaji)',
      ["すみません", "sumimasen"],
      "すみません (sumimasen)",
      { hint: "sumimasen" }
    )
    .select('How do you politely say "Yes" in Japanese?', [
      { text: "はい", pronunciation: "hai", correct: true },
      { text: "いいえ", pronunciation: "iie", correct: false },
      { text: "みず", pronunciation: "mizu", correct: false },
    ])
    .wordBank(
      'Build: "Nice to meet you, I am Ken"',
      ["はじめまして、", "けん", "です"],
      [
        { text: "おちゃ", pronunciation: "ocha" },
        { text: "を", pronunciation: "wo" },
      ],
      { "はじめまして、": "hajimemashite,", けん: "ken", です: "desu" },
      { speakText: "はじめまして、けんです", displayAnswer: "はじめまして、けん です" }
    )
    .matchPairs("Match polite Japanese phrases", [
      { target: "はじめまして", pronunciation: "hajimemashite", english: "Nice to meet you" },
      { target: "ありがとう ございます", pronunciation: "arigatou gozaimasu", english: "Thank you very much" },
      { target: "すみません", pronunciation: "sumimasen", english: "Excuse me / Sorry" },
      { target: "はい / いいえ", pronunciation: "hai / iie", english: "Yes / No" },
    ])
    .speak(
      "わたし は がくせい です",
      "I am a student",
      ["わたしはがくせいです", "わたし は がくせい です", "watashi wa gakusei desu"],
      { subtext: "watashi wa gakusei desu" }
    )
    .voiceReply(
      "はじめまして！おなまえ は？",
      "Nice to meet you! What is your name? — Reply with 'はじめまして' or 'わたし は ... です'!",
      ["はじめまして", "hajimemashite", "わたしは", "watashi wa", "desu", "です", "よろしく", "yoroshiku"],
      "はじめまして！よろしく おねがいします。",
      { subtext: "Hajimemashite! Onamae wa?", hint: "Try: hajimemashite" }
    ).list,

  2013: new ExpansionBuilder(2013)
    .select('What does "いらっしゃいませ！" mean when you enter a shop in Japan?', [
      { text: "Welcome! (to our shop/restaurant)", correct: true },
      { text: "Thank you for the meal!", correct: false },
      { text: "Good night!", correct: false },
    ])
    .assist(
      "すみません、おちゃ を ください。",
      [
        { text: "Excuse me, green tea please.", correct: true },
        { text: "Good morning, I am a teacher.", correct: false },
        { text: "Goodbye, see you tomorrow.", correct: false },
      ],
      { subtext: "sumimasen, ocha wo kudasai", speakText: "すみません、おちゃをください" }
    )
    .wordBank(
      'Build: "Excuse me, sushi please"',
      ["すみません、", "すし", "を", "ください"],
      [
        { text: "ともだち", pronunciation: "tomodachi" },
        { text: "おはよう", pronunciation: "ohayou" },
      ],
      { "すみません、": "sumimasen,", すし: "sushi", を: "wo", ください: "kudasai" },
      { speakText: "すみません、すしをください", displayAnswer: "すみません、すし を ください" }
    )
    .type(
      'Type "water" in Japanese (Kana or Romaji)',
      ["みず", "mizu"],
      "みず (mizu)",
      { hint: "mizu" }
    )
    .assist(
      "ごはん と みず を ください。",
      [
        { text: "Rice and water, please.", correct: true },
        { text: "Tea and sushi are delicious.", correct: false },
        { text: "My friend is a student.", correct: false },
      ],
      { subtext: "gohan to mizu wo kudasai", speakText: "ごはんとみずをください" }
    )
    .select('Which verb means "drink" (polite)?', [
      { text: "のみます", pronunciation: "nomimasu", correct: true },
      { text: "たべます", pronunciation: "tabemasu", correct: false },
      { text: "ください", pronunciation: "kudasai", correct: false },
    ])
    .wordBank(
      'Build: "Green tea is delicious"',
      ["おちゃ", "は", "おいしい", "です"],
      [
        { text: "を", pronunciation: "wo" },
        { text: "せんせい", pronunciation: "sensei" },
      ],
      { おちゃ: "ocha", は: "wa", おいしい: "oishii", です: "desu" },
      { speakText: "おちゃはおいしいです", displayAnswer: "おちゃ は おいしい です" }
    )
    .speak(
      "すみません、おちゃ を ください",
      "Excuse me, green tea please",
      ["すみません おちゃをください", "すみませんおちゃをください", "sumimasen ocha wo kudasai", "sumimasen ocha o kudasai"],
      { subtext: "sumimasen, ocha wo kudasai" }
    )
    .type(
      'Type "Good morning" in Japanese (Kana or Romaji)',
      ["おはよう", "ohayou", "ohayo", "おはようございます", "ohayou gozaimasu"],
      "おはよう (ohayou)",
      { hint: "ohayou" }
    ).list,

  // =========================================================================
  // CHINESE — UNIT 1 (Lessons 3001, 3002, 3003, 3004, 3013)
  // =========================================================================
  3001: new ExpansionBuilder(3001)
    .select('How do you say "Good morning" in Mandarin?', [
      { text: "早上好", pronunciation: "zǎoshang hǎo", correct: true },
      { text: "再见", pronunciation: "zàijiàn", correct: false },
      { text: "对不起", pronunciation: "duìbuqǐ", correct: false },
    ])
    .assist(
      "不客气！",
      [
        { text: "You're welcome!", correct: true },
        { text: "I'm sorry!", correct: false },
        { text: "Good evening!", correct: false },
      ],
      { subtext: "bú kèqi!", speakText: "不客气" }
    )
    .wordBank(
      'Build: "I am very well, thank you"',
      ["我", "很", "好，", "谢谢"],
      [
        { text: "再见", pronunciation: "zàijiàn" },
        { text: "水", pronunciation: "shuǐ" },
      ],
      { 我: "wǒ", 很: "hěn", "好，": "hǎo,", 谢谢: "xièxie" },
      { speakText: "我很好，谢谢", displayAnswer: "我 很 好，谢谢 (wǒ hěn hǎo, xièxie)" }
    )
    .type(
      'Type "Goodbye" in Chinese (汉字 or Pinyin)',
      ["再见", "zaijian", "zai jian", "zàijiàn"],
      "再见 (zàijiàn)",
      { hint: "zaijian" }
    )
    .assist(
      "没关系！",
      [
        { text: "No problem / It's okay!", correct: true },
        { text: "Good night!", correct: false },
        { text: "Nice to meet you!", correct: false },
      ],
      { subtext: "méi guānxi!", speakText: "没关系" }
    ).list,

  3002: new ExpansionBuilder(3002)
    .select('Which word means "boy" in Mandarin?', [
      { text: "男孩", pronunciation: "nánhái", correct: true, imageSrc: "/boy.svg" },
      { text: "女孩", pronunciation: "nǚhái", correct: false, imageSrc: "/girl.svg" },
      { text: "老师", pronunciation: "lǎoshī", correct: false, imageSrc: "/man.svg" },
    ])
    .assist(
      "他 是 我 的 好朋友。",
      [
        { text: "He is my good friend.", correct: true },
        { text: "She is drinking hot tea.", correct: false },
        { text: "We are eating rice.", correct: false },
      ],
      { subtext: "tā shì wǒ de hǎo péngyou", speakText: "他是我的好朋友" }
    )
    .select('Which word means "teacher" in Mandarin?', [
      { text: "老师", pronunciation: "lǎoshī", correct: true },
      { text: "学生", pronunciation: "xuésheng", correct: false },
      { text: "朋友", pronunciation: "péngyou", correct: false },
    ])
    .wordBank(
      'Build: "She is my friend"',
      ["她", "是", "我", "的", "朋友"],
      [
        { text: "茶", pronunciation: "chá" },
        { text: "喝", pronunciation: "hē" },
      ],
      { 她: "tā", 是: "shì", 我: "wǒ", 的: "de", 朋友: "péngyou" },
      { speakText: "她是我的朋友", displayAnswer: "她 是 我 的 朋友" }
    )
    .matchPairs("Match Mandarin people words to English", [
      { target: "朋友", pronunciation: "péngyou", english: "friend" },
      { target: "老师", pronunciation: "lǎoshī", english: "teacher" },
      { target: "学生", pronunciation: "xuésheng", english: "student" },
      { target: "女孩", pronunciation: "nǚhái", english: "girl" },
    ])
    .speak(
      "老师，你好！",
      "Hello, teacher!",
      ["老师你好", "老师 你好", "laoshi ni hao", "laoshi nihao"],
      { subtext: "lǎoshī, nǐ hǎo!" }
    )
    .voiceReply(
      "你好！你 是 学生 吗？",
      "Hello! Are you a student? — Reply in Mandarin (say '我是学生' or '是的')!",
      ["我是学生", "我 是 学生", "wo shi xuesheng", "是的", "shide", "对", "dui"],
      "是的，我是学生！(Shì de, wǒ shì xuésheng!)",
      { subtext: "Nǐ hǎo! Nǐ shì xuésheng ma?", hint: "Try: wo shi xuesheng" }
    ).list,

  3003: new ExpansionBuilder(3003)
    .select('Which word means "rice" (cooked rice) in Mandarin?', [
      { text: "米饭", pronunciation: "mǐfàn", correct: true },
      { text: "咖啡", pronunciation: "kāfēi", correct: false },
      { text: "水", pronunciation: "shuǐ", correct: false },
    ])
    .assist(
      "我 吃 米饭，喝 茶。",
      [
        { text: "I eat rice and drink tea.", correct: true },
        { text: "I like coffee and apples.", correct: false },
        { text: "My friend drinks water.", correct: false },
      ],
      { subtext: "wǒ chī mǐfàn, hē chá", speakText: "我吃米饭，喝茶" }
    )
    .wordBank(
      'Build: "I drink water"',
      ["我", "喝", "水"],
      [
        { text: "吃", pronunciation: "chī" },
        { text: "米饭", pronunciation: "mǐfàn" },
      ],
      { 我: "wǒ", 喝: "hē", 水: "shuǐ" },
      { speakText: "我喝水", displayAnswer: "我 喝 水 (wǒ hē shuǐ)" }
    )
    .type(
      'Type "tea" in Chinese (汉字 or Pinyin)',
      ["茶", "cha", "chá"],
      "茶 (chá)",
      { hint: "cha" }
    )
    .select('Which word means "coffee" in Mandarin?', [
      { text: "咖啡", pronunciation: "kāfēi", correct: true },
      { text: "苹果", pronunciation: "píngguǒ", correct: false },
      { text: "米饭", pronunciation: "mǐfàn", correct: false },
    ])
    .matchPairs("Match Mandarin food & drink words", [
      { target: "茶", pronunciation: "chá", english: "tea" },
      { target: "水", pronunciation: "shuǐ", english: "water" },
      { target: "米饭", pronunciation: "mǐfàn", english: "rice" },
      { target: "咖啡", pronunciation: "kāfēi", english: "coffee" },
    ])
    .speak(
      "我 喝 茶，谢谢",
      "I drink tea, thank you",
      ["我喝茶谢谢", "我喝茶 谢谢", "wo he cha xiexie", "wo he cha xie xie"],
      { subtext: "wǒ hē chá, xièxie" }
    ).list,

  3004: new ExpansionBuilder(3004)
    .select('Which particle turns a Mandarin statement into a yes/no question?', [
      { text: "吗", pronunciation: "ma", correct: true },
      { text: "的", pronunciation: "de", correct: false },
      { text: "很", pronunciation: "hěn", correct: false },
    ])
    .assist(
      "你 喝 茶 吗？",
      [
        { text: "Do you drink tea?", correct: true },
        { text: "I am a teacher.", correct: false },
        { text: "Where is the water?", correct: false },
      ],
      { subtext: "nǐ hē chá ma?", speakText: "你喝茶吗？" }
    )
    .wordBank(
      'Build: "I want hot water, please"',
      ["请", "给", "我", "热水"],
      [
        { text: "再见", pronunciation: "zàijiàn" },
        { text: "苹果", pronunciation: "píngguǒ" },
      ],
      { 请: "qǐng", 给: "gěi", 我: "wǒ", 热水: "rèshuǐ" },
      { speakText: "请给我热水", displayAnswer: "请 给 我 热水 (qǐng gěi wǒ rèshuǐ)" }
    )
    .type(
      'Type "friend" in Chinese (汉字 or Pinyin)',
      ["朋友", "pengyou", "peng you", "péngyou"],
      "朋友 (péngyou)",
      { hint: "pengyou" }
    )
    .select('How do you say "Nice to meet you" in Mandarin?', [
      { text: "很高兴认识你", pronunciation: "hěn gāoxìng rènshi nǐ", correct: true },
      { text: "对不起", pronunciation: "duìbuqǐ", correct: false },
      { text: "不客气", pronunciation: "bú kèqi", correct: false },
    ])
    .matchPairs("Match useful Mandarin sentences", [
      { target: "你 好 吗？", pronunciation: "nǐ hǎo ma?", english: "How are you?" },
      { target: "我 是 学生", pronunciation: "wǒ shì xuésheng", english: "I am a student" },
      { target: "我 喜欢 茶", pronunciation: "wǒ xǐhuan chá", english: "I like tea" },
      { target: "不客气", pronunciation: "bú kèqi", english: "You're welcome" },
    ])
    .speak(
      "我 喜欢 喝 茶",
      "I like drinking tea",
      ["我喜欢喝茶", "我 喜欢 喝 茶", "wo xihuan he cha"],
      { subtext: "wǒ xǐhuan hē chá" }
    )
    .voiceReply(
      "你好！很高兴认识你！你叫什么名字？",
      "Hello! Nice to meet you! What is your name? — Reply in Mandarin (say '我叫...' or '很高兴认识你')!",
      ["我叫", "wo jiao", "很高兴认识你", "hen gaoxing renshi ni", "你好", "ni hao"],
      "很高兴认识你，我叫小明的！(Hěn gāoxìng rènshi nǐ!)",
      { subtext: "Nǐ hǎo! Hěn gāoxìng rènshi nǐ! Nǐ jiào shénme míngzi?", hint: "Try: hen gaoxing renshi ni" }
    ).list,

  3013: new ExpansionBuilder(3013)
    .select('What does "还是" (háishi) mean in a question like "茶还是咖啡"?', [
      { text: "or (offering a choice)", correct: true },
      { text: "because", correct: false },
      { text: "yesterday", correct: false },
    ])
    .assist(
      "请 进！请 喝 茶。",
      [
        { text: "Please come in! Please have some tea.", correct: true },
        { text: "Goodbye! See you next Monday.", correct: false },
        { text: "Sorry, I don't have water.", correct: false },
      ],
      { subtext: "qǐng jìn! qǐng hē chá", speakText: "请进！请喝茶。" }
    )
    .wordBank(
      'Build: "Do you like drinking tea?"',
      ["你", "喜欢", "喝", "茶", "吗？"],
      [
        { text: "吃", pronunciation: "chī" },
        { text: "米饭", pronunciation: "mǐfàn" },
      ],
      { 你: "nǐ", 喜欢: "xǐhuan", 喝: "hē", 茶: "chá", "吗？": "ma?" },
      { speakText: "你喜欢喝茶吗？", displayAnswer: "你 喜欢 喝 茶 吗？" }
    )
    .type(
      'Type "water" in Chinese (汉字 or Pinyin)',
      ["水", "shui", "shuǐ"],
      "水 (shuǐ)",
      { hint: "shui" }
    )
    .select('How do you say "I want one cup of tea"?', [
      { text: "我要一杯茶", pronunciation: "wǒ yào yì bēi chá", correct: true },
      { text: "我吃苹果", pronunciation: "wǒ chī píngguǒ", correct: false },
      { text: "她是老师", pronunciation: "tā shì lǎoshī", correct: false },
    ])
    .assist(
      "这 杯 茶 很 好喝！",
      [
        { text: "This cup of tea is very tasty!", correct: true },
        { text: "This student is from Beijing!", correct: false },
        { text: "Good morning, my friend!", correct: false },
      ],
      { subtext: "zhè bēi chá hěn hǎohē!", speakText: "这杯茶很好喝！" }
    )
    .wordBank(
      'Build: "Thank you, this tea is delicious"',
      ["谢谢，", "茶", "很", "好喝"],
      [
        { text: "再见", pronunciation: "zàijiàn" },
        { text: "朋友", pronunciation: "péngyou" },
      ],
      { "谢谢，": "xièxie,", 茶: "chá", 很: "hěn", 好喝: "hǎohē" },
      { speakText: "谢谢，茶很好喝", displayAnswer: "谢谢，茶 很 好喝" }
    )
    .speak(
      "我 要 一杯 茶，谢谢",
      "I want a cup of tea, thank you",
      ["我要一杯茶谢谢", "我要一杯茶 谢谢", "wo yao yibei cha xiexie", "wo yao yi bei cha xiexie"],
      { subtext: "wǒ yào yì bēi chá, xièxie" }
    )
    .type(
      'Type "Sorry" in Chinese (汉字 or Pinyin)',
      ["对不起", "duibuqi", "dui bu qi", "duìbuqǐ"],
      "对不起 (duìbuqǐ)",
      { hint: "duibuqi" }
    ).list,

  // =========================================================================
  // RUSSIAN — UNIT 1 (Lessons 4001, 4002, 4003, 4004, 4013)
  // =========================================================================
  4001: new ExpansionBuilder(4001)
    .select('How do you formally say "Hello" to someone you just met in Russian?', [
      { text: "Здравствуйте", pronunciation: "zdravstvuyte", correct: true },
      { text: "Пока", pronunciation: "poka", correct: false },
      { text: "Спокойной ночи", pronunciation: "spokoynoy nochi", correct: false },
    ])
    .assist(
      "Добрый вечер!",
      [
        { text: "Good evening!", correct: true },
        { text: "Good morning!", correct: false },
        { text: "You're welcome!", correct: false },
      ],
      { subtext: "dobryy vecher!", speakText: "Добрый вечер!" }
    )
    .wordBank(
      'Build: "Hello, how are you?"',
      ["Привет,", "как", "дела?"],
      [
        { text: "хлеб", pronunciation: "khleb" },
        { text: "пока", pronunciation: "poka" },
      ],
      { "Привет,": "privet,", как: "kak", "дела?": "dela?" },
      { speakText: "Привет, как дела?", displayAnswer: "Привет, как дела?" }
    )
    .type(
      'Type "Please / You\'re welcome" in Russian (Cyrillic or Latin)',
      ["пожалуйста", "pozhaluysta", "pozhalusta"],
      "Пожалуйста (pozhaluysta)",
      { hint: "pozhaluysta" }
    )
    .assist(
      "До свидания!",
      [
        { text: "Goodbye! (polite)", correct: true },
        { text: "Good afternoon!", correct: false },
        { text: "Excuse me!", correct: false },
      ],
      { subtext: "do svidaniya!", speakText: "До свидания!" }
    ).list,

  4002: new ExpansionBuilder(4002)
    .select('Which word means "boy" in Russian?', [
      { text: "мальчик", pronunciation: "malchik", correct: true, imageSrc: "/boy.svg" },
      { text: "девочка", pronunciation: "devochka", correct: false, imageSrc: "/girl.svg" },
      { text: "женщина", pronunciation: "zhenshchina", correct: false, imageSrc: "/woman.svg" },
    ])
    .assist(
      "Это мой друг Антон.",
      [
        { text: "This is my friend Anton.", correct: true },
        { text: "This woman drinks tea.", correct: false },
        { text: "Good morning, student.", correct: false },
      ],
      { subtext: "eto moy drug Anton", speakText: "Это мой друг Антон." }
    )
    .select('Which word means "student" in Russian?', [
      { text: "студент", pronunciation: "student", correct: true },
      { text: "мужчина", pronunciation: "muzhchina", correct: false },
      { text: "хлеб", pronunciation: "khleb", correct: false },
    ])
    .wordBank(
      'Build: "This is my friend"',
      ["Это", "мой", "друг"],
      [
        { text: "вода", pronunciation: "voda" },
        { text: "чай", pronunciation: "chay" },
      ],
      { Это: "eto", мой: "moy", друг: "drug" },
      { speakText: "Это мой друг", displayAnswer: "Это мой друг (eto moy drug)" }
    )
    .matchPairs("Match Russian people words to English", [
      { target: "друг", pronunciation: "drug", english: "friend" },
      { target: "мужчина", pronunciation: "muzhchina", english: "man" },
      { target: "женщина", pronunciation: "zhenshchina", english: "woman" },
      { target: "девочка", pronunciation: "devochka", english: "girl" },
    ])
    .speak(
      "Это мой друг",
      "This is my friend",
      ["это мой друг", "eto moy drug", "eto moi drug"],
      { subtext: "eto moy drug" }
    )
    .voiceReply(
      "Привет! Кто это?",
      "Hi! Who is this? — Reply in Russian (say 'Это мой друг' or 'Это студент')!",
      ["это мой друг", "eto moy drug", "мой друг", "moy drug", "это студент", "eto student"],
      "Это мой друг! (Eto moy drug!)",
      { subtext: "Privet! Kto eto?", hint: "Try: eto moy drug" }
    ).list,

  4003: new ExpansionBuilder(4003)
    .select('Which word means "coffee" in Russian?', [
      { text: "кофе", pronunciation: "kofe", correct: true },
      { text: "вода", pronunciation: "voda", correct: false },
      { text: "хлеб", pronunciation: "khleb", correct: false },
    ])
    .assist(
      "Чай и хлеб, пожалуйста.",
      [
        { text: "Tea and bread, please.", correct: true },
        { text: "Coffee and apple, thank you.", correct: false },
        { text: "Water is cold today.", correct: false },
      ],
      { subtext: "chay i khleb, pozhaluysta", speakText: "Чай и хлеб, пожалуйста." }
    )
    .wordBank(
      'Build: "Water, please"',
      ["Воду,", "пожалуйста"],
      [
        { text: "пока", pronunciation: "poka" },
        { text: "друг", pronunciation: "drug" },
      ],
      { "Воду,": "vodu,", пожалуйста: "pozhaluysta" },
      { speakText: "Воду, пожалуйста", displayAnswer: "Воду, пожалуйста (vodu, pozhaluysta)" }
    )
    .type(
      'Type "tea" in Russian (Cyrillic or Latin)',
      ["чай", "chay", "chai"],
      "чай (chay)",
      { hint: "chay" }
    )
    .select('Which word means "apple" in Russian?', [
      { text: "яблоко", pronunciation: "yabloko", correct: true },
      { text: "хлеб", pronunciation: "khleb", correct: false },
      { text: "чай", pronunciation: "chay", correct: false },
    ])
    .matchPairs("Match Russian café staples", [
      { target: "чай", pronunciation: "chay", english: "tea" },
      { target: "вода", pronunciation: "voda", english: "water" },
      { target: "хлеб", pronunciation: "khleb", english: "bread" },
      { target: "кофе", pronunciation: "kofe", english: "coffee" },
    ])
    .speak(
      "Чай, пожалуйста",
      "Tea, please",
      ["чай пожалуйста", "chay pozhaluysta", "chai pozhaluysta", "chay pozhalusta"],
      { subtext: "chay, pozhaluysta" }
    ).list,

  4004: new ExpansionBuilder(4004)
    .select('How do you say "Nice to meet you!" in Russian?', [
      { text: "Очень приятно!", pronunciation: "ochen priyatno!", correct: true },
      { text: "До свидания!", pronunciation: "do svidaniya!", correct: false },
      { text: "Доброе утро!", pronunciation: "dobroye utro!", correct: false },
    ])
    .assist(
      "Меня зовут Анна.",
      [
        { text: "My name is Anna.", correct: true },
        { text: "Anna loves green tea.", correct: false },
        { text: "Good evening, Anna.", correct: false },
      ],
      { subtext: "menya zovut Anna", speakText: "Меня зовут Анна." }
    )
    .wordBank(
      'Build: "Very well, thank you"',
      ["Очень", "хорошо,", "спасибо"],
      [
        { text: "пока", pronunciation: "poka" },
        { text: "вода", pronunciation: "voda" },
      ],
      { Очень: "ochen", "хорошо,": "khorosho,", спасибо: "spasibo" },
      { speakText: "Очень хорошо, спасибо", displayAnswer: "Очень хорошо, спасибо" }
    )
    .type(
      'Type "friend" in Russian (Cyrillic or Latin)',
      ["друг", "drug"],
      "друг (drug)",
      { hint: "drug" }
    )
    .select('How do you say "Yes" and "No" in Russian?', [
      { text: "Да / Нет", pronunciation: "da / net", correct: true },
      { text: "Чай / Кофе", pronunciation: "chay / kofe", correct: false },
      { text: "Привет / Пока", pronunciation: "privet / poka", correct: false },
    ])
    .matchPairs("Match Russian Unit 1 starter sentences", [
      { target: "Как дела?", pronunciation: "kak dela?", english: "How are you?" },
      { target: "Очень приятно", pronunciation: "ochen priyatno", english: "Nice to meet you" },
      { target: "Меня зовут...", pronunciation: "menya zovut...", english: "My name is..." },
      { target: "Я люблю кофе", pronunciation: "ya lyublyu kofe", english: "I love coffee" },
    ])
    .speak(
      "Доброе утро, друг",
      "Good morning, friend",
      ["доброе утро друг", "dobroye utro drug", "dobroe utro drug"],
      { subtext: "dobroye utro, drug" }
    )
    .voiceReply(
      "Привет! Меня зовут Иван. Как тебя зовут?",
      "Hi! My name is Ivan. What is your name? — Reply in Russian (say 'Меня зовут ...' or 'Очень приятно')!",
      ["меня зовут", "menya zovut", "очень приятно", "ochen priyatno", "привет", "privet"],
      "Очень приятно! Меня зовут Алекс.",
      { subtext: "Privet! Menya zovut Ivan. Kak tebya zovut?", hint: "Try: ochen priyatno" }
    ).list,

  4013: new ExpansionBuilder(4013)
    .select('How do you say "Excuse me" politely in a Russian café?', [
      { text: "Извините", pronunciation: "izvinite", correct: true },
      { text: "Пока", pronunciation: "poka", correct: false },
      { text: "Хлеб", pronunciation: "khleb", correct: false },
    ])
    .assist(
      "Извините, один кофе, пожалуйста.",
      [
        { text: "Excuse me, one coffee, please.", correct: true },
        { text: "Thank you, the bread is warm.", correct: false },
        { text: "Good night, see you tomorrow.", correct: false },
      ],
      { subtext: "izvinite, odin kofe, pozhaluysta", speakText: "Извините, один кофе, пожалуйста." }
    )
    .wordBank(
      'Build: "I drink hot tea"',
      ["Я", "пью", "горячий", "чай"],
      [
        { text: "хлеб", pronunciation: "khleb" },
        { text: "друг", pronunciation: "drug" },
      ],
      { Я: "ya", пью: "pyu", горячий: "goryachiy", чай: "chay" },
      { speakText: "Я пью горячий чай", displayAnswer: "Я пью горячий чай" }
    )
    .type(
      'Type "water" in Russian (Cyrillic or Latin)',
      ["вода", "voda"],
      "вода (voda)",
      { hint: "voda" }
    )
    .select('Which word means "delicious / tasty" in Russian?', [
      { text: "вкусно", pronunciation: "vkusno", correct: true },
      { text: "спасибо", pronunciation: "spasibo", correct: false },
      { text: "утро", pronunciation: "utro", correct: false },
    ])
    .assist(
      "Этот чай очень вкусный!",
      [
        { text: "This tea is very delicious!", correct: true },
        { text: "This cafe is closed today!", correct: false },
        { text: "My friend speaks Russian!", correct: false },
      ],
      { subtext: "etot chay ochen vkusnyy!", speakText: "Этот чай очень вкусный!" }
    )
    .wordBank(
      'Build: "Thank you very much, goodbye"',
      ["Большое", "спасибо,", "до", "свидания"],
      [
        { text: "вода", pronunciation: "voda" },
        { text: "кофе", pronunciation: "kofe" },
      ],
      { Большое: "bolshoye", "спасибо,": "spasibo,", до: "do", свидания: "svidaniya" },
      { speakText: "Большое спасибо, до свидания", displayAnswer: "Большое спасибо, до свидания" }
    )
    .speak(
      "Я люблю горячий чай",
      "I love hot tea",
      ["я люблю горячий чай", "ya lyublyu goryachiy chay", "ya lyublyu chay"],
      { subtext: "ya lyublyu goryachiy chay" }
    )
    .type(
      'Type "bread" in Russian (Cyrillic or Latin)',
      ["хлеб", "khleb", "hleb"],
      "хлеб (khleb)",
      { hint: "khleb" }
    ).list,
};

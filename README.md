# Trilingo

An interactive, mobile-first language learning app supporting **Venezuelan Spanish (`es-VE`)**, **Japanese (`ja-JP`)**, **Chinese (`zh-CN`)**, and **Russian (`ru-RU`)** — compatible with **Google AI Studio (GitHub Import & Phone Preview)**, **Next.js Web**, and standalone offline **Android APK**.

## Features (v2.2.0)

- **4 Complete Language Courses (22 units · 107 lessons)** with CEFR proficiency progression up to **B1 / B1+**:
  - **Venezuelan Spanish** (*Español venezolano*, `es-VE`) — 7 units / 35 lessons up to **CEFR B1+**: greetings & *panas*, arepas & café culture, daily life & transit, criollo *modismos*, regions & Zulia *voseo*, music & traditions, and storytelling, stadiums & Chacao market
  - **Japanese** (*日本語*, `ja-JP`) — 5 units / 24 lessons up to **CEFR B1**: Hiragana/Katakana with toggleable Romaji, Tokyo transit, family & shopping, seasons & plans, and ramen dining & bullet-train travel
  - **Chinese** (*中文*, `zh-CN`) — 5 units / 24 lessons up to **CEFR B1**: Simplified Mandarin with tone-marked Pinyin, travel, family, plans, and opinions, night markets & seaside trips
  - **Russian** (*Русский*, `ru-RU`) — 5 units / 24 lessons up to **CEFR B1**: Cyrillic with Latin transliteration, travel, café chat, plans, and B1 storytelling, markets & opinions
- **7 Interactive Exercise & Game Types**:
  - Visual & multiple-choice matching (`SELECT`), Listen & match (`ASSIST`), Word-bank builder (`WORD_BANK`), Forgiving typed translation (`TYPE`), Speaking pronunciation (`SPEAK`), **Match Sentences (`MATCH_PAIRS`)**, and **Voice / Type Reply (`VOICE_REPLY`)**
- **Learning Alphabet Lab**: Interactive character charts, audio playback, pronunciation tips, and **Sound Quiz** mode for all 4 scripts (Spanish A–Z + Ñ & digraphs, Hiragana & Katakana, Mandarin 4+1 Tones & Radicals, and 33 Russian Cyrillic letters + 7 False Friends)
- **24 Split-Page Stories, News & Songs (6 per language)**:
  - Target language on the **top half**, English translation on the **bottom half**, synced sentence highlighting on both halves, Play/Pause, Back Page / Next Page, Voice picker, **press-and-hold word dictionary definitions**, and **Comprehension Check** quizzes
- **Competitive Daily & Weekly League**:
  - Daily XP race awarding **🥇 Gold (#1)**, **🥈 Silver (#2)**, and **🥉 Bronze (#3)** podium medals every day
  - **👑 Champion of the Week** crown awarded to the learner with the most Gold medals Monday–Sunday, plus day-by-day Gold winner tracking
- **Unit Flashcards, Guidebooks & Hard Test-Out Skipping**: Flip-card decks (+15 XP), grammar sheets, and no-hints Hard Mode exams
- **Humanlike Regional Voices with Natural Breath Pauses**: Neural/WaveNet voice prioritization on both Web and Android with sentence-level expressive prosody

## Opening in Google AI Studio (Phone Preview)

This repository includes a standard root Vite + React + TypeScript + Tailwind setup (`index.html`, `vite.config.mjs`, `src/main.tsx`, `src/App.tsx`, `metadata.json`) configured for zero-backend client-side execution:

1. In **Google AI Studio → Build**, click **+ → Import from GitHub** and select `darcon2k12345/Trilingo`.
2. AI Studio installs dependencies and launches the mobile-first Trilingo app immediately in its live **Phone Preview** (with microphone permission declared in `metadata.json` and `localStorage` persistence).

## Local Development

```bash
# Vite mobile-first preview (same target as Google AI Studio)
npm install
npm run dev

# Full Next.js desktop + responsive web app
npm run dev:next
```

## Building the Android APK

Build a standalone, offline-ready, signed Android APK (`com.trilingo.app`, API 24–35):

```bash
npm run build:apk
```

The signed APK is output to `android/dist/Trilingo.apk`.

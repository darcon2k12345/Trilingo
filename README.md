# Trilingo

An interactive Duolingo-inspired language learning web app built with Next.js 14, React, and Tailwind CSS — supporting **Venezuelan Spanish**, **Japanese**, **Chinese (Mandarin)**, and **Russian** out of the box with zero external API keys required.

## Features

- **4 Expanded Language Courses (18 units · 87 lessons)** with CEFR proficiency badges (`A1` → `B1`):
  - **Venezuelan Spanish** (*Español venezolano*, `es-VE`) — 6 units / 30 lessons up to **CEFR B1**: greetings & *panas*, arepas & café culture, daily life & transit, criollo *modismos* & idioms, regions & Zulia *voseo*, and Venezuelan culture, work & stories
  - **Japanese** (*日本語*, `ja-JP`) — 4 units / 19 lessons up to **CEFR A2+**: Hiragana/Katakana with toggleable Romaji, Tokyo transit, family & shopping, and seasons, work & natural conversation
  - **Chinese** (*中文*, `zh-CN`) — 4 units / 19 lessons up to **CEFR A2+**: Simplified Mandarin characters with tone-marked Pinyin, travel, family & shopping, and work, culture & weekend plans
  - **Russian** (*Русский*, `ru-RU`) — 4 units / 19 lessons up to **CEFR A2+**: Cyrillic script with Latin transliteration, travel, family & café chat, and work, culture & plans
- **7 Interactive Exercise & Game Types**:
  - Visual & multiple-choice matching (`SELECT`)
  - Listen & match (`ASSIST`)
  - Word-bank sentence builder (`WORD_BANK`)
  - Forgiving typed translation (`TYPE` — accepts native script or Romaji/Pinyin/Latin)
  - Speaking pronunciation checks (`SPEAK` — mic capture + fuzzy scoring + typing fallback)
  - **Match the Correct Sentences** (`MATCH_PAIRS` — two-column phrase matching with audio)
  - **Voice / Type Conversational Reply** (`VOICE_REPLY` — hear a native prompt and reply aloud or by typing)
- **Unit Flashcards & Guidebooks**: Flip-card recall decks (+15 XP mastery reward, shuffle, Still Learning re-queue) plus grammar tips and speakable vocabulary sheets for every unit
- **Stories & Parallel-Text Dictation with Comprehension Quizzes**: 12 curated stories, news articles, and songs across all 4 languages with live line-by-line dictation, side-by-side English translations, and comprehension quizzes with explanations
- **Realistic Regional Voices with Human Breath Pauses**: Neural/regional voice ranking (`es-VE` → `es-CO` → `es-419` avoiding Castilian `es-ES` for Venezuelan Spanish, plus `ja-JP`, `zh-CN`, `ru-RU`) with natural breathing pauses at clause and sentence boundaries
- **Hard Test-Out Unit Skipping**: Skip ahead by passing a no-hints Hard Mode test-out (3 tries max, +50 XP bonus)
- **Gamification & Local Persistence**: Hearts system, XP & combo bonuses, mistake review queue, daily streaks, quests, leaderboard, shop, and zero-config persistence (`.trilingo-data/store.json` on web, `localStorage` on Android)

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser and start learning!

## Building the Android APK

Build a standalone, offline-ready, signed Android APK (`com.trilingo.app`, API 24–35) with native Android regional Text-to-Speech (with natural breath pauses) and Speech-to-Text for Venezuelan Spanish, Japanese, Chinese, and Russian:

```bash
npm run build:apk
```

The signed APK is output to `android/dist/Trilingo.apk`.

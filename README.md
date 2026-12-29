# Trilingo

An interactive Duolingo-inspired language learning web app built with Next.js 14, React, and Tailwind CSS — supporting **Spanish**, **Japanese**, **Chinese (Mandarin)**, and **Russian** out of the box with zero external API keys required.

## Features

- **4 Complete Language Courses**:
  - **Spanish** (*Español*) — greetings, people, café basics, travel, and verbs
  - **Japanese** (*日本語*) — Hiragana/Katakana with toggleable Romaji reading aids
  - **Chinese** (*中文*) — Simplified Mandarin characters with tone-marked Pinyin aids
  - **Russian** (*Русский*) — Cyrillic script with Latin transliteration aids
- **4 Interactive Challenge Types**:
  - Visual & multiple-choice matching (`SELECT`)
  - Listen & match (`ASSIST`)
  - Interactive word-bank sentence builder (`WORD_BANK`)
  - Forgiving typed translation (`TYPE` — accepts native script or Romaji/Pinyin/Latin)
- **Audio Pronunciation**: Studio clips plus browser Web Speech API pronunciation (normal and slow speed)
- **Unit Guidebooks**: Grammar tips and speakable vocabulary sheets for every unit
- **Gamification**: Hearts system, XP & combo bonuses, mistake review queue, daily streaks, quests, leaderboard, and shop (with XP heart refills and Trilingo Plus unlimited hearts)
- **Zero-Config Local Persistence**: Learner profiles and progress persist locally in `.trilingo-data/store.json` without needing Clerk, Postgres, or Stripe credentials

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser and start learning!

## Building the Android APK

Build a standalone, offline-ready, signed Android APK (`com.trilingo.app`, API 24–35) with native Android Text-to-Speech pronunciation for Spanish, Japanese, Chinese, and Russian:

```bash
npm run build:apk
```

The signed APK is output to `android/dist/Trilingo.apk`.

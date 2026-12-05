# N5 KANJI MASTER

**Learn. Practice. Remember. Pass.**

A complete, lightweight, responsive Japanese JLPT N5 Kanji Learning & Examination Website built with **HTML5**, **CSS3**, **Vanilla JavaScript**, and **LocalStorage**—with zero external frameworks or backend dependencies.

## Features

- **110 JLPT N5 Kanji Database**: Organized into 11 independent sets of 10 Kanji each (`Set 01` to `Set 11`), complete with Kanji characters, Hiragana readings, Romaji pronunciations, and English meanings.
- **Main Dashboard**: Real-time overview of Total Kanji (`110`), Total Sets (`11`), Completed Sets, Overall Learning Progress, Total Quiz Attempts, and Average Quiz Score.
- **Study Mode**: Interactive 3D-flippable flashcards for each set with Next/Previous navigation, Show/Hide Meaning, Mark as Learned, Mark as Difficult, Replay Set, Study Progress (`X/10`), and Complete Study Set.
- **Quiz Mode**: 11 independent 10-question quizzes covering 5 question styles (Kanji → Hiragana, Hiragana → Kanji, English → Kanji, Kanji → English, Romaji → Hiragana) with unambiguous options, immediate feedback, locked answers, score breakdowns, Retry Quiz, and Study Again.
- **Mock Examination**: Timed 60-minute, 110-question full exam with randomized questions and options, interactive 1–110 question navigator, confirmation modal, auto-submit on timeout, configurable pass mark (default `80%`), and filterable results breakdown.
- **Revision Mode**: Automatically tracks wrong answers, difficult Kanji, and unlearned Kanji with dedicated practice decks and Clear Revision History (preserving learning progress).
- **Progress Dashboard & Settings**: Set-by-set mastery table, quiz & exam history, Light/Dark mode toggle, configurable pass mark, and Reset Progress with confirmation.

## Project Structure

```text
n5-kanji-master/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── kanji-data.js
│   ├── study.js
│   ├── quiz.js
│   ├── exam.js
│   ├── revision.js
│   └── storage.js
└── README.md
```

## Running the App

Open `index.html` directly in any modern web browser, or serve the `n5-kanji-master/` folder with a static HTTP server.

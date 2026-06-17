# Trivia Quest 🧠

An interactive, browser-based trivia game built with vanilla HTML, CSS, and JavaScript
(ES modules) — no build step, no dependencies.

## Features

- **Welcome screen** with title, instructions, and a Start button.
- **4 categories:** AI, Sports, Movies & TV, History.
- **15 questions per category** (5 each at Easy / Medium / Hard) — 60 total.
- **Category → difficulty selection** before play. Difficulty *filters* the question set.
- **One question at a time**, 4 answer choices each.
- **Immediate feedback** after every answer, with an explanation of the correct answer.
- **Score tracking** and a **progress indicator** (text + visual bar).
- **Results screen:** score, correct count, success rate %, and a performance message.
- **Play again** (same selection, reshuffled) and **Choose another category**.
- **Accessible:** keyboard navigation, visible focus, semantic headings, live feedback
  announcements, and no color-only indicators.

## How to run

ES modules require the page to be served over HTTP (opening the file directly via
`file://` will be blocked by the browser). Pick one:

```bash
# From inside the trivia-game/ folder:
python -m http.server 8000
# then open http://localhost:8000
```

Or use the **VS Code "Live Server"** extension → "Open with Live Server" on `index.html`.

## Project structure

```
trivia-game/
├── index.html            # all screen sections, semantic markup
├── css/styles.css        # layout, focus states, feedback styling, theme tokens
├── js/
│   ├── main.js           # entry: wires events → state mutators → render
│   ├── state.js          # single source-of-truth state object + reset helpers
│   ├── quiz.js           # rules: filtering, shuffling, scoring, results
│   ├── ui.js             # DOM rendering + screen switching
│   └── data/questions.js # CATEGORIES, DIFFICULTIES, QUESTIONS[]
└── README.md
```

### Architecture
- `state.js` owns the data, `quiz.js` owns the rules, `ui.js` owns the DOM, `main.js`
  wires them together. Flow is one-directional: an event mutates state, then a render
  function reads state and updates the screen.

## Accessibility notes

- All interactive controls are native `<button>`s → full Tab/Enter/Space support.
- Focus moves to the new screen's heading (or first answer) on each transition.
- `:focus-visible` shows a high-contrast outline; a skip link jumps to main content.
- Correct/incorrect answers use **icon (✓/✗) + text + color** — never color alone.
- Feedback lives in an `aria-live="polite"` region so screen readers announce it.
- Respects `prefers-reduced-motion`.

## Adding questions

Append objects to `QUESTIONS` in `js/data/questions.js`:

```js
{
  id: "ai-easy-06",
  category: "ai",            // ai | sports | movies | history
  difficulty: "easy",        // easy | medium | hard
  question: "…",
  choices: ["A", "B", "C", "D"],
  correctIndex: 0,            // index of the correct choice
  explanation: "…",
}
```

Counts shown on the category/difficulty cards update automatically.

## Possible future expansions

Per-question timer, persistent high scores (`localStorage`), a "mixed" mode across
categories, API-sourced questions, an end-of-game answer review screen, sound effects,
themes, and per-render answer-order shuffling.

# טריוויה קווסט — Full-Stack (React + Vite + TS + MongoDB)

Hebrew RTL trivia game, migrated from the original vanilla HTML/CSS/JS app to a
TypeScript full stack:

- **client/** — React + Vite + TypeScript (the game UI). Fetches the question bank from the API.
- **server/** — Node + Express + Mongoose + TypeScript. Stores the questions in MongoDB
  (Atlas) and serves them via a REST API.
- **legacy/** — the original vanilla app, kept for reference (not used at runtime).
- **docs/** — Hebrew RTL project documentation (HTML + PDF).

Everything is preserved from the original: Hebrew/RTL, accessibility (keyboard nav, focus,
`aria-live`, no color-only cues), the 4 categories × 3 difficulties, multi-category select,
Classic / Timed modes, the 15s countdown, timing statistics, and the “📚 למידע נוסף” panels.

---

## Prerequisites
- Node.js (tested on v24) and npm.
- A **MongoDB Atlas** connection string (free tier is fine).

## Setup

### 1. Server
```bash
cd server
npm install
# create server/.env (or copy .env.example) and paste your Atlas URI:
#   MONGO_URI=mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/trivia?retryWrites=true&w=majority
npm run seed     # one-time: loads the 60 questions into MongoDB
npm run dev      # starts the API on http://127.0.0.1:3000
```

### 2. Client (separate terminal)
```bash
cd client
npm install
npm run dev      # starts the app on http://127.0.0.1:5173
```
Open **http://127.0.0.1:5173**. The client proxies `/api` → `http://127.0.0.1:3000`, so no
CORS setup is needed in dev.

---

## ⚠️ Manual steps you must do

1. **Paste your MongoDB Atlas URI** into `server/.env` (`MONGO_URI=…`), then run
   `npm run seed` once. Until you do, the app loads but shows a Hebrew “couldn’t load
   questions” message (the `/api/questions` endpoint returns 503). `server/.env` is
   git-ignored on purpose — never commit the connection string.
   - In Atlas, also add your IP under **Network Access** (or `0.0.0.0/0` for dev) or the
     connection will hang/fail.

2. **About “localhost / 127.0.0.1 wasn’t working” — fixed.** The cause was that
   **Python isn’t installed** on this machine (only the Windows Store alias), so the old
   `python -m http.server` never started. The new stack uses Node/Vite instead — `npm run dev`
   serves on `127.0.0.1:5173`. No Python needed. (If you ever want Python too, install it from
   python.org and untick the Store alias under *Settings → Apps → Advanced app settings →
   App execution aliases*.)

3. **Windows Application Control note (already worked around).** This machine’s Application
   Control / Smart App Control policy **blocks unsigned native `.node` binaries**, which broke
   the default Vite 8 (rolldown) and Vite 6 (native Rollup) bundlers (`ERR_DLOPEN_FAILED`).
   The client is pinned to **Vite 6** with an npm `override` swapping Rollup for its pure-WASM
   build (`@rollup/wasm-node`) — WASM loads through JS, so the policy doesn’t block it, and both
   `npm run dev` and `npm run build` work. If you later move to a machine without that policy,
   you can remove the `overrides` block in `client/package.json` and reinstall.

---

## API
- `GET /api/health` → `{ status, db }`
- `GET /api/meta` → `{ categories, difficulties }` (works without the DB)
- `GET /api/questions?categories=ai,history&difficulty=medium` → matching questions (needs DB + seed)

## Adding / editing questions
Questions live in `server/src/data/questions.ts` (typed). Edit there, then re-run
`npm run seed`. Each question: `id`, `category`, `difficulty`, `question`, `choices` (4),
`correctIndex`, `explanation`, and optional `learnMore { title, text }`.

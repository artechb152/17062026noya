// Single source of truth for the game. UI reads from here; mutators update it.

/** Game-mode identifiers (avoid scattering raw "classic"/"timed" strings). */
export const MODES = Object.freeze({ CLASSIC: "classic", TIMED: "timed" });

/** Mutable game state. All fields are read by ui.js and changed via mutators. */
export const state = {
  screen: "welcome",        // welcome | category | difficulty | quiz | results
  selectedCategories: [],   // one or more selected category ids
  selectedDifficulty: null, // difficulty id
  selectedMode: null,       // "classic" | "timed"
  questions: [],           // filtered, ordered question set for the current round
  currentIndex: 0,
  score: 0,
  answers: [],             // { questionId, chosenIndex, correct }
  answered: false,         // has the current question been answered (feedback shown)?
};

/** Reset only the per-round fields (used by "play again"). */
export function resetRound() {
  state.questions = [];
  state.currentIndex = 0;
  state.score = 0;
  state.answers = [];
  state.answered = false;
}

/** Reset everything, including category/difficulty/mode selections. */
export function resetAll() {
  resetRound();
  state.selectedCategories = [];
  state.selectedDifficulty = null;
  state.selectedMode = null;
}

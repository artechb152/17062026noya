// Single source of truth for the game. UI reads from here; mutators update it.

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

export function resetRound() {
  state.questions = [];
  state.currentIndex = 0;
  state.score = 0;
  state.answers = [];
  state.answered = false;
}

export function resetAll() {
  resetRound();
  state.selectedCategories = [];
  state.selectedDifficulty = null;
  state.selectedMode = null;
}

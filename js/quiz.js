// Game rules: filtering questions, scoring, advancing, and computing results.

import { QUESTIONS } from "./data/questions.js";
import { state, resetRound } from "./state.js";

// Fisher–Yates shuffle (returns a new array; does not mutate input).
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// How many questions exist for a category (across all difficulties)?
export function countForCategory(categoryId) {
  return QUESTIONS.filter((q) => q.category === categoryId).length;
}

// How many questions exist across the given categories for a difficulty?
// Accepts a single category id or an array of category ids.
export function countForRound(categoryIds, difficultyId) {
  const ids = Array.isArray(categoryIds) ? categoryIds : [categoryIds];
  return QUESTIONS.filter(
    (q) => ids.includes(q.category) && q.difficulty === difficultyId
  ).length;
}

// Build a fresh round by pooling all selected categories at the chosen
// difficulty, then shuffling. Returns the question count.
export function startRound() {
  resetRound();
  const pool = QUESTIONS.filter(
    (q) =>
      state.selectedCategories.includes(q.category) &&
      q.difficulty === state.selectedDifficulty
  );
  state.questions = shuffle(pool);
  return state.questions.length;
}

export function currentQuestion() {
  return state.questions[state.currentIndex] || null;
}

export function isLastQuestion() {
  return state.currentIndex >= state.questions.length - 1;
}

// Record an answer for the current question. Returns whether it was correct.
// responseMs is the time taken to answer (stored for statistics).
export function answerQuestion(chosenIndex, responseMs = 0) {
  if (state.answered) return null;
  const q = currentQuestion();
  const correct = chosenIndex === q.correctIndex;
  if (correct) state.score += 1;
  state.answers.push({ questionId: q.id, chosenIndex, correct, responseMs });
  state.answered = true;
  return correct;
}

// Time ran out on the current question (Timed mode): lock it and record it as
// incorrect. Does not affect the score. responseMs is recorded for statistics
// (the full time limit). Returns false, or null if already answered.
export function timeoutQuestion(responseMs = 0) {
  if (state.answered) return null;
  const q = currentQuestion();
  state.answers.push({ questionId: q.id, chosenIndex: null, correct: false, responseMs });
  state.answered = true;
  return false;
}

// Advance to the next question. Returns true if a question remains, false if done.
export function nextQuestion() {
  if (isLastQuestion()) return false;
  state.currentIndex += 1;
  state.answered = false;
  return true;
}

// Compute final results for the results screen.
export function getResults() {
  const total = state.questions.length;
  const correct = state.score;
  const rate = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { total, correct, rate, message: performanceMessage(rate) };
}

// Compute timing statistics across all answered questions (values in ms).
export function getStats() {
  const times = state.answers.map((a) => a.responseMs || 0);
  const count = times.length;
  const totalMs = times.reduce((sum, t) => sum + t, 0);
  return {
    totalMs,
    averageMs: count ? totalMs / count : 0,
    fastestMs: count ? Math.min(...times) : 0,
    slowestMs: count ? Math.max(...times) : 0,
  };
}

function performanceMessage(rate) {
  if (rate >= 90) return "מצוין! אתם אלופי הטריוויה. 🏆";
  if (rate >= 70) return "כל הכבוד! ידע מרשים ביותר. 🎉";
  if (rate >= 50) return "לא רע! מאמץ יפה. 👍";
  return "המשיכו להתאמן — אתם בדרך הנכונה! 💪";
}

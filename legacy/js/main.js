// Entry point: wires events to state mutators and re-renders the right screen.

import { state, resetAll, resetRound, MODES } from "./state.js";
import { CATEGORIES } from "./data/questions.js";
import {
  startRound,
  answerQuestion,
  timeoutQuestion,
  nextQuestion,
} from "./quiz.js";
import {
  showScreen,
  renderCategories,
  syncCategoryUI,
  renderDifficulties,
  renderQuestion,
  showAnswerFeedback,
  renderResults,
  showTimer,
  hideTimer,
  updateTimer,
  toggleLearnMore,
} from "./ui.js";

const $ = (id) => document.getElementById(id);

// ───────────── Timed mode countdown ─────────────
const TIMER_SECONDS = 15;
let timerId = null;
let timeLeft = 0;

// Timestamp (ms) when the current question was displayed, for response timing.
let questionStartedAt = 0;

function startTimer() {
  stopTimer();
  timeLeft = TIMER_SECONDS;
  showTimer(TIMER_SECONDS);
  timerId = setInterval(() => {
    timeLeft -= 1;
    updateTimer(timeLeft, TIMER_SECONDS);
    if (timeLeft <= 0) {
      stopTimer();
      handleTimeout();
    }
  }, 1000);
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

// Render the current question and, in Timed mode, (re)start the countdown.
function presentQuestion() {
  renderQuestion(handleAnswer);
  questionStartedAt = performance.now(); // start timing when the question is shown
  if (state.selectedMode === MODES.TIMED) startTimer();
  else hideTimer();
}

// ───────────── Flow handlers ─────────────
function goToCategory() {
  resetAll();
  renderCategories(toggleCategory);
  showScreen("category");
}

// Add or remove a category from the multi-selection.
function toggleCategory(categoryId) {
  const i = state.selectedCategories.indexOf(categoryId);
  if (i === -1) state.selectedCategories.push(categoryId);
  else state.selectedCategories.splice(i, 1);
  syncCategoryUI();
}

// "All categories": select all when not all are selected, otherwise clear.
function toggleAllCategories() {
  const allIds = CATEGORIES.map((c) => c.id);
  const allSelected = allIds.every((id) => state.selectedCategories.includes(id));
  state.selectedCategories = allSelected ? [] : allIds.slice();
  syncCategoryUI();
}

// Continue to difficulty selection (guarded: needs at least one category).
function goToDifficulty() {
  if (state.selectedCategories.length === 0) return;
  renderDifficulties(handleDifficultySelect);
  showScreen("difficulty");
}

function handleDifficultySelect(difficultyId) {
  state.selectedDifficulty = difficultyId;
  showScreen("mode");
}

// Return from the mode screen to difficulty selection.
function goBackToDifficulty() {
  renderDifficulties(handleDifficultySelect);
  showScreen("difficulty");
}

// Choose a game mode, then start the quiz.
function selectMode(mode) {
  state.selectedMode = mode;
  beginQuiz();
}

function beginQuiz() {
  const count = startRound();
  if (count === 0) {
    // Graceful fallback: no questions for this combo — stay on difficulty screen.
    alert("אין שאלות זמינות עבור הבחירה הזו עדיין. אנא בחרו רמת קושי אחרת.");
    showScreen("difficulty");
    return;
  }
  presentQuestion();
  showScreen("quiz");
}

function handleAnswer(chosenIndex) {
  const responseMs = performance.now() - questionStartedAt; // stop timing on submit
  const result = answerQuestion(chosenIndex, responseMs);
  if (result === null) return; // already answered
  stopTimer();
  showAnswerFeedback(chosenIndex);
}

// Timer hit zero: lock the question, mark incorrect, reveal the answer.
// The recorded response time is the full time limit (15 seconds).
function handleTimeout() {
  if (timeoutQuestion(TIMER_SECONDS * 1000) === null) return; // already answered
  showAnswerFeedback(-1, true);
}

function handleNext() {
  stopTimer();
  if (nextQuestion()) {
    presentQuestion();
  } else {
    renderResults();
    showScreen("results");
  }
}

function playAgain() {
  // Same categories + difficulty, fresh shuffled round.
  resetRound();
  beginQuiz();
}

// ───────────── Static event wiring ─────────────
$("btn-start").addEventListener("click", goToCategory);
$("btn-all-categories").addEventListener("click", toggleAllCategories);
$("btn-start-quiz").addEventListener("click", goToDifficulty);
$("btn-back-to-category").addEventListener("click", goToCategory);
$("btn-back-to-difficulty").addEventListener("click", goBackToDifficulty);
$("btn-mode-classic").addEventListener("click", () => selectMode(MODES.CLASSIC));
$("btn-mode-timed").addEventListener("click", () => selectMode(MODES.TIMED));
$("btn-learn-more").addEventListener("click", toggleLearnMore);
$("btn-next").addEventListener("click", handleNext);
$("btn-play-again").addEventListener("click", playAgain);
$("btn-change-category").addEventListener("click", goToCategory);

// ───────────── Initial render ─────────────
showScreen("welcome");
$("btn-start").focus();

// All DOM rendering and screen switching. Reads from state, never owns rules.

import { CATEGORIES, DIFFICULTIES } from "./data/questions.js";
import { state } from "./state.js";
import {
  currentQuestion,
  isLastQuestion,
  getResults,
  getStats,
  countForCategory,
  countForRound,
} from "./quiz.js";

const SCREENS = ["welcome", "category", "difficulty", "mode", "quiz", "results"];

// Letters used to label the four answer choices (Hebrew alphabet).
const ANSWER_KEYS = ["א", "ב", "ג", "ד"];

const $ = (id) => document.getElementById(id);

function categoryLabel(id) {
  const c = CATEGORIES.find((c) => c.id === id);
  return c ? c.label : id;
}

function selectedCategoriesLabel() {
  return state.selectedCategories.map(categoryLabel).join(", ");
}

// Show one screen, hide the others, and move focus to its heading.
export function showScreen(name) {
  state.screen = name;
  SCREENS.forEach((s) => {
    $(`screen-${s}`).hidden = s !== name;
  });
  // Move keyboard focus to the new screen's heading so keyboard/SR users follow along.
  const section = $(`screen-${name}`);
  const heading = section.querySelector("h1");
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus();
  }
}

// ───────────── Category screen (multi-select) ─────────────
export function renderCategories(onToggle) {
  const list = $("category-list");
  list.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `choice-card cat-${cat.id}`;
    btn.dataset.category = cat.id;
    btn.setAttribute("aria-pressed", "false");
    const count = countForCategory(cat.id);
    btn.innerHTML =
      `<span class="icon" aria-hidden="true">${cat.icon}</span>` +
      `<span class="label">${cat.label}` +
      `<span class="meta">${count} שאלות</span></span>` +
      `<span class="select-badge" aria-hidden="true">✓</span>`;
    btn.setAttribute("aria-label", `${cat.label}, ${count} שאלות`);
    btn.addEventListener("click", () => onToggle(cat.id));
    li.appendChild(btn);
    list.appendChild(li);
  });
  syncCategoryUI();
}

// Reflect the current selection in the cards, count, "all" toggle, and Continue button.
export function syncCategoryUI() {
  const selected = state.selectedCategories;

  document.querySelectorAll("#category-list .choice-card").forEach((btn) => {
    const on = selected.includes(btn.dataset.category);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.classList.toggle("is-selected", on);
  });

  const allIds = CATEGORIES.map((c) => c.id);
  const allOn = allIds.length > 0 && allIds.every((id) => selected.includes(id));
  const allBtn = $("btn-all-categories");
  if (allBtn) allBtn.setAttribute("aria-pressed", allOn ? "true" : "false");

  const count = $("category-count");
  if (count) {
    if (selected.length === 0) count.textContent = "לא נבחרו קטגוריות";
    else if (selected.length === 1) count.textContent = "נבחרה קטגוריה אחת";
    else count.textContent = `נבחרו ${selected.length} קטגוריות`;
  }

  const startBtn = $("btn-start-quiz");
  if (startBtn) startBtn.disabled = selected.length === 0;
}

// ───────────── Difficulty screen ─────────────
export function renderDifficulties(onSelect) {
  $("difficulty-category-name").textContent = selectedCategoriesLabel();
  const list = $("difficulty-list");
  list.innerHTML = "";
  DIFFICULTIES.forEach((diff) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `choice-card is-difficulty diff-${diff.id}`;
    const count = countForRound(state.selectedCategories, diff.id);
    btn.innerHTML =
      `<span class="label">${diff.label}` +
      `<span class="meta">${count} שאלות</span></span>`;
    btn.setAttribute("aria-label", `${diff.label}, ${count} שאלות`);
    btn.disabled = count === 0;
    btn.addEventListener("click", () => onSelect(diff.id));
    li.appendChild(btn);
    list.appendChild(li);
  });
}

// ───────────── Quiz screen ─────────────
export function renderQuestion(onAnswer) {
  const q = currentQuestion();
  const total = state.questions.length;
  const num = state.currentIndex + 1;

  $("progress-text").textContent = `שאלה ${num} מתוך ${total}`;
  $("score-text").textContent = `ניקוד: ${state.score}`;
  const bar = $("progress-bar");
  bar.max = total;
  bar.value = state.currentIndex; // fills as you advance past each question
  $("question-text").textContent = q.question;

  // Reset feedback + next button + learning expansion
  const feedback = $("feedback");
  feedback.hidden = true;
  feedback.className = "feedback";
  $("btn-next").hidden = true;
  resetLearnMore();

  // Answer buttons
  const list = $("answer-list");
  list.innerHTML = "";
  q.choices.forEach((choice, index) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "answer-btn";
    btn.dataset.index = String(index);
    btn.innerHTML =
      `<span class="key" aria-hidden="true">${ANSWER_KEYS[index] || ""}</span>` +
      `<span class="text">${choice}</span>` +
      `<span class="marker" aria-hidden="true"></span>`;
    btn.addEventListener("click", () => onAnswer(index));
    li.appendChild(btn);
    list.appendChild(li);
  });

  // Focus the first answer so keyboard users can start immediately.
  const first = list.querySelector("button");
  if (first) first.focus();
}

// Lock choices and reveal correct/incorrect + explanation after an answer.
// When timedOut is true, no choice was picked: only the correct answer is
// highlighted and the message reflects that time ran out.
export function showAnswerFeedback(chosenIndex, timedOut = false) {
  const q = currentQuestion();
  const buttons = Array.from(document.querySelectorAll("#answer-list .answer-btn"));

  buttons.forEach((btn) => {
    const index = Number(btn.dataset.index);
    btn.disabled = true;
    const marker = btn.querySelector(".marker");
    if (index === q.correctIndex) {
      btn.classList.add("is-correct");
      marker.textContent = "✓";
      btn.setAttribute("aria-label", `${q.choices[index]} — תשובה נכונה`);
    } else if (index === chosenIndex) {
      btn.classList.add("is-incorrect");
      marker.textContent = "✗";
      btn.setAttribute("aria-label", `${q.choices[index]} — התשובה שלך, שגויה`);
    }
  });

  const correct = chosenIndex === q.correctIndex;
  const feedback = $("feedback");
  feedback.classList.add(correct ? "correct" : "incorrect");
  $("feedback-result").textContent = timedOut
    ? `⏱ הזמן נגמר! התשובה הנכונה היא "${q.choices[q.correctIndex]}".`
    : correct
      ? "✓ נכון!"
      : `✗ טעות. התשובה הנכונה היא "${q.choices[q.correctIndex]}".`;
  $("feedback-explanation").textContent = q.explanation;
  feedback.hidden = false;

  // Update running score display immediately.
  $("score-text").textContent = `ניקוד: ${state.score}`;

  // Optional learning expansion: show the toggle only if this question has content.
  const learnWrap = $("learn-more");
  if (q.learnMore) {
    $("learn-more-title").textContent = q.learnMore.title;
    $("learn-more-text").textContent = q.learnMore.text;
    learnWrap.hidden = false;
  } else {
    learnWrap.hidden = true;
  }

  // Reveal the Next / See results button and move focus to it.
  const nextBtn = $("btn-next");
  nextBtn.textContent = isLastQuestion() ? "לתוצאות" : "השאלה הבאה";
  nextBtn.hidden = false;
  nextBtn.focus();
}

// ───────────── Countdown timer (Timed mode) ─────────────
// Update the visible number, the shrinking bar, and the urgent state.
export function updateTimer(secondsLeft, total) {
  const left = Math.max(0, secondsLeft);
  const value = $("timer-value");
  const fill = $("timer-fill");
  const timer = $("timer");
  if (value) value.textContent = String(left);
  if (fill) fill.style.width = `${total > 0 ? (left / total) * 100 : 0}%`;
  if (timer) timer.classList.toggle("is-urgent", left <= 5);
}

// Reveal the timer for a new question and reset it to the full duration.
export function showTimer(total) {
  const timer = $("timer");
  if (!timer) return;
  timer.hidden = false;
  updateTimer(total, total);
}

// Hide the timer (Classic mode, or when leaving the quiz).
export function hideTimer() {
  const timer = $("timer");
  if (!timer) return;
  timer.hidden = true;
  timer.classList.remove("is-urgent");
}

// ───────────── Learning expansion ("📚 למידע נוסף") ─────────────
// Hide and collapse the expansion (called when a new question is shown).
function resetLearnMore() {
  const wrap = $("learn-more");
  const toggle = $("btn-learn-more");
  const panel = $("learn-more-panel");
  if (wrap) wrap.hidden = true;
  if (toggle) toggle.setAttribute("aria-expanded", "false");
  if (panel) panel.hidden = true;
}

// Expand/collapse the panel, keeping aria-expanded in sync.
export function toggleLearnMore() {
  const toggle = $("btn-learn-more");
  const panel = $("learn-more-panel");
  if (!toggle || !panel) return;
  const expanded = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", expanded ? "false" : "true");
  panel.hidden = expanded;
}

// Format a millisecond duration as Hebrew seconds, e.g. "4.2 שניות".
function formatSeconds(ms) {
  return `${(ms / 1000).toFixed(1)} שניות`;
}

// ───────────── Results screen ─────────────
export function renderResults() {
  const { total, correct, rate, message } = getResults();
  $("results-message").textContent = message;
  $("results-score").textContent = String(correct);
  $("results-correct").textContent = `${correct} מתוך ${total}`;
  $("results-rate").textContent = `${rate}%`;

  // Performance statistics
  const { totalMs, averageMs, fastestMs, slowestMs } = getStats();
  $("stat-total").textContent = formatSeconds(totalMs);
  $("stat-average").textContent = formatSeconds(averageMs);
  $("stat-fastest").textContent = formatSeconds(fastestMs);
  $("stat-slowest").textContent = formatSeconds(slowestMs);
}

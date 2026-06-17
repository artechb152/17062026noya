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

/** Ordered list of screen ids; exactly one screen is visible at a time. */
const SCREENS = ["welcome", "category", "difficulty", "mode", "quiz", "results"];

/** Letters used to label the four answer choices (Hebrew alphabet). */
const ANSWER_KEYS = ["א", "ב", "ג", "ד"];

/** Shorthand for document.getElementById. */
const $ = (id) => document.getElementById(id);

/**
 * Create an element with optional class, text, attributes, and children.
 * Uses textContent (never innerHTML) so dynamic strings can never inject markup.
 * @param {string} tag - HTML tag name.
 * @param {{className?: string, text?: string, attrs?: Object<string,string>}} [opts]
 * @param {Node[]} [children] - Child nodes to append in order.
 * @returns {HTMLElement}
 */
function el(tag, { className, text, attrs } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  }
  for (const child of children) node.appendChild(child);
  return node;
}

/**
 * Build a selectable "choice card" button shared by the category and difficulty
 * screens. The label holds the title text followed by an optional meta line,
 * matching the markup the CSS expects.
 * @param {{className: string, icon?: string, label: string, meta?: string, withSelectBadge?: boolean}} opts
 * @returns {HTMLButtonElement}
 */
function buildChoiceCard({ className, icon, label, meta, withSelectBadge }) {
  const labelSpan = el("span", { className: "label", text: label });
  if (meta != null) labelSpan.appendChild(el("span", { className: "meta", text: meta }));

  const children = [];
  if (icon) {
    children.push(el("span", { className: "icon", text: icon, attrs: { "aria-hidden": "true" } }));
  }
  children.push(labelSpan);
  if (withSelectBadge) {
    children.push(el("span", { className: "select-badge", text: "✓", attrs: { "aria-hidden": "true" } }));
  }
  return el("button", { className, attrs: { type: "button" } }, children);
}

/**
 * Show one screen, hide the others, and move focus to its heading so
 * keyboard/screen-reader users follow the transition.
 * @param {string} name - One of SCREENS.
 */
export function showScreen(name) {
  state.screen = name;
  SCREENS.forEach((s) => {
    $(`screen-${s}`).hidden = s !== name;
  });
  const section = $(`screen-${name}`);
  const heading = section.querySelector("h1");
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus();
  }
}

/** Resolve a category id to its display label. */
function categoryLabel(id) {
  const c = CATEGORIES.find((c) => c.id === id);
  return c ? c.label : id;
}

/** Comma-joined labels of the currently selected categories. */
function selectedCategoriesLabel() {
  return state.selectedCategories.map(categoryLabel).join(", ");
}

// ───────────── Category screen (multi-select) ─────────────
/**
 * Render the multi-select category cards.
 * @param {(categoryId: string) => void} onToggle - Called when a card is toggled.
 */
export function renderCategories(onToggle) {
  const list = $("category-list");
  list.replaceChildren();
  CATEGORIES.forEach((cat) => {
    const count = countForCategory(cat.id);
    const btn = buildChoiceCard({
      className: `choice-card cat-${cat.id}`,
      icon: cat.icon,
      label: cat.label,
      meta: `${count} שאלות`,
      withSelectBadge: true,
    });
    btn.dataset.category = cat.id;
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", `${cat.label}, ${count} שאלות`);
    btn.addEventListener("click", () => onToggle(cat.id));
    list.appendChild(el("li", {}, [btn]));
  });
  syncCategoryUI();
}

/** Reflect the current selection in the cards, count, "all" toggle, and Continue button. */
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
/**
 * Render the difficulty cards for the selected categories.
 * @param {(difficultyId: string) => void} onSelect - Called when a difficulty is chosen.
 */
export function renderDifficulties(onSelect) {
  $("difficulty-category-name").textContent = selectedCategoriesLabel();
  const list = $("difficulty-list");
  list.replaceChildren();
  DIFFICULTIES.forEach((diff) => {
    const count = countForRound(state.selectedCategories, diff.id);
    const btn = buildChoiceCard({
      className: `choice-card is-difficulty diff-${diff.id}`,
      label: diff.label,
      meta: `${count} שאלות`,
    });
    btn.setAttribute("aria-label", `${diff.label}, ${count} שאלות`);
    btn.disabled = count === 0;
    btn.addEventListener("click", () => onSelect(diff.id));
    list.appendChild(el("li", {}, [btn]));
  });
}

// ───────────── Quiz screen ─────────────
/**
 * Render the current question, its answer choices, and reset transient UI
 * (feedback, Next button, learning expansion).
 * @param {(chosenIndex: number) => void} onAnswer - Called when an answer is clicked.
 */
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
  list.replaceChildren();
  q.choices.forEach((choice, index) => {
    const btn = el("button", { className: "answer-btn", attrs: { type: "button" } }, [
      el("span", { className: "key", text: ANSWER_KEYS[index] || "", attrs: { "aria-hidden": "true" } }),
      el("span", { className: "text", text: choice }),
      el("span", { className: "marker", attrs: { "aria-hidden": "true" } }),
    ]);
    btn.dataset.index = String(index);
    btn.addEventListener("click", () => onAnswer(index));
    list.appendChild(el("li", {}, [btn]));
  });

  // Focus the first answer so keyboard users can start immediately.
  const first = list.querySelector("button");
  if (first) first.focus();
}

/**
 * Lock the choices and reveal correct/incorrect + explanation after an answer.
 * When timedOut is true, no choice was picked: only the correct answer is
 * highlighted and the message reflects that time ran out.
 * @param {number} chosenIndex - Index the player chose, or -1 on timeout.
 * @param {boolean} [timedOut=false]
 */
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
/**
 * Update the visible number, the shrinking bar, and the urgent (≤5s) state.
 * @param {number} secondsLeft - Seconds remaining (clamped to ≥0 for display).
 * @param {number} total - Full duration, used for the bar width.
 */
export function updateTimer(secondsLeft, total) {
  const left = Math.max(0, secondsLeft);
  const value = $("timer-value");
  const fill = $("timer-fill");
  const timer = $("timer");
  if (value) value.textContent = String(left);
  if (fill) fill.style.width = `${total > 0 ? (left / total) * 100 : 0}%`;
  if (timer) timer.classList.toggle("is-urgent", left <= 5);
}

/**
 * Reveal the timer for a new question and reset it to the full duration.
 * @param {number} total - Full countdown duration in seconds.
 */
export function showTimer(total) {
  const timer = $("timer");
  if (!timer) return;
  timer.hidden = false;
  updateTimer(total, total);
}

/** Hide the timer (Classic mode, or when leaving the quiz). */
export function hideTimer() {
  const timer = $("timer");
  if (!timer) return;
  timer.hidden = true;
  timer.classList.remove("is-urgent");
}

// ───────────── Learning expansion ("📚 למידע נוסף") ─────────────
/** Hide and collapse the expansion (called when a new question is shown). */
function resetLearnMore() {
  const wrap = $("learn-more");
  const toggle = $("btn-learn-more");
  const panel = $("learn-more-panel");
  if (wrap) wrap.hidden = true;
  if (toggle) toggle.setAttribute("aria-expanded", "false");
  if (panel) panel.hidden = true;
}

/** Expand/collapse the panel, keeping aria-expanded in sync. */
export function toggleLearnMore() {
  const toggle = $("btn-learn-more");
  const panel = $("learn-more-panel");
  if (!toggle || !panel) return;
  const expanded = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", expanded ? "false" : "true");
  panel.hidden = expanded;
}

/**
 * Format a millisecond duration as Hebrew seconds, e.g. "4.2 שניות".
 * @param {number} ms
 * @returns {string}
 */
function formatSeconds(ms) {
  return `${(ms / 1000).toFixed(1)} שניות`;
}

// ───────────── Results screen ─────────────
/** Populate the results screen: score, success rate, and timing statistics. */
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

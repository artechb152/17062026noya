import { useEffect, useRef, useState } from "react";
import type { Question } from "../types";
import { TIMER_SECONDS } from "../game/quiz";
import { ThemeDecor } from "./ThemeDecor";

interface Props {
  question: Question;
  questionNumber: number; // 1-based
  total: number;
  score: number;
  answered: boolean;
  chosenIndex: number | null;
  isTimed: boolean;
  timeLeft: number;
  categoryLabel: string;
  onAnswer: (index: number) => void;
  onNext: () => void;
}

const ANSWER_KEYS = ["א", "ב", "ג", "ד"];

/** The quiz screen: one question, four choices, feedback, timer, learn-more. */
export function Quiz({
  question,
  questionNumber,
  total,
  score,
  answered,
  chosenIndex,
  isTimed,
  timeLeft,
  categoryLabel,
  onAnswer,
  onNext,
}: Props) {
  const [learnOpen, setLearnOpen] = useState(false);
  const firstAnswerRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // New question → collapse learn-more and focus the first answer.
  useEffect(() => {
    setLearnOpen(false);
    firstAnswerRef.current?.focus();
  }, [question.id]);

  // After answering → move focus to the Next button.
  useEffect(() => {
    if (answered) nextRef.current?.focus();
  }, [answered]);

  const isLast = questionNumber >= total;
  const correctIndex = question.correctIndex;
  const isCorrect = chosenIndex === correctIndex;

  return (
    <section className={`screen quiz-screen theme-${question.category}`} aria-labelledby="quiz-title">
      {/* Decorative, category-themed motifs + ambient particles (non-interactive). */}
      <ThemeDecor category={question.category} />
      <div className="ambient" aria-hidden="true">
        <span className="particle p1" />
        <span className="particle p2" />
        <span className="particle p3" />
        <span className="particle p4" />
        <span className="particle p5" />
      </div>

      <h1 id="quiz-title" className="visually-hidden">משחק בעיצומו</h1>

      <div className="quiz-status">
        <p className="progress-text">שאלה {questionNumber} מתוך {total}</p>
        <div className="hud-left">
          <span className="mode-chip">{isTimed ? "מרוץ נגד השעון" : "מצב קלאסי"}</span>
          <span className="score-text">ניקוד: {score}</span>
        </div>
      </div>
      <progress className="progress-bar" value={questionNumber - 1} max={total} aria-label="התקדמות במשחק" />

      {isTimed && (
        <div
          className={`timer${timeLeft <= 5 ? " is-urgent" : ""}`}
          role="timer"
          aria-label="זמן נותר לשאלה"
        >
          <div className="timer-head">
            <span className="timer-label">זמן נותר</span>
            <span className="timer-value">{Math.max(0, timeLeft)}</span>
          </div>
          <div className="timer-track">
            <div
              className="timer-fill"
              style={{ width: `${(Math.max(0, timeLeft) / TIMER_SECONDS) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="question-card">
        <span className="question-eyebrow" aria-hidden="true">{categoryLabel} · שאלה {questionNumber}</span>
        <h2 className="question-text">{question.question}</h2>
      </div>

      <ul className="answer-list" role="list">
        {question.choices.map((choice, index) => {
          let cls = "answer-btn";
          let ariaLabel = choice;
          if (answered) {
            if (index === correctIndex) {
              cls += " is-correct";
              ariaLabel = `${choice} — תשובה נכונה`;
            } else if (index === chosenIndex) {
              cls += " is-incorrect";
              ariaLabel = `${choice} — התשובה שלך, שגויה`;
            }
          }
          return (
            <li key={index}>
              <button
                ref={index === 0 ? firstAnswerRef : undefined}
                type="button"
                className={cls}
                disabled={answered}
                aria-label={ariaLabel}
                onClick={() => onAnswer(index)}
              >
                <span className="key" aria-hidden="true">{ANSWER_KEYS[index] || ""}</span>
                <span className="text">{choice}</span>
                <span className="marker" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>

      {answered && (
        <div className={`feedback ${isCorrect ? "correct" : "incorrect"}`} role="status" aria-live="polite">
          <p className="feedback-result">
            {chosenIndex === null
              ? `הזמן נגמר! התשובה הנכונה היא "${question.choices[correctIndex]}".`
              : isCorrect
                ? "נכון!"
                : `טעות. התשובה הנכונה היא "${question.choices[correctIndex]}".`}
          </p>
          <p className="feedback-explanation">{question.explanation}</p>
        </div>
      )}

      {answered && question.learnMore && (
        <div className="learn-more">
          <button
            className="learn-more-toggle"
            type="button"
            aria-expanded={learnOpen}
            aria-controls="learn-more-panel"
            onClick={() => setLearnOpen((v) => !v)}
          >
למידע נוסף
          </button>
          {learnOpen && (
            <div id="learn-more-panel" className="learn-more-panel" role="region" aria-label="מידע נוסף">
              <h3 className="learn-more-title">{question.learnMore.title}</h3>
              <p className="learn-more-text">{question.learnMore.text}</p>
            </div>
          )}
        </div>
      )}

      {answered && (
        <button id="btn-next" ref={nextRef} className="btn btn-primary" type="button" onClick={onNext}>
          {isLast ? "לתוצאות" : "השאלה הבאה"}
        </button>
      )}
    </section>
  );
}

import { useEffect, useReducer, useRef, useState } from "react";
import { initialState, reducer } from "./game/reducer";
import { shuffle, TIMER_SECONDS } from "./game/quiz";
import { fetchMeta, fetchQuestions } from "./services/api";
import type { Category, Difficulty, Mode } from "./types";
import { MODES } from "./types";
import { Welcome } from "./components/Welcome";
import { CategorySelect } from "./components/CategorySelect";
import { DifficultySelect } from "./components/DifficultySelect";
import { ModeSelect } from "./components/ModeSelect";
import { Quiz } from "./components/Quiz";
import { Results } from "./components/Results";

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Static metadata (categories + difficulties) from the server.
  const [categories, setCategories] = useState<Category[]>([]);
  const [difficulties, setDifficulties] = useState<Difficulty[]>([]);
  const [metaError, setMetaError] = useState<string | null>(null);

  // Timer state for Timed mode.
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const questionStartedAt = useRef(0);

  // Load metadata once on mount.
  useEffect(() => {
    loadMeta();
  }, []);

  async function loadMeta() {
    try {
      setMetaError(null);
      const meta = await fetchMeta();
      setCategories(meta.categories);
      setDifficulties(meta.difficulties);
    } catch {
      setMetaError(
        "לא ניתן להתחבר לשרת. ודאו שהשרת רץ (npm run dev בתיקיית server) ונסו שוב."
      );
    }
  }

  // Timer: on each new (unanswered) question in Timed mode, count down from 15.
  useEffect(() => {
    if (state.screen !== "quiz" || state.answered) return;
    questionStartedAt.current = performance.now();
    if (state.selectedMode !== MODES.TIMED) return;

    setTimeLeft(TIMER_SECONDS);
    let remaining = TIMER_SECONDS;
    const id = setInterval(() => {
      remaining -= 1;
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(id);
        dispatch({ type: "TIMEOUT", responseMs: TIMER_SECONDS * 1000 });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [state.screen, state.currentIndex, state.answered, state.selectedMode]);

  async function beginQuiz() {
    dispatch({ type: "LOADING" });
    try {
      const qs = await fetchQuestions(state.selectedCategories, state.selectedDifficulty!);
      if (qs.length === 0) {
        dispatch({
          type: "ERROR",
          message: "לא נמצאו שאלות עבור הבחירה הזו. ודאו ששרת ה-DB מאוכלס (npm run seed).",
        });
        return;
      }
      dispatch({ type: "START_ROUND", questions: shuffle(qs) });
    } catch (err) {
      dispatch({ type: "ERROR", message: (err as Error).message });
    }
  }

  function handleSelectMode(mode: Mode) {
    dispatch({ type: "SET_MODE", mode });
    beginQuiz();
  }

  function handleAnswer(index: number) {
    if (state.answered) return;
    const responseMs = performance.now() - questionStartedAt.current;
    dispatch({ type: "ANSWER", chosenIndex: index, responseMs });
  }

  function toggleAll() {
    const allSelected =
      categories.length > 0 && categories.every((c) => state.selectedCategories.includes(c.id));
    dispatch({ type: "SET_CATEGORIES", ids: allSelected ? [] : categories.map((c) => c.id) });
  }

  // ── Render ──
  if (metaError) {
    return (
      <Shell>
        <section className="screen card hero" aria-labelledby="err-title">
          <div className="emblem-line" aria-hidden="true">
            <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M24 7 L44 41 H4 Z" />
              <line x1="24" y1="20" x2="24" y2="30" />
              <circle cx="24" cy="35" r="1.6" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <h1 id="err-title">שגיאת חיבור</h1>
          <p className="lead">{metaError}</p>
          <button className="btn btn-primary" type="button" onClick={loadMeta}>נסו שוב</button>
        </section>
      </Shell>
    );
  }

  let screen: React.ReactNode;
  if (state.loading) {
    screen = (
      <section className="screen card hero" aria-labelledby="loading-title">
        <div className="spinner" aria-hidden="true" />
        <h1 id="loading-title">טוען שאלות…</h1>
      </section>
    );
  } else if (state.error) {
    screen = (
      <section className="screen card hero" aria-labelledby="qerr-title">
        <div className="emblem-line" aria-hidden="true">
          <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M24 7 L44 41 H4 Z" />
            <line x1="24" y1="20" x2="24" y2="30" />
            <circle cx="24" cy="35" r="1.6" fill="currentColor" stroke="none" />
          </svg>
        </div>
        <h1 id="qerr-title">לא ניתן לטעון שאלות</h1>
        <p className="lead">{state.error}</p>
        <button className="btn btn-primary" type="button" onClick={beginQuiz}>נסו שוב</button>
        <button
          className="btn btn-ghost btn-back"
          type="button"
          onClick={() => dispatch({ type: "GO", screen: "mode" })}
        >
          חזרה לבחירת מצב
        </button>
      </section>
    );
  } else {
    switch (state.screen) {
      case "welcome":
        screen = <Welcome onStart={() => dispatch({ type: "GO", screen: "category" })} />;
        break;
      case "category":
        screen = (
          <CategorySelect
            categories={categories}
            selected={state.selectedCategories}
            onToggle={(id) => dispatch({ type: "TOGGLE_CATEGORY", id })}
            onToggleAll={toggleAll}
            onContinue={() => dispatch({ type: "GO", screen: "difficulty" })}
            onHome={() => {
              // Return to a fresh welcome screen (clear any category selection).
              dispatch({ type: "SET_CATEGORIES", ids: [] });
              dispatch({ type: "GO", screen: "welcome" });
            }}
          />
        );
        break;
      case "difficulty":
        screen = (
          <DifficultySelect
            difficulties={difficulties}
            categories={categories}
            selectedCategories={state.selectedCategories}
            onSelect={(id) => dispatch({ type: "SET_DIFFICULTY", id })}
            onBack={() => dispatch({ type: "GO", screen: "category" })}
          />
        );
        break;
      case "mode":
        screen = (
          <ModeSelect
            onSelect={handleSelectMode}
            onBack={() => dispatch({ type: "GO", screen: "difficulty" })}
          />
        );
        break;
      case "quiz": {
        const last = state.answers[state.answers.length - 1];
        const current = state.questions[state.currentIndex];
        const catLabel = categories.find((c) => c.id === current?.category)?.label ?? "";
        screen = (
          <Quiz
            question={current}
            questionNumber={state.currentIndex + 1}
            total={state.questions.length}
            score={state.score}
            answered={state.answered}
            chosenIndex={state.answered ? last?.chosenIndex ?? null : null}
            isTimed={state.selectedMode === MODES.TIMED}
            timeLeft={timeLeft}
            categoryLabel={catLabel}
            onAnswer={handleAnswer}
            onNext={() => dispatch({ type: "NEXT" })}
          />
        );
        break;
      }
      case "results":
        screen = (
          <Results
            score={state.score}
            total={state.questions.length}
            answers={state.answers}
            onPlayAgain={() => dispatch({ type: "PLAY_AGAIN" })}
            onChangeCategory={() => dispatch({ type: "RESET_ALL" })}
          />
        );
        break;
    }
  }

  const wide = state.screen === "quiz" && !state.loading && !state.error;
  const bleed = (state.screen === "welcome" || state.screen === "results") && !state.loading && !state.error;
  const quizTheme = wide ? state.questions[state.currentIndex]?.category : undefined;
  return <Shell wide={wide} bleed={bleed} theme={quizTheme}>{screen}</Shell>;
}

/** Page chrome shared by every screen (header, background, main landmark). */
function Shell({
  children,
  wide = false,
  bleed = false,
  theme,
}: {
  children: React.ReactNode;
  wide?: boolean;
  bleed?: boolean;
  theme?: string;
}) {
  return (
    <div className={`app-shell${wide ? " is-quiz" : ""}${theme ? ` theme-${theme}` : ""}`}>
      <a className="skip-link" href="#main">דלגו לתוכן הראשי</a>
      <div className="bg-decor" aria-hidden="true">
        <span className="blob blob-1" />
        <span className="blob blob-2" />
        <span className="blob blob-3" />
      </div>
      <header className="app-header">
        <p className="brand" aria-hidden="true">טריוויה קווסט</p>
      </header>
      <main id="main" className={`app-main${wide ? " app-main--wide" : ""}${bleed ? " is-stage" : ""}`}>{children}</main>
    </div>
  );
}

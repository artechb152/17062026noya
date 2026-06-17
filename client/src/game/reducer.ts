import type { AnswerRecord, Mode, Question, Screen } from "../types";
import { shuffle } from "./quiz";

export interface GameState {
  screen: Screen;
  selectedCategories: string[];
  selectedDifficulty: string | null;
  selectedMode: Mode | null;
  questions: Question[];
  currentIndex: number;
  score: number;
  answers: AnswerRecord[];
  answered: boolean;
  loading: boolean;
  error: string | null;
}

export const initialState: GameState = {
  screen: "welcome",
  selectedCategories: [],
  selectedDifficulty: null,
  selectedMode: null,
  questions: [],
  currentIndex: 0,
  score: 0,
  answers: [],
  answered: false,
  loading: false,
  error: null,
};

export type Action =
  | { type: "GO"; screen: Screen }
  | { type: "TOGGLE_CATEGORY"; id: string }
  | { type: "SET_CATEGORIES"; ids: string[] }
  | { type: "SET_DIFFICULTY"; id: string }
  | { type: "SET_MODE"; mode: Mode }
  | { type: "LOADING" }
  | { type: "ERROR"; message: string }
  | { type: "START_ROUND"; questions: Question[] }
  | { type: "ANSWER"; chosenIndex: number; responseMs: number }
  | { type: "TIMEOUT"; responseMs: number }
  | { type: "NEXT" }
  | { type: "PLAY_AGAIN" }
  | { type: "RESET_ALL" };

function resetRoundFields(): Partial<GameState> {
  return { questions: [], currentIndex: 0, score: 0, answers: [], answered: false };
}

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "GO":
      return { ...state, screen: action.screen, error: null };

    case "TOGGLE_CATEGORY": {
      const exists = state.selectedCategories.includes(action.id);
      const selectedCategories = exists
        ? state.selectedCategories.filter((c) => c !== action.id)
        : [...state.selectedCategories, action.id];
      return { ...state, selectedCategories };
    }

    case "SET_CATEGORIES":
      return { ...state, selectedCategories: action.ids };

    case "SET_DIFFICULTY":
      return { ...state, selectedDifficulty: action.id, screen: "mode" };

    case "SET_MODE":
      return { ...state, selectedMode: action.mode };

    case "LOADING":
      return { ...state, loading: true, error: null };

    case "ERROR":
      return { ...state, loading: false, error: action.message };

    case "START_ROUND":
      return {
        ...state,
        ...resetRoundFields(),
        questions: action.questions,
        loading: false,
        error: null,
        screen: "quiz",
      };

    case "ANSWER": {
      if (state.answered) return state;
      const q = state.questions[state.currentIndex];
      const correct = action.chosenIndex === q.correctIndex;
      return {
        ...state,
        answered: true,
        score: correct ? state.score + 1 : state.score,
        answers: [
          ...state.answers,
          { questionId: q.id, chosenIndex: action.chosenIndex, correct, responseMs: action.responseMs },
        ],
      };
    }

    case "TIMEOUT": {
      if (state.answered) return state;
      const q = state.questions[state.currentIndex];
      return {
        ...state,
        answered: true,
        answers: [
          ...state.answers,
          { questionId: q.id, chosenIndex: null, correct: false, responseMs: action.responseMs },
        ],
      };
    }

    case "NEXT": {
      const isLast = state.currentIndex >= state.questions.length - 1;
      if (isLast) return { ...state, screen: "results" };
      return { ...state, currentIndex: state.currentIndex + 1, answered: false };
    }

    case "PLAY_AGAIN":
      // Same categories + difficulty + mode; reshuffle the existing pool.
      return {
        ...state,
        ...resetRoundFields(),
        questions: shuffle(state.questions),
        screen: "quiz",
      };

    case "RESET_ALL":
      return {
        ...initialState,
        screen: "category",
      };

    default:
      return state;
  }
}

export interface Category {
  id: string;
  label: string;
  icon: string;
}

export interface Difficulty {
  id: string;
  label: string;
}

export interface LearnMore {
  title: string;
  text: string;
}

export interface Question {
  id: string;
  category: string;
  difficulty: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  learnMore?: LearnMore;
}

export type Mode = "classic" | "timed";

export type Screen =
  | "welcome"
  | "category"
  | "difficulty"
  | "mode"
  | "quiz"
  | "results";

export interface AnswerRecord {
  questionId: string;
  chosenIndex: number | null;
  correct: boolean;
  responseMs: number;
}

/** Game-mode identifiers (avoid scattering raw strings). */
export const MODES = { CLASSIC: "classic", TIMED: "timed" } as const;

import type { Category, Difficulty, Question } from "../types";
import { CATEGORIES, DIFFICULTIES, QUESTIONS } from "../data/questions";

/**
 * Data access for the trivia game.
 *
 * The full question bank is embedded in the client (see ../data/questions.ts),
 * so the app needs no database and no backend at runtime. These functions keep
 * their original async signatures so the rest of the app is unchanged — they
 * just resolve from the in-memory bank instead of calling the network.
 */

/** Category + difficulty metadata. */
export async function fetchMeta(): Promise<{
  categories: Category[];
  difficulties: Difficulty[];
}> {
  return { categories: CATEGORIES, difficulties: DIFFICULTIES };
}

/** Questions for the given categories + difficulty, from the embedded bank. */
export async function fetchQuestions(
  categories: string[],
  difficulty: string
): Promise<Question[]> {
  const cats = categories.map((c) => c.trim()).filter(Boolean);
  return QUESTIONS.filter(
    (q) =>
      (cats.length === 0 || cats.includes(q.category)) &&
      (!difficulty || q.difficulty === difficulty)
  );
}

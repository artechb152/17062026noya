import type { Category, Difficulty, Question } from "../types";

const API_URL = import.meta.env.VITE_API_URL || "/api";

/** Fetch category + difficulty metadata from the server. */
export async function fetchMeta(): Promise<{
  categories: Category[];
  difficulties: Difficulty[];
}> {
  const res = await fetch(`${API_URL}/meta`);
  if (!res.ok) throw new Error(`meta request failed (${res.status})`);
  return res.json();
}

/**
 * Fetch questions for the given categories + difficulty from the server.
 * Throws with the server's error message (e.g. DB not connected / not seeded).
 */
export async function fetchQuestions(
  categories: string[],
  difficulty: string
): Promise<Question[]> {
  const params = new URLSearchParams({
    categories: categories.join(","),
    difficulty,
  });
  const res = await fetch(`${API_URL}/questions?${params.toString()}`);
  if (!res.ok) {
    let message = `questions request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      /* ignore parse errors */
    }
    throw new Error(message);
  }
  return res.json();
}

import type { AnswerRecord } from "../types";

/** Seconds allotted per question in Timed mode. */
export const TIMER_SECONDS = 15;

/**
 * Fisher–Yates shuffle.
 * @returns a new, shuffled array (input not mutated).
 */
export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Success percentage (0–100), rounded. */
export function successRate(correct: number, total: number): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

/** Encouraging Hebrew message based on the success rate. */
export function performanceMessage(rate: number): string {
  if (rate >= 90) return "מצוין! אתם אלופי הטריוויה. 🏆";
  if (rate >= 70) return "כל הכבוד! ידע מרשים ביותר. 🎉";
  if (rate >= 50) return "לא רע! מאמץ יפה. 👍";
  return "המשיכו להתאמן — אתם בדרך הנכונה! 💪";
}

export interface Stats {
  totalMs: number;
  averageMs: number;
  fastestMs: number;
  slowestMs: number;
}

/** Aggregate timing statistics across all answered questions. */
export function computeStats(answers: AnswerRecord[]): Stats {
  const times = answers.map((a) => a.responseMs || 0);
  const count = times.length;
  const totalMs = times.reduce((sum, t) => sum + t, 0);
  return {
    totalMs,
    averageMs: count ? totalMs / count : 0,
    fastestMs: count ? Math.min(...times) : 0,
    slowestMs: count ? Math.max(...times) : 0,
  };
}

/** Format a millisecond duration as Hebrew seconds, e.g. "4.2 שניות". */
export function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)} שניות`;
}

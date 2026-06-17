import { Router, Request, Response } from "express";
import { dbReady } from "../config/db";
import { Question } from "../models/Question";
import { CATEGORIES, DIFFICULTIES } from "../data/questions";

const router = Router();

/** Shape returned to the client (Mongo internals stripped). */
function toClient(q: any) {
  return {
    id: q.key,
    category: q.category,
    difficulty: q.difficulty,
    question: q.question,
    choices: q.choices,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    ...(q.learnMore ? { learnMore: { title: q.learnMore.title, text: q.learnMore.text } } : {}),
  };
}

/** Static metadata (categories + difficulties) — not stored in the DB. */
router.get("/meta", (_req: Request, res: Response) => {
  res.json({ categories: CATEGORIES, difficulties: DIFFICULTIES });
});

/**
 * GET /api/questions?categories=ai,history&difficulty=medium
 * Returns the matching questions. Both query params are optional.
 */
router.get("/questions", async (req: Request, res: Response) => {
  if (!dbReady) {
    return res.status(503).json({
      error: "Database not connected. Set MONGO_URI in server/.env and restart, then run `npm run seed`.",
    });
  }

  const filter: Record<string, unknown> = {};
  const { categories, difficulty } = req.query;

  if (typeof categories === "string" && categories.trim()) {
    filter.category = { $in: categories.split(",").map((c) => c.trim()).filter(Boolean) };
  }
  if (typeof difficulty === "string" && difficulty.trim()) {
    filter.difficulty = difficulty.trim();
  }

  try {
    const docs = await Question.find(filter).lean();
    res.json(docs.map(toClient));
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;

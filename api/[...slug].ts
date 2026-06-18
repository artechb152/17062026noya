/**
 * Vercel serverless API for the trivia game (catch-all for /api/*).
 * Self-contained: caches the Mongo connection across invocations, and mirrors
 * the Express server's /api/health, /api/meta and /api/questions endpoints.
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
import mongoose from "mongoose";

const CATEGORIES = [
  { id: "ai", label: "בינה מלאכותית", icon: "🤖" },
  { id: "sports", label: "ספורט", icon: "🏅" },
  { id: "movies", label: "סרטים וטלוויזיה", icon: "🎬" },
  { id: "history", label: "היסטוריה", icon: "🏛️" },
];
const DIFFICULTIES = [
  { id: "easy", label: "קל" },
  { id: "medium", label: "בינוני" },
  { id: "hard", label: "קשה" },
];

const learnMoreSchema = new mongoose.Schema(
  { title: String, text: String },
  { _id: false }
);
const questionSchema = new mongoose.Schema(
  {
    key: { type: String, index: true },
    category: { type: String, index: true },
    difficulty: { type: String, index: true },
    question: String,
    choices: [String],
    correctIndex: Number,
    explanation: String,
    learnMore: learnMoreSchema,
  },
  { timestamps: true }
);
const Question =
  mongoose.models.Question || mongoose.model("Question", questionSchema);

// Reuse the connection across serverless invocations.
let connPromise: Promise<typeof mongoose> | null = null;
function db() {
  if (!connPromise) connPromise = mongoose.connect(process.env.MONGO_URI || "");
  return connPromise;
}

function toClient(q: any) {
  return {
    id: q.key,
    category: q.category,
    difficulty: q.difficulty,
    question: q.question,
    choices: q.choices,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    ...(q.learnMore
      ? { learnMore: { title: q.learnMore.title, text: q.learnMore.text } }
      : {}),
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const url = (req.url || "").split("?")[0];

  if (url.startsWith("/api/health")) {
    try {
      await db();
      res.status(200).json({ status: "OK", db: "connected" });
    } catch {
      res.status(200).json({ status: "OK", db: "disconnected" });
    }
    return;
  }

  if (url.startsWith("/api/meta")) {
    res.status(200).json({ categories: CATEGORIES, difficulties: DIFFICULTIES });
    return;
  }

  if (url.startsWith("/api/questions")) {
    if (!process.env.MONGO_URI) {
      res.status(503).json({ error: "Database not configured. Set MONGO_URI in Vercel." });
      return;
    }
    try {
      await db();
      const filter: Record<string, unknown> = {};
      const { categories, difficulty } = req.query;
      const cats =
        typeof categories === "string"
          ? categories
          : Array.isArray(categories)
            ? categories.join(",")
            : "";
      if (cats.trim()) {
        filter.category = { $in: cats.split(",").map((c) => c.trim()).filter(Boolean) };
      }
      const diff = typeof difficulty === "string" ? difficulty.trim() : "";
      if (diff) filter.difficulty = diff;

      const docs = await Question.find(filter).lean();
      res.status(200).json(docs.map(toClient));
    } catch (e: any) {
      res.status(500).json({ error: e?.message ?? "Server error" });
    }
    return;
  }

  res.status(404).json({ error: "Not found" });
}

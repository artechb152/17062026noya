/**
 * Seed script: wipes the questions collection and inserts the full bank.
 * Run with `npm run seed` after MONGO_URI is set in server/.env.
 */
import dns from "node:dns";
import dotenv from "dotenv";
import mongoose from "mongoose";

// Some networks/VPNs refuse DNS SRV queries (mongodb+srv://) — route DNS to
// public resolvers so the Atlas SRV lookup succeeds.
dns.setServers(["1.1.1.1", "8.8.8.8"]);
import { Question } from "./models/Question";
import { QUESTIONS } from "./data/questions";

dotenv.config();

async function seed() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("[seed] MONGO_URI is empty. Set it in server/.env first.");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log(`[seed] Connected. Seeding ${QUESTIONS.length} questions…`);

  const docs = QUESTIONS.map((q) => ({
    key: q.id,
    category: q.category,
    difficulty: q.difficulty,
    question: q.question,
    choices: q.choices,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    learnMore: q.learnMore,
  }));

  await Question.deleteMany({});
  await Question.insertMany(docs);

  console.log(`[seed] Done. Inserted ${docs.length} questions.`);
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});

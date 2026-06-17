import { Schema, model, InferSchemaType } from "mongoose";

/**
 * Trivia question stored in MongoDB. `key` is the original stable id
 * (e.g. "history-hard-03"); choices has exactly 4 entries and correctIndex
 * points into it.
 */
const learnMoreSchema = new Schema(
  {
    title: { type: String, required: true },
    text: { type: String, required: true },
  },
  { _id: false }
);

const questionSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true, index: true },
    difficulty: { type: String, required: true, index: true },
    question: { type: String, required: true },
    choices: {
      type: [String],
      required: true,
      validate: {
        validator: (v: string[]) => Array.isArray(v) && v.length === 4,
        message: "A question must have exactly 4 choices.",
      },
    },
    correctIndex: { type: Number, required: true, min: 0, max: 3 },
    explanation: { type: String, required: true },
    learnMore: { type: learnMoreSchema, required: false },
  },
  { timestamps: true }
);

export type QuestionDoc = InferSchemaType<typeof questionSchema>;

export const Question = model("Question", questionSchema);

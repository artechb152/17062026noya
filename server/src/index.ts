import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB, dbReady } from "./config/db";
import questionsRouter from "./routes/questions";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Allow the Vite client origins (comma-separated in CLIENT_ORIGIN).
const origins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({ origin: origins }));
app.use(express.json());

// Health check — reports whether the DB is connected.
app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "OK", db: dbReady ? "connected" : "disconnected" });
});

app.use("/api", questionsRouter);

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[server] Running on http://127.0.0.1:${PORT}`);
  });
};

startServer();

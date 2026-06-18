import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "node:path";
import fs from "node:fs";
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

// In a single-service deploy (e.g. Render), serve the built React client from
// the same server so the whole app lives at one URL. Skipped in dev (no build).
const clientDist = path.resolve(__dirname, "../../client/dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (req: Request, res: Response) => {
    if (req.path.startsWith("/api")) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[server] Running on http://127.0.0.1:${PORT}`);
  });
};

startServer();

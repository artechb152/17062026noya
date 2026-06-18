import dns from "node:dns";
import mongoose from "mongoose";

// Some networks/VPNs refuse DNS SRV queries (mongodb+srv://) — route DNS to
// public resolvers so the Atlas SRV lookup succeeds.
dns.setServers(["1.1.1.1", "8.8.8.8"]);

/** True once a successful Mongoose connection has been established. */
export let dbReady = false;

/**
 * Connect to MongoDB using MONGO_URI. Does not crash the process if the URI is
 * missing or unreachable — the server still starts so the client can load and
 * DB-backed routes return a clear 503 until the connection succeeds.
 */
export async function connectDB(): Promise<void> {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn(
      "[db] MONGO_URI is empty — skipping connection. " +
        "Paste your MongoDB Atlas string into server/.env, then restart."
    );
    return;
  }
  try {
    const conn = await mongoose.connect(uri);
    dbReady = true;
    console.log(`[db] MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[db] Connection error: ${(error as Error).message}`);
  }
}

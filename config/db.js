/**
 * config/db.js
 * Handles MongoDB connection.
 *
 * In development (USE_MEMORY_DB=true): spins up an in-memory MongoDB
 *   so the app works with ZERO external dependencies.
 *
 * In production: connects to MONGO_URI (MongoDB Atlas or any remote MongoDB).
 */

const mongoose = require("mongoose");

let memoryServer = null; // holds MongoMemoryServer instance if used

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;

    // ── In-Memory DB for local dev (no MongoDB install needed) ──
    if (process.env.USE_MEMORY_DB === "true") {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri();
      console.log("🧠 Using in-memory MongoDB (no install required)");
    }

    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

// Gracefully stop memory server on process exit
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  if (memoryServer) await memoryServer.stop();
  process.exit(0);
});

module.exports = connectDB;

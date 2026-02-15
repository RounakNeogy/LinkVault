import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { connectDb } from "./db.js";
import authRouter from "./routes/auth.js";
import uploadsRouter from "./routes/uploads.js";
import viewRouter from "./routes/view.js";
import { securityHeaders } from "./middleware/securityHeaders.js";
import { createRateLimiter } from "./middleware/rateLimit.js";
import { startUploadWorker } from "./workers/uploadWorker.js";
import { startExpiryScheduler } from "./workers/expiryScheduler.js";
import { startCleanupWorker } from "./workers/cleanupWorker.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.disable("x-powered-by");

const defaultOrigins = ["http://localhost:5173", "http://127.0.0.1:5173"];
const allowedOrigins = (process.env.CORS_ORIGINS || defaultOrigins.join(","))
  .split(",")
  .map((entry) => entry.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("CORS origin not allowed"));
    },
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-linkvault-password"],
    optionsSuccessStatus: 200
  })
);
app.use(securityHeaders);
app.use(morgan("dev"));
app.use(express.json({ limit: "1mb" }));

const authLimiter = createRateLimiter({
  windowMs: Number(process.env.RATE_LIMIT_AUTH_WINDOW_MS || 15 * 60 * 1000),
  max: Number(process.env.RATE_LIMIT_AUTH_MAX || 20),
  name: "auth"
});
const uploadsLimiter = createRateLimiter({
  windowMs: Number(process.env.RATE_LIMIT_UPLOAD_WINDOW_MS || 15 * 60 * 1000),
  max: Number(process.env.RATE_LIMIT_UPLOAD_MAX || 60),
  name: "uploads"
});
const viewLimiter = createRateLimiter({
  windowMs: Number(process.env.RATE_LIMIT_VIEW_WINDOW_MS || 15 * 60 * 1000),
  max: Number(process.env.RATE_LIMIT_VIEW_MAX || 180),
  name: "view"
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authLimiter, authRouter);
app.use("/api/uploads", uploadsLimiter, uploadsRouter);
app.use("/v", viewLimiter, viewRouter);

app.use((err, req, res, next) => {
  if (err && err.message === "CORS origin not allowed") {
    return res.status(403).json({ error: "CORS origin not allowed" });
  }
  if (err && err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      const maxFileMb = Number(process.env.MAX_FILE_MB || 10);
      return res.status(400).json({ error: `File exceeds ${maxFileMb}MB limit` });
    }
    return res.status(400).json({ error: err.message });
  }
  if (err && err.code === "INVALID_PATH") {
    return res.status(400).json({ error: "Invalid file path" });
  }
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

function printDbTroubleshooting(error) {
  const nodeMajor = Number.parseInt(process.versions.node.split(".")[0], 10);
  console.error("\nFailed to connect to MongoDB.");
  console.error("Checks:");
  console.error("1) Atlas Network Access allows your current IP.");
  console.error("2) MONGODB_URI in backend/.env is correct and URL-encoded.");
  console.error("3) Atlas cluster is running (not paused).");
  if (Number.isFinite(nodeMajor) && nodeMajor % 2 === 1) {
    console.error(
      `4) You are on Node ${process.versions.node} (odd release). Use Node 22 LTS.`,
    );
  } else {
    console.error(`4) Node version: ${process.versions.node}`);
  }
  console.error("\nOriginal error:");
  console.error(error);
}

async function bootstrap() {
  try {
    await connectDb();
    startUploadWorker();
    startCleanupWorker();
    startExpiryScheduler();

    app.listen(port, () => {
      console.log(`LinkVault API listening on port ${port}`);
    });
  } catch (error) {
    printDbTroubleshooting(error);
    process.exit(1);
  }
}

await bootstrap();

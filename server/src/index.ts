import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth";
import fundRequestRoutes from "./routes/fundRequests";
import donationRoutes from "./routes/donations";
import adminRoutes from "./routes/admin";
import { scheduleCleanup } from "./jobs/cleanup";

const envCandidates = [
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "../.env"),
  path.resolve(__dirname, "../../.env")
];

const envPath = envCandidates.find((candidate) => fs.existsSync(candidate));
if (envPath) {
  dotenv.config({ path: envPath, override: true });
}

const allowedOrigins = (process.env.CLIENT_URLS ?? process.env.CLIENT_URL ??
  "http://localhost:5173,http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true
  })
);
app.use(express.json());
app.use(cookieParser());

const uploadDir = process.env.UPLOAD_DIR ?? "uploads";
app.use("/uploads", express.static(path.resolve(uploadDir)));

app.use("/api/auth", authRoutes);
app.use("/api/fund-requests", fundRequestRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (_req, res) => {
  res.json({ status: "Aidora API" });
});

const port = Number(process.env.PORT ?? 5000);

app.listen(port, () => {
  console.log(`[server] CORS origins: ${allowedOrigins.join(", ")}`);
  console.log(`[server] running on port ${port}`);
});

scheduleCleanup();

export { app };

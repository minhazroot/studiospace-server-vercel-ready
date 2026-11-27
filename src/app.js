import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import routes from "./routes.js";
import { csrfGuard } from "./auth.js";
import { connectDB } from "./db.js";


export const app = express();
app.disable("x-powered-by");
app.use(helmet());
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    // Allow server-to-server tools without an Origin header; browser origins
    // must match one of the explicitly configured frontend URLs.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true,
}));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
// Root endpoint makes the API base URL useful for quick browser checks.
app.get("/api", (_req, res) => res.json({
  success: true,
  message: "StudioSpace API is running",
}));


// Connect lazily so the same Express app works on Vercel serverless functions
// as well as the local long-running Node.js server.
app.use("/api", async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});
app.use("/api", csrfGuard, routes);
app.use((req, res) => res.status(404).json({ message: "API route not found" }));
app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400) return res.status(400).json({ message: "Invalid JSON body" });
  console.error("API error:", err);
  if (!res.headersSent) res.status(500).json({ message: "Unexpected server error" });
});

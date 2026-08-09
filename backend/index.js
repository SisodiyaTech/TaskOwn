import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";

dotenv.config();

import connectDB from "./src/config/db.js";
import userRoutes from "./src/routers/user.route.js";
import taskRoutes from "./src/routers/task.route.js";

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Connect to Database
connectDB();

// Security Headers
app.use(
  helmet({
    contentSecurityPolicy: false, // Disabled to prevent blocking client-side scripts/styles in custom React deployment
  })
);

// Compression
app.use(compression());

// CORS Setup (Includes PATCH and development vite fallback)
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173"
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== "production") {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Rate Limiter for Authentication
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { message: "Too many login/registration attempts, please try again after 15 minutes" },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api/users/login", authLimiter);
app.use("/api/users/register", authLimiter);

// Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);

// Fallback error response for invalid API requests
app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "API route not found" });
});

// Serve frontend build static files in production
if (process.env.NODE_ENV === "production") {
  const distPath = path.join(__dirname, "../frontend/dist");
  const indexPath = path.resolve(distPath, "index.html");

  if (fs.existsSync(indexPath)) {
    app.use(express.static(distPath));

    app.get(/.*/, (req, res) => {
      res.sendFile(indexPath);
    });
  } else {
    app.get("/", (req, res) => {
      res.send("API is running in production mode (frontend static build not found)...");
    });
  }
} else {
  app.get("/", (req, res) => {
    res.send("API is running in development mode...");
  });
}

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error("Global Error Handler caught an error:", err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode`);
});


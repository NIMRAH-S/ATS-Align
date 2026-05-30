import "./loadEnv.js";

import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import process from "process";
import { connectDB } from "./backend/config/db.js";
import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { verifyEmailTransport } from "./backend/config/mailer.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  // Connect to DB completely non-blocking to allow the dev server to start even if it fails initially
  // We don't await here so the UI can still load
  connectDB().catch(console.error);

  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/resumes", resumeRoutes);
  app.use("/api/jobs", jobRoutes);
  app.use("/api/ai", aiRoutes);
  app.use("/api/admin", adminRoutes);

  if (process.env.EMAIL_VERIFICATION_REQUIRED === 'true') {
    const smtpReady = await verifyEmailTransport();
    if (!smtpReady) {
      console.error('ERROR: EMAIL_VERIFICATION_REQUIRED is set but SMTP is not configured or credentials are invalid. Fix SMTP settings before starting the app.');
      process.exit(1);
    }
  }

  // Error handling middleware
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: err.message || 'Server Error' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production / Shared App behavior
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

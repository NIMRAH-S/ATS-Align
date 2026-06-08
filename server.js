// // import "./loadEnv.js";

// // import express from "express";
// // import path from "path";
// // import process from "process";
// // import { connectDB } from "./config/db.js";
// // import authRoutes from "./routes/authRoutes.js";
// // import resumeRoutes from "./routes/resumeRoutes.js";
// // import jobRoutes from "./routes/jobRoutes.js";
// // import aiRoutes from "./routes/aiRoutes.js";
// // import adminRoutes from "./routes/adminRoutes.js";
// // import { verifyEmailTransport } from "./config/mailer.js";
// // import { fileURLToPath } from "url";

// // const __filename = fileURLToPath(import.meta.url);
// // const __dirname = path.dirname(__filename);

// // // Connect to DB completely non-blocking to allow the dev server to start even if it fails initially
// // connectDB().catch(console.error);

// // const app = express();
// // const PORT = process.env.PORT || 3000;

// // // Middleware
// // app.use(express.json());

// // // API Routes
// // app.get("/api/health", (req, res) => {
// //   res.json({ status: "ok" });
// // });

// // app.use("/api/auth", authRoutes);
// // app.use("/api/resumes", resumeRoutes);
// // app.use("/api/jobs", jobRoutes);
// // app.use("/api/ai", aiRoutes);
// // app.use("/api/admin", adminRoutes);

// // if (process.env.EMAIL_VERIFICATION_REQUIRED === 'true') {
// //   verifyEmailTransport().then((smtpReady) => {
// //     if (!smtpReady) {
// //       console.error('ERROR: EMAIL_VERIFICATION_REQUIRED is set but SMTP is not configured properly.');
// //     }
// //   }).catch(console.error);
// // }

// // // Error handling middleware
// // app.use((err, req, res, next) => {
// //   console.error(err.stack);
// //   res.status(500).json({ message: err.message || 'Server Error' });
// // });

// // const isProduction = process.env.NODE_ENV === "production" || process.env.VERCEL;

// // if (!isProduction) {
// //   // Vite middleware for development
// //   import("vite").then(async ({ createServer: createViteServer }) => {
// //     const vite = await createViteServer({
// //       server: { middlewareMode: true },
// //       appType: "spa",
// //     });
// //     app.use(vite.middlewares);

// //     app.listen(PORT, "0.0.0.0", () => {
// //       console.log(`Development server running on http://localhost:${PORT}`);
// //     });
// //   }).catch(console.error);
// // } else {
// //   // Production behavior (serve static files when not on Vercel)
// //   if (!process.env.VERCEL) {
// //     const distPath = path.join(__dirname, 'dist');
// //     app.use(express.static(distPath));
// //     app.get('*', (req, res) => {
// //       res.sendFile(path.join(distPath, 'index.html'));
// //     });

// //     app.listen(PORT, "0.0.0.0", () => {
// //       console.log(`Production server running on http://localhost:${PORT}`);
// //     });
// //   }
// // }

// // export default app;





// import "./loadEnv.js";

// import express from "express";
// import path from "path";
// import process from "process";
// import { connectDB } from "./config/db.js";
// import authRoutes from "./routes/authRoutes.js";
// import resumeRoutes from "./routes/resumeRoutes.js";
// import jobRoutes from "./routes/jobRoutes.js";
// import aiRoutes from "./routes/aiRoutes.js";
// import adminRoutes from "./routes/adminRoutes.js";
// import { verifyEmailTransport } from "./config/mailer.js";
// import { fileURLToPath } from "url";

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const app = express();
// const PORT = process.env.PORT || 3000;

// // Middleware
// app.use(express.json());

// // ─────────────────────────────────────────────────────────────
// // CRITICAL FIX: Per-request DB connection middleware.
// //
// // On Vercel (serverless), each function invocation may be a cold
// // start — connectDB() at module load is NOT guaranteed to complete
// // before a request arrives. This middleware ensures the DB is
// // connected before every API request, reusing cached connections
// // on warm invocations (no performance penalty after first connect).
// // ─────────────────────────────────────────────────────────────
// app.use('/api', async (req, res, next) => {
//   try {
//     await connectDB();
//     next();
//   } catch (err) {
//     console.error('DB connection failed for request:', err.message);
//     res.status(503).json({ message: 'Database unavailable. Please try again.' });
//   }
// });

// // Health check (no DB needed)
// app.get("/api/health", (req, res) => {
//   res.json({ status: "ok" });
// });

// // API Routes
// app.use("/api/auth", authRoutes);
// app.use("/api/resumes", resumeRoutes);
// app.use("/api/jobs", jobRoutes);
// app.use("/api/ai", aiRoutes);
// app.use("/api/admin", adminRoutes);

// // Error handling middleware
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).json({ message: err.message || 'Server Error' });
// });

// // Email transport check (non-blocking)
// if (process.env.EMAIL_VERIFICATION_REQUIRED === 'true') {
//   verifyEmailTransport().then((smtpReady) => {
//     if (!smtpReady) {
//       console.error('ERROR: EMAIL_VERIFICATION_REQUIRED is set but SMTP is not configured properly.');
//     }
//   }).catch(console.error);
// }

// // const isProduction = process.env.NODE_ENV === "production" || process.env.VERCEL;

// // if (!isProduction) {
// //   // Vite dev server middleware
// //   import("vite").then(async ({ createServer: createViteServer }) => {
// //     const vite = await createViteServer({
// //       server: { middlewareMode: true },
// //       appType: "spa",
// //     });
// //     app.use(vite.middlewares);

// //     app.listen(PORT, "0.0.0.0", () => {
// //       console.log(`Development server running on http://localhost:${PORT}`);
// //     });
// //   }).catch(console.error);
// // } else {
// //   // Production: serve built static files (when not on Vercel serverless)
// //   // if (!process.env.VERCEL) {
// //   //   const distPath = path.join(__dirname, 'dist');
// //   //   app.use(express.static(distPath));
// //   //   app.get('*', (req, res) => {
// //   //     res.sendFile(path.join(distPath, 'index.html'));
// //   //   });

// //   //   app.listen(PORT, "0.0.0.0", () => {
// //   //     console.log(`Production server running on http://localhost:${PORT}`);
// //   //   });
// //   // }
// //   // Serve static files in production (including on Vercel)
// //   const distPath = path.join(__dirname, 'dist');
// //   app.use(express.static(distPath));
// //   app.get('*', (req, res) => {
// //     res.sendFile(path.join(distPath, 'index.html'));
// //   });
// // }

// // const isProduction = process.env.NODE_ENV === "production" || process.env.VERCEL;

// // if (!isProduction) {
// //   import("vite").then(async ({ createServer: createViteServer }) => {
// //     const vite = await createViteServer({
// //       server: { middlewareMode: true },
// //       appType: "spa",
// //     });
// //     app.use(vite.middlewares);
// //     app.listen(PORT, "0.0.0.0", () => {
// //       console.log(`Development server running on http://localhost:${PORT}`);
// //     });
// //   }).catch(console.error);
// // } else {
// //   // Production — serve dist/ (works both on Vercel and self-hosted)
// //   const distPath = path.join(__dirname, 'dist');
// //   app.use(express.static(distPath));
// //   app.get('*', (req, res) => {
// //     res.sendFile(path.join(distPath, 'index.html'));
// //   });

// //   if (!process.env.VERCEL) {
// //     app.listen(PORT, "0.0.0.0", () => {
// //       console.log(`Production server running on http://localhost:${PORT}`);
// //     });
// //   }
// // }

// const isProduction = process.env.NODE_ENV === "production" || process.env.VERCEL;

// if (!isProduction) {
//   import("vite").then(async ({ createServer: createViteServer }) => {
//     const vite = await createViteServer({
//       server: { middlewareMode: true },
//       appType: "spa",
//     });
//     app.use(vite.middlewares);
//     app.listen(PORT, "0.0.0.0", () => {
//       console.log(`Development server running on http://localhost:${PORT}`);
//     });
//   }).catch(console.error);
// } else {
//   // Production — serve dist/ (works both on Vercel and self-hosted)
//   const distPath = path.join(__dirname, 'dist');
//   app.use(express.static(distPath));
//   app.get('*', (req, res) => {
//     res.sendFile(path.join(distPath, 'index.html'));
//   });

//   if (!process.env.VERCEL) {
//     app.listen(PORT, "0.0.0.0", () => {
//       console.log(`Production server running on http://localhost:${PORT}`);
//     });
//   }
// }

// export default app;




import "./loadEnv.js";

import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import process from "process";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { verifyEmailTransport } from "./config/mailer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Per-request DB connection — required for Vercel serverless
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('DB connection failed:', err.message);
    res.status(503).json({ message: 'Database unavailable. Please try again.' });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/admin", adminRoutes);

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Server Error' });
});

if (process.env.EMAIL_VERIFICATION_REQUIRED === 'true') {
  verifyEmailTransport().then((smtpReady) => {
    if (!smtpReady) {
      console.error('ERROR: SMTP is not configured properly.');
    }
  }).catch(console.error);
}

const isProduction = process.env.NODE_ENV === "production" || process.env.VERCEL;

if (!isProduction) {
  // Development: use Vite middleware
  import("vite").then(async ({ createServer: createViteServer }) => {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Development server running on http://localhost:${PORT}`);
    });
  }).catch(console.error);
} else {
  // Production: serve dist/ for ALL non-API routes
  const distPath = path.join(__dirname, "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });

  if (!process.env.VERCEL) {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Production server running on http://localhost:${PORT}`);
    });
  }
}

export default app;
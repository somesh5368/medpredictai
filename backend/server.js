const express = require("express");
const cors = require("cors");
require("dotenv").config();

if (!process.env.JWT_SECRET) {
  console.error("FATAL: JWT_SECRET is required. Add it to backend/.env");
  process.exit(1);
}

const { connectDB } = require("./config/db");
const authRoutes = require("./routes/auth");
const predictRoutes = require("./routes/predict");

const app = express();

const PORT = Number(process.env.PORT) || 5001;
const MAX_PORT_RETRIES = 10;
const CORS_ORIGINS = (process.env.CORS_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server calls or same-origin requests without Origin header.
      if (!origin) return callback(null, true);
      if (CORS_ORIGINS.includes(origin)) return callback(null, true);
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    }
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/", authRoutes);
app.use("/", predictRoutes);

function startServerWithPortFallback(port, retriesLeft) {
  const server = app.listen(port, () => {
    console.log(`Express backend running on http://localhost:${port}`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE" && retriesLeft > 0) {
      const nextPort = port + 1;
      console.warn(`Port ${port} is already in use. Trying ${nextPort}...`);
      setTimeout(() => startServerWithPortFallback(nextPort, retriesLeft - 1), 100);
      return;
    }

    if (err.code === "EADDRINUSE") {
      console.error(
        `No free port found after ${MAX_PORT_RETRIES + 1} attempts starting from ${PORT}.`
      );
    } else {
      console.error("Server failed to start:", err);
    }
    process.exit(1);
  });
}

async function start() {
  try {
    await connectDB();
    startServerWithPortFallback(PORT, MAX_PORT_RETRIES);
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();


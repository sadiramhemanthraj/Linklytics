const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const urlRoutes = require("./routes/url-routes");

const app = express();

const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      const error = new Error("Origin not allowed by CORS");
      error.statusCode = 403;
      callback(error);
    },
  })
);
app.use(express.json());

// URL Routes
app.use("/api/urls", urlRoutes);

// Welcome API
app.get("/", (req, res) => {
  res.send("Welcome to Linklytics API!");
});

// Health check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Linklytics server is running successfully!"
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  const errorStatus = error.statusCode || error.status;
  const isClientError =
    Number.isInteger(errorStatus) && errorStatus >= 400 && errorStatus < 500;
  const statusCode = isClientError ? errorStatus : 500;

  if (statusCode === 500) {
    console.error("Request failed:", error);
  }

  if (error.retryAfterSeconds) {
    res.set("Retry-After", String(error.retryAfterSeconds));
  }

  const message =
    statusCode === 403
      ? "Origin not allowed"
      : statusCode === 429
        ? "Too many URL creation requests. Please try again later."
        : statusCode === 400
          ? "Invalid request"
          : statusCode === 413
            ? "Request body is too large"
            : error.publicMessage || "Server error";

  res.status(statusCode).json({ message });
});

// Connect MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Failed:", error.message);
    process.exitCode = 1;
  });

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const urlRoutes = require("./routes/url-routes");

const app = express();

// Middleware
app.use(cors());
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
  });